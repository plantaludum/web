# Delivery

How a change to the web app is verified, built into an image and put into production.

| Page                                                | Content                                                                                                                  |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| [Continuous integration](continuous-integration.md) | The checks that run on each push, what each one verifies, the command that reproduces it, and the commit rule            |
| [Image](image.md)                                   | What the image holds, every variable it reads, how to build and run it on your computer, and how it is published         |
| [Deployment](deployment.md)                         | How to put a commit into production, how to follow it, how to return to the previous version, and the settings on GitHub |

The web app runs in the production stack of the `api` repository, next to the API and Keycloak.
That repository documents the machine: the service, its names, its configuration files and what
a deployment does there
([`docs/deployment`](https://github.com/plantaludum/api/tree/staging/docs/deployment)).

The publication of the component library is apart: [`packages/ui/README.md`](../../packages/ui/README.md).
