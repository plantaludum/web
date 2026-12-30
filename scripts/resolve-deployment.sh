#!/usr/bin/env sh
# Resolves the commit a deployment asks for and checks that it can be deployed: `main` holds it
# and its image is published. Run by the Deploy workflow before it reaches the production
# machine. Described in docs/delivery/deployment.md.
#
#   scripts/resolve-deployment.sh [<commit>]
#
# <commit> is a full commit hash. Without it, or with an empty one, the commit is the head of
# `main`. The script prints the full hash of the commit to deploy on its standard output.
#
# Environment:
#   DEPLOY_BRANCH   branch a deployed commit must belong to (default: origin/main)
#   DEPLOY_IMAGE    image of the web app, without a tag (default: ghcr.io/plantaludum/web)
#
# Exit codes: 0 the commit can be deployed, 1 it is refused, 2 the check could not run.
set -eu

branch=${DEPLOY_BRANCH:-origin/main}
image=${DEPLOY_IMAGE:-ghcr.io/plantaludum/web}
requested=${1-}

refuse() {
  printf 'Refused: %s\n' "$1" >&2
  exit 1
}

head=$(git rev-parse --verify --quiet "$branch^{commit}") || {
  printf 'resolve-deployment: cannot resolve %s to a commit\n' "$branch" >&2
  exit 2
}

if [ -z "$requested" ]; then
  commit=$head
else
  # A full hash only: a short hash or a branch name could name another commit tomorrow. The
  # check is a pattern match, so the text a person typed is never executed.
  case $requested in
    *[!0-9a-f]*) refuse "'$requested' is not a full commit hash: 40 lowercase hexadecimal characters." ;;
  esac
  [ "${#requested}" -eq 40 ] ||
    refuse "'$requested' is not a full commit hash: 40 lowercase hexadecimal characters."
  commit=$requested
fi

git cat-file -e "$commit^{commit}" 2>/dev/null ||
  refuse "$commit is not a commit of this repository."
git merge-base --is-ancestor "$commit" "$head" ||
  refuse "$commit is not a commit of $branch. Only a commit of the main branch is deployed."

# The image of a commit is published only when its verification passed. The machine pulls it
# without an account, so the check asks the registry without one too.
docker manifest inspect "$image:$commit" >/dev/null 2>&1 ||
  refuse "no image $image:$commit exists. The CI workflow publishes the image of a commit of main only when its checks pass: look at the run of that commit."

printf '%s\n' "$commit"
