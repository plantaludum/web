#!/usr/bin/env sh
# Checks that the copy of the OpenAPI contract held by this repository equals the contract of
# the `api` repository, on its integration branch. Described in
# docs/delivery/continuous-integration.md.
#
#   scripts/check-contract.sh
#
# Environment:
#   CONTRACT_URL    address of the contract to compare with (default: the `staging` branch of
#                   the public `api` repository)
#   CONTRACT_COPY   path of the copy (default: packages/api-sdk/openapi/api-docs.json)
#
# Exit codes: 0 the copy equals the contract, 1 it differs, 2 the check could not compare.
set -eu

root=$(cd "$(dirname "$0")/.." && pwd)
url=${CONTRACT_URL:-https://raw.githubusercontent.com/plantaludum/api/staging/sdk/specs/api-docs.json}
copy=${CONTRACT_COPY:-$root/packages/api-sdk/openapi/api-docs.json}

# A check that cannot compare must not pass.
cannot_compare() {
  printf 'check-contract: %s\n' "$1" >&2
  exit 2
}

[ -r "$copy" ] || cannot_compare "the copy $copy cannot be read"

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
trap 'exit 2' HUP INT TERM

curl --fail --silent --show-error --location --max-time 60 --retry 2 --output "$work/contract" "$url" ||
  cannot_compare "the contract of the api repository could not be downloaded from $url"
[ -s "$work/contract" ] || cannot_compare "the contract downloaded from $url is empty"

# `sync` copies the file unchanged, so equal contracts have equal bytes.
if cmp -s "$work/contract" "$copy"; then
  echo "The copy of the OpenAPI contract equals the contract of the api repository."
  exit 0
fi

cat >&2 <<MESSAGE
The copy of the OpenAPI contract differs from the contract of the api repository.

  copy:      $copy
  contract:  $url

Update the copy and the generated client, with the api repository cloned next to this one and
its staging branch up to date, then commit the result:

  npm run sync -w @plantaludum/api-sdk

The contract of the api repository changes without a commit here, so this difference may not
come from the commit that shows it. See docs/delivery/continuous-integration.md.
MESSAGE
exit 1
