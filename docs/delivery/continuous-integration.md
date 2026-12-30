# Continuous integration

The workflow [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) verifies every push,
on every branch. A pull request from a fork runs the same checks. A pull request from a branch
of this repository starts nothing more: the push of its branch already ran them.

## The jobs

| Job        | What it verifies                                                                                                                               | Reproduce it                                                 |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| `commits`  | The shell scripts pass `shellcheck` and their own tests, and the message of each new commit follows [the commit rule](#the-commit-rule)        | [The `commits` job](#the-commits-job)                        |
| `verify`   | The format, the lint, the types, the unit and component tests, the build of every package, and the end-to-end tests that need no other service | `npm run format:check`, `npm run verify`, `npm run test:e2e` |
| `contract` | The copy of the OpenAPI contract in `packages/api-sdk` equals the contract of the `api` repository                                             | `scripts/check-contract.sh`                                  |
| `image`    | Nothing more: it builds and publishes the image of a commit of `main`, after `commits` and `verify` passed. See [Image](image.md#publication)  | [Build it](image.md#build-and-run-it-on-your-computer)       |

No job reads a secret of the repository. Only `image` may write a package, and it never runs for
a pull request or for another branch than `main`.

Every command runs from the root of the repository, on the Node of `.nvmrc`.

### The `verify` job

```bash
npm ci
npx playwright install --with-deps chromium
npm run format:check
npm run verify
npm run test:e2e
```

The job fails at the first command that fails. Run that command: its output on your computer is
the output of the job. `npm run format` fixes a format failure.

Two things differ from a developer machine:

- The job does not download Satoshi. No test needs it, and the checks then depend on no site
  other than the package registry.
- The job keeps the cache of Turborepo from one run to the next. A task whose inputs did not
  change is not run again: its log says `cache hit`. To run every task again on your computer:
  `npx turbo run lint check test build --force`.

The component tests and the end-to-end tests need the Chromium of Playwright. Without it they
fail: they are never skipped.

### What no job runs

`npm run test:e2e:session` signs in for real: it needs the Keycloak and the API of the `api`
repository. No job starts them, so no job runs these tests. Run them on your computer for a
change that touches the session, the sign-in or the header ([README](../../README.md#check)).

### The `commits` job

```bash
shellcheck scripts/*.sh
scripts/check-commits-test.sh
scripts/check-contract-test.sh
scripts/resolve-deployment-test.sh
scripts/check-commits.sh
```

The last command examines the commits of your branch that `origin/main` does not hold. The job
examines the commits of the push: for a first push of a branch, the same ones.

### The `contract` job

```bash
scripts/check-contract.sh
```

It downloads the contract of the `staging` branch of the `api` repository, and compares it with
`packages/api-sdk/openapi/api-docs.json`.

| Result                         | Meaning                                                                                      |
| ------------------------------ | -------------------------------------------------------------------------------------------- |
| Status 0                       | The copy equals the contract                                                                 |
| Status 1, with the differences | The copy differs. Either this repository is late, or the commit changed the copy by hand     |
| Status 2                       | The contract could not be downloaded or read. The check did not compare: start the job again |

To fix a difference, take the contract again and generate the client, with a checkout of `api`
on `staging` next to this repository:

```bash
npm run sync -w @plantaludum/api-sdk
```

then fix what no longer compiles and commit the copy with the generated code
([`packages/api-sdk/README.md`](../../packages/api-sdk/README.md)).

The contract of `api` changes without a push here. So this job can turn red on a commit that
did nothing wrong, and it does not block the image: `image` waits for `commits` and `verify`
only.

## The commit rule

A commit message follows the
[conventional commits](https://www.conventionalcommits.org/en/v1.0.0/), with the same rule as the
`api` repository:

```
<type>(<scope>)!: <description>

<body>
```

- `<type>` is one of `feat`, `fix`, `docs`, `test`, `chore`, `refactor`, `perf`, `build`, `ci`,
  `style` and `revert`.
- `(<scope>)` is optional. It holds lowercase letters, digits and hyphens: `ui`, `session`,
  `api-sdk`, `ci`.
- `!` is optional. It marks a breaking change.
- Exactly one space follows the colon, and the subject does not end with a space.
- The subject holds no Linear issue identifier. Put it in the body, on a line such as
  `Refs: PLANT-123`.
- An empty line separates the subject from the body.

| Accepted                               |                                                 |
| -------------------------------------- | ----------------------------------------------- |
| `feat(session): sign in with Keycloak` |                                                 |
| `feat(ui)!: remove the legacy button`  | Breaking change                                 |
| `revert: sign in with Keycloak`        | Revert, with the subject of the reverted commit |

| Rejected                                           | Why                                         |
| -------------------------------------------------- | ------------------------------------------- |
| `Sign in with Keycloak`                            | No type                                     |
| `feature: sign in with Keycloak`                   | Unknown type                                |
| `feat(Session): sign in with Keycloak`             | Uppercase letter in the scope               |
| `feat(session,ui): sign in with Keycloak`          | Two scopes                                  |
| `feat(session): sign in with Keycloak (PLANT-123)` | Issue identifier in the subject             |
| `Revert "feat(session): sign in with Keycloak"`    | Subject written by `git revert`: rewrite it |
| `fixup! feat(session): sign in with Keycloak`      | Commit to squash before pushing             |

Merge commits are not examined. The check examines new commits only: a commit that is already
on `main` is never judged again.

`scripts/check-commits.sh` is a copy of the script of `api`. A change of the rule goes to both
repositories, with `scripts/check-commits-test.sh`.

### Fix a rejected commit

The last commit:

```bash
git commit --amend
```

An older commit of your branch: mark it `reword` in the list that opens, or `fixup` to merge a
`fixup!` commit into the one above it.

```bash
git rebase -i origin/main
```

Run `scripts/check-commits.sh` again, then push. If the branch was already pushed, use
`git push --force-with-lease`.

Do not rewrite a commit that is already on `main`. Its check stays red, its image is not
published, and the next push is judged on its own commits.

### Check before each push

Git can run the check for you. This hook is optional, and a clone does not install it:

```bash
hook="$(git rev-parse --git-path hooks)/pre-push"
printf '#!/bin/sh\nexec scripts/check-commits.sh\n' > "$hook"
chmod +x "$hook"
```

The command replaces an existing `pre-push` hook.

## A finding of the secret scan

The `image` job scans the whole history with [gitleaks](https://github.com/gitleaks/gitleaks)
before it builds: the image is public, and so is the history it is built from. To run the scan,
with Docker:

```bash
docker run --rm --volume "$PWD:/repo:ro" zricethezav/gitleaks:v8.30.1 \
  git /repo --config /repo/.gitleaks.toml --no-banner --redact
```

- **A real secret.** Revoke it where it was issued first: it is public as soon as it was
  pushed, and removing the commit does not take it back.
- **A value that is not a secret**, such as the key of a test. Add it to
  [`.gitleaks.toml`](../../.gitleaks.toml), with the narrowest rule, path and pattern that
  match it, and a comment that says why it is safe.
