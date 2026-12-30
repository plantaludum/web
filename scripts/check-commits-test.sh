#!/usr/bin/env sh
# Tests scripts/check-commits.sh against commits written in a throwaway repository.
#
# Copy of scripts/check-commits-test.sh of the `api` repository, with `origin/main` as the
# default range. Keep both copies the same.
#
#   scripts/check-commits-test.sh
#   CHECK_SHELL=dash scripts/check-commits-test.sh    run the script under another shell
set -eu

script_dir=$(cd "$(dirname "$0")" && pwd)
script="$script_dir/check-commits.sh"
check_shell=${CHECK_SHELL:-sh}
documentation='docs/delivery/continuous-integration.md'

reason_form='the subject is not written as'
reason_trailing_space='the subject ends with a space'
reason_carriage_return='the subject ends with a carriage return'
reason_issue='the subject holds an issue identifier'
reason_body='the second line is not empty'

nl='
'
cr=$(printf '\r')

workspace=$(mktemp -d)
trap 'rm -rf "$workspace"' EXIT
trap 'exit 1' HUP INT TERM

# A git hook exports these variables. They would redirect the commands below to the real repository.
unset GIT_DIR GIT_WORK_TREE GIT_INDEX_FILE GIT_PREFIX
export GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null
export GIT_AUTHOR_NAME=test GIT_AUTHOR_EMAIL=test@example.org
export GIT_COMMITTER_NAME=test GIT_COMMITTER_EMAIL=test@example.org

git init -q "$workspace/repository"
cd "$workspace/repository"
tree=$(git write-tree)

# commit-tree stores the message byte for byte, whereas `git commit` would clean it up.
commit() {
  message=$1
  shift
  printf '%s' "$message" | git commit-tree "$tree" "$@"
}

base=$(commit 'Initial commit')

total=0
failures=0
status=0
output=''

run_check() {
  status=0
  output=$("$check_shell" "$script" "$@" 2>&1) || status=$?
}

fail() {
  printf 'FAIL  %s\n      %s\n' "$case_name" "$1"
  case_failed=1
}

begin() {
  case_name=$1
  case_failed=0
  total=$((total + 1))
}

end() {
  if [ "$case_failed" -eq 1 ]; then
    failures=$((failures + 1))
    printf '%s\n' "$output" | sed 's/^/      | /'
  fi
}

assert_status() {
  [ "$status" -eq "$1" ] || fail "exit code $status, expected $1"
}

assert_output() {
  case $output in
    *"$1"*) ;;
    *) fail "the report does not hold: $1" ;;
  esac
}

refute_output() {
  case $output in
    *"$1"*) fail "the report must not hold: $1" ;;
  esac
}

short() {
  git rev-parse --short "$1"
}

accepts() {
  begin "accepts $1"
  run_check "$base..$(commit "$2" -p "$base")"
  assert_status 0
  assert_output '1 commit checked'
  end
}

# rejects <name> <message> <reason>...
rejects() {
  begin "rejects $1"
  rejected=$(commit "$2" -p "$base")
  first_line=${2%%"$nl"*}
  shift 2
  run_check "$base..$rejected"
  assert_status 1
  assert_output "$(short "$rejected")  ${first_line%"$cr"}"
  for reason in "$reason_form" "$reason_trailing_space" "$reason_carriage_return" "$reason_issue" "$reason_body"; do
    expected=0
    for wanted in "$@"; do
      [ "$wanted" != "$reason" ] || expected=1
    done
    if [ "$expected" -eq 1 ]; then assert_output "$reason"; else refute_output "$reason"; fi
  done
  end
}

# cannot_run <name> <expected text> [<argument>...]
cannot_run() {
  begin "exits 2 on $1"
  text=$2
  shift 2
  run_check "$@"
  assert_status 2
  assert_output "$text"
  end
}

accepts 'a type and a description' 'feat: x'
accepts 'a scope' 'feat(quiz): rename a quiz'
accepts 'a scope with a digit and a hyphen' 'feat(user-api2): rename a user'
accepts 'a breaking change' 'feat!: remove the legacy feed route'
accepts 'a breaking change with a scope' 'feat(api)!: remove the legacy feed route'
for type in feat fix docs test chore refactor perf build ci style revert; do
  accepts "the type $type" "$type: rename a quiz"
done
accepts 'a colon in the description' 'fix(quiz): keep the title: as written'
# shellcheck disable=SC2016 # The expansions must reach the script unexpanded.
accepts 'quotes, backticks, expansions and globs' \
  'fix(quiz): keep `touch expanded` $(touch expanded) "double" '\''single'\'' $HOME \n * as written'
accepts 'non-ASCII characters' 'fix(taxon): keep « Épilobe à feuilles étroites » 🌱'
accepts 'a body after an empty line' "feat: x${nl}${nl}A body.${nl}Another line."
accepts 'an issue identifier in the body' "feat: x${nl}${nl}Refs: PLANT-123"
accepts 'a revert in the conventional form' 'revert: rename a quiz'
accepts 'a final line break' "feat: x${nl}"

begin 'expands nothing from a subject'
[ -f "$script" ] || fail 'the script does not exist'
[ ! -e expanded ] || fail 'a command written in a subject was executed'
end

