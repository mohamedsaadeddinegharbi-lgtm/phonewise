# syntax=docker/dockerfile:1
# Dockerfile multi-stage de PhoneWise.
# La version de Node est un paramètre : le pipeline construit l'image en parallèle avec Node 22 et Node 24.
ARG NODE_VERSION=22

# ---------- Base des étapes de build ----------
# npm réessaie les téléchargements en cas de coupure réseau (ECONNRESET).
FROM node:${NODE_VERSION}-alpine AS base
ENV npm_config_fetch_retries=5 \
    npm_config_fetch_retry_mintimeout=10000 \
    npm_config_fetch_retry_maxtimeout=60000

# ---------- Étape 1 : build du front React ----------
FROM base AS client-build
WORKDIR /app/client
# On copie d'abord package*.json : tant que les dépendances ne changent pas,
# Docker réutilise la couche "npm ci" en cache (build beaucoup plus rapide).
# Le cache npm (/root/.npm) est partagé entre les builds : si les dépendances changent,
# seuls les paquets manquants sont téléchargés.
COPY client/package*.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
COPY client/ ./
RUN npm run build

# ---------- Étape 2 : dépendances de production du serveur ----------
FROM base AS server-deps
WORKDIR /app/server
COPY server/package*.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --omit=dev --no-audit --no-fund

# ---------- Étape 3 (optionnelle) : tests automatisés de l'API ----------
# Utilisée par le pipeline avec : docker build --target test .
FROM base AS test
WORKDIR /app/server
COPY server/package*.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
COPY server/ ./
RUN npm test

# ---------- Étape 4 : image finale, légère ----------
FROM node:${NODE_VERSION}-alpine AS runtime
ENV NODE_ENV=production \
    PORT=5000 \
    CLIENT_DIST=/app/public
WORKDIR /app/server
COPY --from=server-deps /app/server/node_modules ./node_modules
COPY server/package.json ./
COPY server/server.js server/app.js ./
COPY server/config ./config
COPY server/controllers ./controllers
COPY server/middleware ./middleware
COPY server/models ./models
COPY server/routes ./routes
COPY server/services ./services
COPY server/utils ./utils
COPY --from=client-build /app/client/dist /app/public
# Ne pas exécuter l'application en root
USER node
EXPOSE 5000
LABEL demo="G03B"
HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=5 \
  CMD wget -qO- http://127.0.0.1:5000/api/health || exit 1
CMD ["node", "server.js"]
