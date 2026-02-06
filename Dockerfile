# Multi-stage build dla aplikacji React + Vite
# Stage 1: Builder - budowanie aplikacji
FROM node:24-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci --quiet

COPY . .

# Run CI checks before build
RUN npm run lint && npm run type-check

RUN npm run build

# Stage 2: Production - serwowanie plików statycznych
FROM node:24-alpine

WORKDIR /app

# Instalacja serve i wget (dla healthcheck)
RUN npm install -g serve && \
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
