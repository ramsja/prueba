# Etapa 1: dependencias y compilación
FROM node:22-slim AS builder

RUN apt-get update -y \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json bun.lock ./
RUN npm install -g bun && bun install --frozen-lockfile

COPY . .

# DATABASE_URL de compilación (solo para generar el cliente, no se usa en runtime)
ENV DATABASE_URL="file:/tmp/build.db"
RUN npx prisma generate
RUN bun run build

# Etapa 2: imagen de producción (solo lo necesario para ejecutar)
FROM node:22-slim AS runner

RUN apt-get update -y \
    && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
# La base de datos SQLite vive en /data; montar un volumen ahí para persistirla
ENV DATABASE_URL="file:/data/prod.db"

# Prisma CLI para crear/sincronizar el esquema de la BD al arrancar
RUN npm install -g prisma@6

# Salida standalone de Next.js (incluye node_modules mínimos y server.js)
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/prisma ./prisma
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh && mkdir -p /data

VOLUME /data
EXPOSE 3000

ENTRYPOINT ["docker-entrypoint.sh"]
