FROM node:18-alpine AS builder
WORKDIR /my-space
COPY package.json ./
RUN npm i --legacy-peer-deps
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /my-space

COPY --from=builder /my-space/next.config.ts ./
COPY --from=builder /my-space/public ./public
COPY --from=builder /my-space/.next/standalone ./
COPY --from=builder /my-space/.next/static ./.next/static

EXPOSE 3000

CMD ["node", "server.js"]
