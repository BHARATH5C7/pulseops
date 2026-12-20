# Single-container build: React client + Express API on one URL.
# Used by Render (see render.yaml) and works anywhere Docker runs.

# ---- 1. build the React app (API calls go to the same origin: /api) ----
FROM node:20-alpine AS client-build
WORKDIR /client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
ENV VITE_API_URL=/api
RUN npm run build

# ---- 2. API image that also serves the built client ----
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/ ./
COPY --from=client-build /client/dist ./public
EXPOSE 10000
CMD ["node", "server.js"]
