# ============================================================
# Etapa 1: Build de la aplicación React + Vite
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

ARG VITE_BACKEND_URL
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL

# Copiar manifiestos primero para aprovechar la caché de dependencias
COPY package*.json ./
RUN npm ci

# Copiar código fuente y compilar para producción
COPY . .
RUN npm run build

# ============================================================
# Etapa 2: Servidor estático Nginx Alpine
# ============================================================
FROM nginx:1.27-alpine AS production

# Configuración SPA para React Router (fallback a index.html)
RUN printf 'server {\n\
  listen 80;\n\
  server_name _;\n\
  root /usr/share/nginx/html;\n\
  index index.html;\n\
  location / {\n\
  try_files $uri $uri/ /index.html;\n\
  }\n\
  }\n' > /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
