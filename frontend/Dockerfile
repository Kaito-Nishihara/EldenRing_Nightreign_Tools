FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
# standalone の server.js は HOSTNAME で待ち受ける。Docker が入れるコンテナの名前のままだと、localhost で応答しない
ENV HOSTNAME=0.0.0.0
# 元のイメージが作られた後に出た、OS のパッケージの修正を取り込む
RUN apk upgrade --no-cache
# 起動は node だけで行う。使わない npm と yarn は、脆弱性の元になるので外す
RUN rm -rf /usr/local/lib/node_modules /opt/yarn-* \
    /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg
COPY --from=builder /app/.next/standalone ./
# 画面の JavaScript と CSS、画像は standalone に入らないので、別に写す
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
