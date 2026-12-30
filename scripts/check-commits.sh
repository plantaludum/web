#!/usr/bin/env sh
# Checks that commit messages follow the rule of docs/delivery/continuous-integration.md.
#
# Copy of scripts/check-commits.sh of the `api` repository, with `origin/main` as the default
# range and the documentation page of this repository. Both repositories must reject the same
# commits: apply a change of the rule to both copies, with scripts/check-commits-test.sh.
#
#   scripts/check-commits.sh [<from>..<to>]    default: origin/main..HEAD
#
# Exit codes: 0 every commit conforms, 1 at least one commit is rejected, 2 the check could not run.
set -eu

# The result must not depend on the locale: in the C locale, grep matches bytes.
LC_ALL=C
export LC_ALL

types='feat|fix|docs|test|chore|refactor|perf|build|ci|style|revert'
form="^($types)(\\([a-z0-9][a-z0-9-]*\\))?!?: [^ ].*\$"
documentation='docs/delivery/continuous-integration.md'

nl='
'
cr=$(printf '\r')

cannot_run() {
  printf 'check-commits: %s\n' "$1" >&2
  exit 2
}

resolve() {
  git rev-parse --verify --quiet --end-of-options "$1^{commit}" ||
    cannot_run "cannot resolve '$1' to a commit"
}

# A grep failure must not read as "no match", so it stops the check.
has_conventional_form() {
  grep_status=0
  printf '%s\n' "$1" | grep -Eq -e "$form" || grep_status=$?
  [ "$grep_status" -le 1 ] || cannot_run "grep failed with the exit code $grep_status"
  return "$grep_status"
}

add_reason() {
  reasons="$reasons    - $1$nl"
}

# Sets `subject` and `reasons`. The message is only ever expanded inside quotes, because it can
# hold any character.
examine() {
  message=$1
  reasons=''

  subject=${message%%"$nl"*}
  second_line=''
  if [ "$subject" != "$message" ]; then
    second_line=${message#*"$nl"}
    second_line=${second_line%%"$nl"*}
  fi

  case $subject in
    *"$cr")
      add_reason 'the subject ends with a carriage return: write the message with LF line endings'
      subject=${subject%"$cr"}
      second_line=${second_line%"$cr"}
      ;;
  esac

  if ! has_conventional_form "$subject"; then
    add_reason 'the subject is not written as <type>(<scope>)!: <description>'
  else
    case $subject in
      *' ') add_reason 'the subject ends with a space' ;;
    esac
  fi

  case $subject in
    *PLANT-[0-9]*) add_reason 'the subject holds an issue identifier: move it to the body' ;;
  esac

  if [ -n "$second_line" ]; then
    add_reason 'the second line is not empty: separate the body from the subject'
  fi
}

[ "$#" -le 1 ] || cannot_run 'expected at most one range'
range=${1-origin/main..HEAD}
case $range in
  -*) cannot_run "unknown option '$range'" ;;
  # git reads a missing side as HEAD, which would turn an unset variable into an empty range.
  *...* | ..* | *..) cannot_run "'$range' is not a range: expected <from>..<to>" ;;
  *..*) ;;
  *) cannot_run "'$range' is not a range: expected <from>..<to>" ;;
esac

shallow=$(git rev-parse --is-shallow-repository 2>/dev/null) || cannot_run 'not in a git repository'
# The missing history of a shallow clone would silently remove commits from the range.
[ "$shallow" = false ] || cannot_run 'the clone is shallow: run git fetch --unshallow'

from=$(resolve "${range%%..*}")
to=$(resolve "${range#*..}")
commits=$(git rev-list --reverse --no-merges "$from..$to") || cannot_run "cannot list the commits of $range"

checked=0
rejected=0
for commit in $commits; do
  message=$(git -c log.showSignature=false log -1 --format=%B "$commit") ||
    cannot_run "cannot read the commit $commit"
  examine "$message"
  checked=$((checked + 1))
  if [ -n "$reasons" ]; then
    rejected=$((rejected + 1))
    hash=$(git rev-parse --short "$commit") || cannot_run "cannot read the commit $commit"
    printf '%s  %s\n%s\n' "$hash" "$subject" "$reasons"
  fi
done

if [ "$checked" -eq 1 ]; then noun=commit; else noun=commits; fi

if [ "$rejected" -gt 0 ]; then
  printf '%s of %s %s rejected.\n\n' "$rejected" "$checked" "$noun"
  printf 'Expected form:  <type>(<scope>)!: <description>\n'
  printf '                (<scope>) is optional: lowercase letters, digits and hyphens\n'
  printf '                ! is optional: it marks a breaking change\n'
  printf 'Accepted types: %s\n' "$(printf '%s' "$types" | sed 's/|/, /g')"
  printf 'How to fix:     %s\n' "$documentation"
  exit 1
fi

if [ "$checked" -eq 0 ]; then
  printf 'No commit to check in %s\n' "$range"
else
  printf '%s %s checked, every message conforms\n' "$checked" "$noun"
fi
