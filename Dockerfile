# syntax=docker/dockerfile:1

# Image of the web app: the Node server of `app`, with what it needs at run time and nothing else.
# Built from the root of the repository. Described in docs/delivery/image.md.
#
#   docker build --build-arg BUILD_COMMIT="$(git rev-parse HEAD)" --tag plantaludum-web .
#
# The image is public: no secret and no file of Satoshi may enter a layer. The build reads
# neither, and .dockerignore keeps them out of the context.

FROM node:26-bookworm-slim AS build
WORKDIR /repo

# The manifests alone first, so that a change to the sources does not install again.
COPY package.json package-lock.json .npmrc ./
COPY app/package.json app/
COPY packages/api-sdk/package.json packages/api-sdk/
COPY packages/config/package.json packages/config/
COPY packages/ui/package.json packages/ui/
RUN npm ci

COPY . .
RUN npx turbo run build --filter=@plantaludum/app

# Only what the server imports at run time, with the installed versions.
RUN node scripts/runtime-modules.ts /runtime/node_modules

FROM node:26-bookworm-slim
ENV NODE_ENV=production

WORKDIR /app
COPY --from=build /runtime/node_modules node_modules
COPY --from=build /repo/app/package.json package.json
COPY --from=build /repo/app/build build
COPY scripts/fetch-fonts.ts scripts/start-image.sh scripts/

# The session file and the files of Satoshi the start command downloads. A volume mounted here
# takes the owner of the folder.
RUN mkdir /data && chown node:node /data
VOLUME /data

ARG BUILD_COMMIT=unknown
ENV BUILD_COMMIT=$BUILD_COMMIT \
  PORT=3000 \
  SESSION_DB_PATH=/data/sessions.sqlite \
  SATOSHI_DIR=/data/fonts/satoshi

USER node
EXPOSE 3000

# With Node, so that the image needs no HTTP client.
HEALTHCHECK --interval=10s --timeout=5s --start-period=30s --retries=3 \
  CMD ["node", "-e", "fetch(`http://127.0.0.1:${process.env.PORT}/version`).then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]

CMD ["scripts/start-image.sh"]
