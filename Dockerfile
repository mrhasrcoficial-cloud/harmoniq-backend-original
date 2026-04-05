# -------------------------------------------------------------
# ETAPA 1 — BUILDER
# -------------------------------------------------------------
FROM node:20-alpine AS builder

WORKDIR /app

COPY . .

RUN npm ci

RUN npx tsc -p tsconfig.json

# -------------------------------------------------------------
# ETAPA 2 — RUNNER
# -------------------------------------------------------------
FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /app/dist ./dist
COPY package*.json ./

RUN npm ci --omit=dev

CMD ["node", "dist/server.js"]