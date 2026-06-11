# ============================================================================
# ApexMoto Frontend — Multi-stage Docker Build (Node 20 + Next.js)
# ============================================================================

# --- Stage 1: Dependencies ---
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# --- Stage 2: Build ---
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# --- Stage 3: Runtime ---
FROM node:20-alpine
WORKDIR /app
RUN addgroup -S apexmoto && adduser -S apexmoto -G apexmoto
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
USER apexmoto
EXPOSE 3000
ENV PORT=3000
CMD ["node", "server.js"]
