FROM node:22-alpine AS builder

WORKDIR /app

# Copier package.json et package-lock.json
COPY package*.json ./

# Installer TOUTES les dépendances (y compris tailwindcss)
RUN npm install

# Copier le code source
COPY . .

# Build
RUN npm run build

# Image de production
FROM node:22-alpine AS runner

WORKDIR /app

# Copier les fichiers buildés
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/next.config.mjs ./next.config.mjs

# Installer les dépendances de production
RUN npm install --production

EXPOSE 3000

CMD ["npm", "start"]