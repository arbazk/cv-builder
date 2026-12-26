# Builds the app and runs it as one server. See docs/hosting.md for the settings it needs.
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/
COPY shared/package.json shared/
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
COPY client/package.json client/
COPY server/package.json server/
COPY shared/package.json shared/
RUN npm ci --omit=dev --workspace=server --workspace=shared --no-audit --no-fund && npm cache clean --force
COPY tsconfig.json ./
COPY shared shared
COPY server server
COPY --from=build /app/client/build client/build
USER node
WORKDIR /app/server
EXPOSE 5000
# Node gets SIGTERM directly, without npm in between, so it can finish open requests.
CMD ["node", "--import", "tsx", "server.ts"]
