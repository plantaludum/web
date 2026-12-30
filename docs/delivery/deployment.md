# Deployment

A maintainer puts a commit of `main` into production with the workflow
[`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml), started by hand. Nothing
is deployed by a push.

The same workflow returns to a previous version: it deploys the commit it is given.

## Deploy a commit

1. Wait for the image of the commit: the run of _CI_ for that commit of `main` is green, its
   `image` job included ([Image](image.md#publication)).
2. On GitHub: _Actions_ → _Deploy_ → _Run workflow_. Keep the branch `main`.
3. Leave `commit` empty to deploy the latest commit of `main`, or give the full hash of a commit
   of `main`. Then _Run workflow_.

With the command line:

```bash
gh workflow run deploy.yml --ref main                      # the latest commit of main
gh workflow run deploy.yml --ref main -f commit=<commit>   # a given commit of main
```

The run ends in success only when the web app is healthy on the machine and
`https://plantaludum.org/version` answers with the commit.

The API, Keycloak and the databases are not restarted. The web app is unavailable for a few
seconds, and the users stay signed in.

## Return to the previous version

Deploy the commit that was in service before. Find it in the history of the workflow:

```bash
gh run list --workflow deploy.yml --status success --limit 5
```

Each run names its commit in its summary. Then:

```bash
gh workflow run deploy.yml --ref main -f commit=<previous commit>
```

Any commit of `main` that has an image can be deployed, in any order. The web app has no
database schema: nothing else is rolled back. `main` does not move: fix the fault with a new
commit, then deploy it.

## What the workflow does

| Job       | Step                                     | What it does                                                                                                                                   |
| --------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `resolve` | Refuse a run started from another branch | Stops a run that was not started from `main`                                                                                                   |
| `resolve` | Resolve the commit and check its image   | [`scripts/resolve-deployment.sh`](../../scripts/resolve-deployment.sh): the commit is a full hash, `main` holds it, and its image is published |
| `deploy`  | Write the deployment key                 | Writes the key and the host key of the machine, from the secrets of the environment                                                            |
| `deploy`  | Deploy on the machine                    | Opens an SSH connection and asks for `deploy-web <commit>`. The log of the step is the output of the machine                                   |
| `deploy`  | Check the commit the web app announces   | Reads `/version` on the public address until it answers with the commit, for one minute at most                                                |

Only `deploy` runs in the `production` environment, so only it holds the key. It checks out
nothing: no file of the repository runs on the runner that holds the key.

The value of `commit` is typed by a person. It reaches the script as an argument, is matched
against the pattern of a full hash, and is never executed.

On the machine, the key can start one program only, which accepts `deploy-web` with a commit of
`main` of this repository and nothing else. It cannot deploy or roll back the API, and it cannot
open a shell. What the machine does then is documented in the `api` repository:
[Deploy the web app](https://github.com/plantaludum/api/blob/staging/docs/deployment/deploy-and-rollback.md#deploy-the-web-app).

Deployments run one at a time, in the order they were started, and a deployment that is running
is never cancelled. On the machine, a deployment of the web app waits for a deployment of the
API that runs.

## Follow a deployment

On GitHub: _Actions_ → _Deploy_, then the run. With the command line:

```bash
gh run list --workflow deploy.yml --limit 5
gh run watch <run id>
```

The version in service, from any computer:

```bash
curl -s https://plantaludum.org/version
```

## When a deployment fails

| Where it failed                                   | What production runs                    | What to do                                                                                                                                                                                                                                      |
| ------------------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| _Refuse a run started from another branch_        | The previous version, untouched         | Start the workflow again from `main`                                                                                                                                                                                                            |
| _Resolve the commit and check its image_          | The previous version, untouched         | The line `Refused:` says why: the value is not a full hash, `main` does not hold the commit, or the commit has no image. For a missing image, read the run of _CI_ of that commit                                                               |
| _Write the deployment key_, or the SSH connection | The previous version, untouched         | Check the secrets and the variables of the environment ([Settings on GitHub](#settings-on-github)), and the key on the machine                                                                                                                  |
| _Deploy on the machine_                           | Depends on the step the log names       | Read the line `FAILED at step:` and the table of the `api` repository ([When a deployment of the web app fails](https://github.com/plantaludum/api/blob/staging/docs/deployment/deploy-and-rollback.md#when-a-deployment-of-the-web-app-fails)) |
| _Check the commit the web app announces_          | The new version, healthy on the machine | The public address does not reach it: the proxy or DNS, on the machine                                                                                                                                                                          |

To run a failed run again: _Re-run jobs_, or `gh run rerun <run id>`. A deployment of the same
commit can run any number of times.

To reproduce the second step on your computer, with Docker running:

```bash
git fetch origin
scripts/resolve-deployment.sh <commit>
```

It prints the commit when it can be deployed, or `Refused:` and the reason.

## Settings on GitHub

The workflow reads everything from the environment `production` of this repository. Create it
in _Settings_ → _Environments_, and under _Deployment branches and tags_ allow `main` only: a
run of another branch then gets neither the key nor the address.

| Name                 | Kind     | Content                                                                                     |
| -------------------- | -------- | ------------------------------------------------------------------------------------------- |
| `DEPLOY_SSH_KEY`     | Secret   | The private key of the deployment of the web app. It is not the key of the `api` repository |
| `DEPLOY_KNOWN_HOSTS` | Secret   | The host key of the machine, as a `known_hosts` line                                        |
| `DEPLOY_HOST`        | Variable | The name or the address of the machine, as written in `DEPLOY_KNOWN_HOSTS`                  |
| `DEPLOY_USER`        | Variable | The account of the machine the key belongs to: `deploy`                                     |
| `WEB_URL`            | Variable | The public address of the web app, `https://plantaludum.org`, without a slash at the end    |

How to create the key and install it on the machine:
[Deployment key of the web app](https://github.com/plantaludum/api/blob/staging/docs/deployment/configuration.md#deployment-key-of-the-web-app),
in the `api` repository.

No other workflow names the environment, and no workflow of this repository reads these values
for a pull request.
