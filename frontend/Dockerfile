FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./

RUN npm ci

COPY . .

ENV VITE_API_URL=/api/afisha
ENV VITE_CDN_URL=/content/afisha

RUN npm run build


FROM alpine:3.22 AS production

COPY --from=build /app/dist /dist

RUN mkdir -p /output

CMD ["sh", "-c",\
"set -eu; test -f /dist/index.html; find /output -mindepth 1 -maxdepth 1 -exec rm -rf {} +; cp -a /dist/. /output/"]