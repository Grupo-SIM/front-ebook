FROM node:18-alpine as builder
WORKDIR /my-space

# Define build args
ARG NEXT_PUBLIC_API_URL=https://back.ebooksim.com

COPY package.json package-lock.json ./
RUN npm i --legacy-peer-deps
COPY . .
COPY env.production .env.production

# Set environment variable for build
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN npm run build

FROM node:18-alpine as runner
WORKDIR /my-space
COPY --from=builder /my-space/package.json .
COPY --from=builder /my-space/package-lock.json .
COPY --from=builder /my-space/next.config.ts ./
COPY --from=builder /my-space/public ./public
COPY --from=builder /my-space/.next/standalone ./
COPY --from=builder /my-space/.next/static ./.next/static
EXPOSE 3000
ENTRYPOINT ["node", "server.js"]