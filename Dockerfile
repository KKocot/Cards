# Multi-stage build dla aplikacji React + Vite
# Stage 1: Builder - budowanie aplikacji
FROM node:24.24.0-alpine3.25@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS builder

WORKDIR /app

COPY package*.json .npmrc ./
RUN npm ci --quiet --ignore-scripts

COPY . .

# Run CI checks before build
RUN npm run lint && npm run type-check

RUN npm run build

# Stage 2: Production - serwowanie plików statycznych
FROM node:24.24.0-alpine3.25@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f

WORKDIR /app

# Instalacja serve i wget (dla healthcheck)
RUN npm install -g --ignore-scripts serve@14.2.8 && \
    apk add --no-cache wget

# Tworzenie non-root user dla bezpieczeństwa
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 cardgame

# Kopiowanie zbudowanych plików
COPY --from=builder /app/dist ./dist

# Ustawienie ownership
RUN chown -R cardgame:nodejs /app

USER cardgame

EXPOSE 3000

# Serve z obsługą SPA (fallback do index.html)
CMD ["serve", "-s", "dist", "-l", "3000"]
