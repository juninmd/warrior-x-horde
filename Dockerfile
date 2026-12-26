# Build stage
# Node 25+ não distribui mais o corepack; instalamos o pnpm direto via npm
# (versão igual à de packageManager no package.json).
FROM node:22-slim AS builder
WORKDIR /app
RUN npm install -g pnpm@10.33.2
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

# Final stage: runs as a non-root user (DS-0002)
FROM nginx:alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=builder /app/dist /usr/share/nginx/html
RUN addgroup -g 10001 app && adduser -u 10001 -G app -s /bin/sh -D app
USER app
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
