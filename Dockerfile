# ─────────────────────────────────────────────────────────
# Stage 1: Сборка React-клиента
# ─────────────────────────────────────────────────────────
FROM node:20-alpine AS client-builder

WORKDIR /build/client

# Сначала только package.json — кэш слоя переиспользуется пока не изменятся зависимости
COPY client/package*.json ./
RUN npm ci

# Копируем исходники и собираем
COPY client/ ./
RUN npm run build


# ─────────────────────────────────────────────────────────
# Stage 2: Продакшен-образ Node.js
# ─────────────────────────────────────────────────────────
FROM node:20-alpine

WORKDIR /app

# Только production-зависимости сервера
COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev

# Исходники сервера
COPY server/src ./server/src

# Собранный React из Stage 1
# server/src/index.js ищет dist по пути ../../client/dist от __dirname
COPY --from=client-builder /build/client/dist ./client/dist

WORKDIR /app/server

# node:20-alpine уже содержит непривилегированного пользователя "node" —
# без этого процесс внутри контейнера работал бы от root.
USER node

EXPOSE 3000

CMD ["node", "src/index.js"]
