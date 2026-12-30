#!/usr/bin/env sh
# Tests scripts/check-contract.sh against local files, without the network.
#
#   scripts/check-contract-test.sh
set -eu

script_dir=$(cd "$(dirname "$0")" && pwd)
script="$script_dir/check-contract.sh"

workspace=$(mktemp -d)
trap 'rm -rf "$workspace"' EXIT
trap 'exit 1' HUP INT TERM

printf '{"openapi":"3.1.0","paths":{"/a":{}}}\n' >"$workspace/contract.json"
cp "$workspace/contract.json" "$workspace/same.json"
printf '{"openapi":"3.1.0","paths":{"/a":{},"/b":{}}}\n' >"$workspace/other.json"
# The same content with another layout is another file: the copy is compared byte for byte.
printf '{ "openapi": "3.1.0", "paths": { "/a": {} } }\n' >"$workspace/reformatted.json"
: >"$workspace/empty.json"

total=0
failures=0

# expect <name> <exit code> <text of the output> <copy> <contract>
expect() {
  total=$((total + 1))
  status=0
  output=$(CONTRACT_COPY="$4" CONTRACT_URL="file://$5" sh "$script" 2>&1) || status=$?
  if [ "$status" -ne "$2" ]; then
    failures=$((failures + 1))
    printf 'FAIL  %s\n      exit code %s, expected %s\n' "$1" "$status" "$2"
    printf '%s\n' "$output" | sed 's/^/      | /'
    return 0
  fi
  case $output in
    *"$3"*) ;;
    *)
      failures=$((failures + 1))
      printf 'FAIL  %s\n      the output does not hold: %s\n' "$1" "$3"
      printf '%s\n' "$output" | sed 's/^/      | /'
      ;;
  esac
}

expect 'passes when the copy equals the contract' 0 'equals the contract' \
  "$workspace/same.json" "$workspace/contract.json"
expect 'fails on a difference, with the command that updates the copy' 1 'npm run sync -w @plantaludum/api-sdk' \
  "$workspace/other.json" "$workspace/contract.json"
expect 'fails on the same content written another way' 1 'differs from the contract' \
  "$workspace/reformatted.json" "$workspace/contract.json"
expect 'fails when the contract cannot be downloaded' 2 'could not be downloaded' \
  "$workspace/same.json" "$workspace/missing.json"
expect 'fails when the downloaded contract is empty' 2 'is empty' \
  "$workspace/same.json" "$workspace/empty.json"
expect 'fails when the copy cannot be read' 2 'cannot be read' \
  "$workspace/no-copy.json" "$workspace/contract.json"

if [ "$failures" -gt 0 ]; then
  printf '\n%s of %s cases failed\n' "$failures" "$total"
  exit 1
fi
printf '%s cases passed\n' "$total"
