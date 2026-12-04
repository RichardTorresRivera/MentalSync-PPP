FROM node:20-alpine

WORKDIR /app

# Instalar dependencias solo de producción
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Copiar código fuente del backend y script de BD
COPY index.js ./
COPY server ./server
COPY database ./database

ENV NODE_ENV=production
ENV PORT=4000

EXPOSE 4000

HEALTHCHECK --interval=10s --timeout=3s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:4000/api/health || exit 1

CMD ["node", "index.js"]
