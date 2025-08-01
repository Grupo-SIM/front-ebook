FROM node:18-alpine AS builder
WORKDIR /my-space

ARG NEXT_PUBLIC_API_URL=https://back.ebooksim.com

COPY package.json ./
RUN npm i --legacy-peer-deps
COPY . .
COPY env.production .env.production

# Set environment variable for build
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /my-space

COPY --from=builder /my-space/next.config.ts ./
COPY --from=builder /my-space/public ./public
COPY --from=builder /my-space/.next/standalone ./
COPY --from=builder /my-space/.next/static ./.next/static

EXPOSE 3000

CMD ["node", "server.js"]
