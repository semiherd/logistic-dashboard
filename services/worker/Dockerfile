# --- Stage 1: Build ---
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm install --no-audir --progress=false
COPY . .
RUN npm run build

# --- Stage 2: Runtime ---
FROM node:18-alpine

WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install --omit=dev
COPY --from=builder /usr/src/app/dist ./dist


EXPOSE 4001
CMD ["node", "dist/index.js"]