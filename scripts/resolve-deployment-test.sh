#!/usr/bin/env sh
# Tests scripts/resolve-deployment.sh in a throwaway repository, with `docker` replaced by a
# stub that knows which images exist.
#
#   scripts/resolve-deployment-test.sh
set -eu

script_dir=$(cd "$(dirname "$0")" && pwd)
script="$script_dir/resolve-deployment.sh"

workspace=$(mktemp -d)
trap 'rm -rf "$workspace"' EXIT
trap 'exit 1' HUP INT TERM

# A git hook exports these variables. They would redirect the commands below to the real repository.
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_PREFIX
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null
export GIT_AUTHOR_NAME=test GIT_AUTHOR_EMAIL=test@example.org
export GIT_COMMITTER_NAME=test GIT_COMMITTER_EMAIL=test@example.org

mkdir "$workspace/bin" "$workspace/cwd"
# The stub answers for the images listed in $PUBLISHED, one `image:tag` per line.
cat >"$workspace/bin/docker" <<'STUB'
#!/bin/sh
[ "$1 $2" = "manifest inspect" ] || exit 64
grep -Fxq -- "$3" "$PUBLISHED"
STUB
chmod +x "$workspace/bin/docker"
export PATH="$workspace/bin:$PATH"
export PUBLISHED="$workspace/published"

git init -q "$workspace/repository"
cd "$workspace/repository"
tree=$(git write-tree)
first=$(git commit-tree "$tree" -m 'feat: first')
second=$(git commit-tree "$tree" -p "$first" -m 'feat: second')
third=$(git commit-tree "$tree" -p "$second" -m 'feat: third')
other=$(git commit-tree "$tree" -p "$first" -m 'feat: on another branch')
git update-ref refs/remotes/origin/main "$third"
git update-ref refs/heads/feature "$other"

image=ghcr.io/plantaludum/web
printf '%s\n' "$image:$first" "$image:$third" "$image:$other" >"$PUBLISHED"

total=0
failures=0

# expect <name> <exit code> <text of the output> [<argument>]
expect() {
  name=$1
  expected_status=$2
  expected_text=$3
  shift 3
  total=$((total + 1))
  status=0
  output=$(sh "$script" "$@" 2>&1) || status=$?
  problem=''
  [ "$status" -eq "$expected_status" ] || problem="exit code $status, expected $expected_status"
  case $output in
    *"$expected_text"*) ;;
    *) problem="${problem:+$problem; }the output does not hold: $expected_text" ;;
  esac
  # A part of the argument that was executed would leave its file in the working folder.
  [ -z "$(ls -A "$workspace/cwd")" ] || problem="${problem:+$problem; }a part of the argument was executed"
  if [ -n "$problem" ]; then
    failures=$((failures + 1))
    printf 'FAIL  %s\n      %s\n' "$name" "$problem"
    printf '%s\n' "$output" | sed 's/^/      | /'
  fi
}

export GIT_DIR="$workspace/repository/.git"
cd "$workspace/cwd"

expect 'deploys the head of main without a commit' 0 "$third"
expect 'deploys the head of main with an empty commit' 0 "$third" ''
expect 'deploys a previous commit of main' 0 "$first" "$first"
expect 'refuses a commit of another branch, even with an image' 1 'is not a commit of origin/main' "$other"
expect 'refuses a commit of main without an image' 1 "no image $image:$second exists" "$second"
expect 'refuses a commit the repository does not hold' 1 'is not a commit of this repository' \
  0123456789abcdef0123456789abcdef01234567
expect 'refuses a short hash' 1 'is not a full commit hash' "$(printf '%s' "$third" | cut -c1-7)"
expect 'refuses a branch name' 1 'is not a full commit hash' main
expect 'refuses an uppercase hash' 1 'is not a full commit hash' "$(printf '%s' "$third" | tr 'a-f' 'A-F')X"
# shellcheck disable=SC2016 # The expansion must reach the script unexpanded.
expect 'refuses a command substitution without running it' 1 'is not a full commit hash' '$(touch expanded)'
expect 'refuses a second command without running it' 1 'is not a full commit hash' "$third; touch expanded"

git update-ref -d refs/remotes/origin/main
expect 'cannot run without the main branch' 2 'cannot resolve origin/main'

if [ "$failures" -gt 0 ]; then
  printf '\n%s of %s cases failed\n' "$failures" "$total"
  exit 1
fi
printf '%s cases passed\n' "$total"