rejects 'a subject without a type' 'Rename a quiz' "$reason_form"
rejects 'an unknown type' 'feature: rename a quiz' "$reason_form"
rejects 'an uppercase type' 'Feat: rename a quiz' "$reason_form"
rejects 'a missing space after the colon' 'feat:rename a quiz' "$reason_form"
rejects 'two spaces after the colon' 'feat:  rename a quiz' "$reason_form"
rejects 'a missing description' 'feat:' "$reason_form"
rejects 'an empty description' 'feat: ' "$reason_form"
rejects 'a trailing space' 'feat: rename a quiz ' "$reason_trailing_space"
rejects 'an empty scope' 'feat(): rename a quiz' "$reason_form"
rejects 'an uppercase scope' 'feat(Quiz): rename a quiz' "$reason_form"
rejects 'a scope with a space' 'feat(quiz api): rename a quiz' "$reason_form"
rejects 'an exclamation mark before the scope' 'feat!(quiz): rename a quiz' "$reason_form"
rejects 'a leading space' ' feat: rename a quiz' "$reason_form"
rejects 'a leading hyphen' '-e feat: rename a quiz' "$reason_form"
rejects 'a revert written by git' 'Revert "feat(quiz): rename a quiz"' "$reason_form"
rejects 'a fixup commit' 'fixup! feat(quiz): rename a quiz' "$reason_form"
rejects 'a squash commit' 'squash! feat(quiz): rename a quiz' "$reason_form"
rejects 'an amend commit' 'amend! feat(quiz): rename a quiz' "$reason_form"
rejects 'an issue identifier in the subject' 'feat(quiz): rename a quiz (PLANT-123)' "$reason_issue"
rejects 'a body glued to the subject' "feat: x${nl}A body." "$reason_body"
rejects 'a conventional second line' "Rename a quiz${nl}feat: x" "$reason_form" "$reason_body"
rejects 'a CRLF subject' "feat: x${cr}" "$reason_carriage_return"
rejects 'a CRLF message' "feat: x${cr}${nl}${cr}${nl}A body.${cr}${nl}" "$reason_carriage_return"
rejects 'an empty message' '' "$reason_form"
rejects 'every broken rule at once' "Rename PLANT-123${nl}A body." \
  "$reason_form" "$reason_issue" "$reason_body"

begin 'lists the two rejected commits among five'
first=$(commit 'feat: one' -p "$base")
second=$(commit 'Second change' -p "$first")
third=$(commit 'fix: three' -p "$second")
fourth=$(commit 'feature: four' -p "$third")
fifth=$(commit 'docs: five' -p "$fourth")
run_check "$base..$fifth"
assert_status 1
assert_output "$(short "$second")  Second change"
assert_output "$(short "$fourth")  feature: four"
assert_output '2 of 5 commits rejected'
assert_output '<type>(<scope>)!: <description>'
assert_output 'feat, fix, docs, test, chore, refactor, perf, build, ci, style, revert'
assert_output "$documentation"
refute_output 'feat: one'
refute_output 'fix: three'
refute_output 'docs: five'
end

begin 'ignores the history older than the range'
run_check "$fourth..$fifth"
assert_status 0
assert_output '1 commit checked'
end

begin 'accepts an empty range'
run_check "$fifth..$fifth"
assert_status 0
assert_output 'No commit to check'
end

begin 'skips a merge commit and checks what it brings'
side=$(commit 'feat: side' -p "$base")
merge=$(commit "Merge branch 'side'" -p "$first" -p "$side")
run_check "$base..$merge"
assert_status 0
assert_output '2 commits checked'
end

begin 'checks origin/main..HEAD by default'
git update-ref refs/remotes/origin/main "$fourth"
git update-ref --no-deref HEAD "$fifth"
run_check
assert_status 0
assert_output '1 commit checked'
end

begin 'ignores a configuration that adds signatures to the log'
git config log.showSignature true
run_check "$fourth..$fifth"
assert_status 0
git config --unset log.showSignature
end

unknown=1111111111111111111111111111111111111111
cannot_run 'an unknown start of the range' "cannot resolve '$unknown'" "$unknown..$fifth"
cannot_run 'an unknown end of the range' "cannot resolve 'missing'" "$base..missing"
cannot_run 'a range without a start' 'is not a range' "..$fifth"
cannot_run 'a range without an end' 'is not a range' "$base.."
cannot_run 'a revision that is not a range' 'is not a range' "$fifth"
cannot_run 'a symmetric range' 'is not a range' "$base...$fifth"
cannot_run 'an empty argument' 'is not a range' ''
cannot_run 'an unknown option' "unknown option '--all'" --all
cannot_run 'two arguments' 'at most one range' "$base..$first" "$first..$fifth"

git update-ref -d refs/remotes/origin/main
cannot_run 'a missing origin/main' "cannot resolve 'origin/main'"

git update-ref refs/heads/shallow "$fifth"
git clone -q --depth 2 --branch shallow "file://$workspace/repository" "$workspace/shallow"
cd "$workspace/shallow"
cannot_run 'a shallow clone' 'shallow' "$fourth..$fifth"

mkdir "$workspace/plain"
cd "$workspace/plain"
GIT_CEILING_DIRECTORIES=$workspace
export GIT_CEILING_DIRECTORIES
cannot_run 'a folder outside a repository' 'not in a git repository' "$base..$fifth"

if [ "$failures" -gt 0 ]; then
  printf '\n%s of %s cases failed\n' "$failures" "$total"
  exit 1
fi
printf '%s cases passed\n' "$total"
