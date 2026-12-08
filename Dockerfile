FROM --platform=$BUILDPLATFORM node:26.14.0-alpine@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb AS base
LABEL maintainer="Antoine ZANARDI"
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
ENV CI="true"

RUN npm install -g corepack --force

RUN corepack enable

RUN mkdir -p "$PNPM_HOME" && chown node:node "$PNPM_HOME"

FROM base AS development

RUN apk add --no-cache bash

USER node

WORKDIR /app

COPY --chown=node:node package.json ./
COPY --chown=node:node pnpm-lock.yaml ./
COPY --chown=node:node pnpm-workspace.yaml ./
COPY --chown=node:node packages/schemas/package.json ./packages/schemas/package.json
COPY --chown=node:node tsconfig*.json ./
COPY --chown=node:node configs/typescript ./configs/typescript/
COPY --chown=node:node scripts/setup/post-install-prepare.sh ./scripts/setup/post-install-prepare.sh

RUN pnpm install --frozen-lockfile

COPY --chown=node:node src/ src/

CMD [ "pnpm", "run", "start:dev" ]

FROM --platform=$BUILDPLATFORM base AS build

RUN apk add --no-cache bash

USER node

WORKDIR /app

COPY --chown=node:node package.json ./
COPY --chown=node:node pnpm-lock.yaml ./
COPY --chown=node:node pnpm-workspace.yaml ./
COPY --chown=node:node packages/schemas/package.json ./packages/schemas/package.json
COPY --chown=node:node tsconfig*.json ./
COPY --chown=node:node configs/typescript ./configs/typescript/
COPY --chown=node:node configs/nest ./configs/nest/
COPY --chown=node:node configs/swc ./configs/swc/
COPY --chown=node:node scripts/setup/post-install-prepare.sh ./scripts/setup/post-install-prepare.sh
COPY --chown=node:node scripts/checks/secrets/check-secrets-in-built-output.sh ./scripts/checks/secrets/check-secrets-in-built-output.sh
COPY --chown=node:node src/ src/
COPY --chown=node:node --from=development /app/node_modules node_modules/

RUN pnpm run build && pnpm run check:secrets-in-built-output

ENV NODE_ENV="production"

RUN pnpm prune --prod

FROM node:26.14.0-alpine@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb AS production

RUN apk add --no-cache tini=0.19.0-r3

USER node

ENV NODE_ENV="production"
ENV SERVER_PORT=3000

WORKDIR /app

COPY --chown=node:node package.json ./
COPY --chown=node:node --from=build /app/node_modules node_modules/
COPY --chown=node:node --from=build /app/dist dist/
COPY --chown=node:node public/ public/
COPY --chown=node:node configs/migrations ./configs/migrations
COPY --chown=node:node migrations ./migrations

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 -O /dev/null http://127.0.0.1:${SERVER_PORT}/ || exit 1

STOPSIGNAL SIGTERM

ENTRYPOINT [ "/sbin/tini", "--" ]
CMD [ "node", "dist/main.js" ]