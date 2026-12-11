# SPDX-License-Identifier: AGPL-3.0-only
# Build from the repository root:  docker build -f gymplus/Dockerfile --build-arg SOURCE_COMMIT=$(git rev-parse HEAD) .
FROM node:24-alpine
ARG SOURCE_COMMIT
ENV GYMPLUS_SOURCE_COMMIT=$SOURCE_COMMIT NODE_ENV=production PORT=8080
LABEL org.opencontainers.image.source="https://github.com/tibetegya/opengym-gymplus" \
      org.opencontainers.image.licenses="AGPL-3.0-only" \
      org.opencontainers.image.revision=$SOURCE_COMMIT
WORKDIR /app
COPY LICENSE NOTICE.md GYMPLUS.md ./
COPY catalogue/exercises ./catalogue/exercises
COPY gymplus/catalog-server.js ./gymplus/
USER node
EXPOSE 8080
CMD ["node", "gymplus/catalog-server.js"]
