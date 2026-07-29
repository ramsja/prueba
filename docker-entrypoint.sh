#!/bin/sh
set -e

# Crea/sincroniza la tabla Producto en la base de datos antes de arrancar
prisma db push --skip-generate --accept-data-loss --schema=/app/prisma/schema.prisma

exec node server.js
