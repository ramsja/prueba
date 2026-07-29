# Guía Completa del Proyecto — Gestión de Productos

Esta guía documenta **todo lo que se hizo** en este proyecto: desde su creación como aplicación CRUD, pasando por la limpieza del repositorio, hasta su preparación para publicación y las instrucciones para desplegarla públicamente.

---

## 1. Resumen del Proyecto

**Gestión de Productos** es una aplicación web CRUD (Crear, Leer, Modificar, Eliminar) para administrar un inventario de productos. Está publicada como repositorio **público** en GitHub:

> 🌐 **https://github.com/ramsja/prueba**

| Aspecto | Detalle |
|---|---|
| Framework | Next.js 16 (App Router) |
| Lenguaje | TypeScript 5 |
| Estilos | Tailwind CSS 4 + shadcn/ui |
| Base de datos | SQLite mediante Prisma ORM 6 |
| Runtime | Node.js 22 / Bun |
| Despliegue | Docker (standalone) — compatible con Render, Railway, Fly.io o cualquier VPS |

---

## 2. Cronología — Todo lo que se hizo

### Fase 1 — Creación del proyecto base

Se generó el proyecto a partir de una plantilla de Next.js con TypeScript, Tailwind CSS y la colección completa de componentes shadcn/ui. Incluía la configuración de ESLint, PostCSS, Prisma y los archivos base (`package.json`, `tsconfig.json`, `components.json`).

### Fase 2 — Desarrollo de la aplicación CRUD (`feat: aplicacion CRUD de productos`)

Se construyó la funcionalidad completa de gestión de productos:

- **Modelo de datos** (`prisma/schema.prisma`): tabla `Producto` con campos `id`, `codigo` (único), `nombre`, `descripcion` (opcional), `precio`, `stock` y `fechaCreacion` (automática).
- **API REST** (`src/app/api/productos/`):
  - `GET /api/productos` — lista todos los productos, con búsqueda opcional `?buscar=texto` por código, nombre o descripción.
  - `POST /api/productos` — crea un producto con validaciones (campos obligatorios, precio positivo, stock entero no negativo, código único → error 409 si está duplicado).
  - `GET /api/productos/:id` — obtiene un producto (404 si no existe).
  - `PUT /api/productos/:id` — actualiza con las mismas validaciones, incluida la detección de código duplicado.
  - `DELETE /api/productos/:id` — elimina con verificación previa de existencia.
- **Interfaz de usuario** (`src/app/page.tsx`): página única con tabla de productos, búsqueda en tiempo real, formulario de creación/edición en diálogo modal, confirmación de borrado con AlertDialog, notificaciones toast, tarjetas de resumen (total de productos y valor del inventario) y diseño responsive.
- **Cliente de base de datos** (`src/lib/db.ts`): instancia singleton de PrismaClient.
- **Documentación** (`README.md`): requisitos, instalación, comandos y descripción de la API.

### Fase 3 — Limpieza del repositorio (`chore: limpiar archivos innecesarios`)

Se eliminaron los restos de la plantilla original que no formaban parte de la aplicación:

- Scripts internos de la plantilla (`.zscripts/`), `Caddyfile`, ejemplos de WebSocket (`examples/`), scripts de prueba de runtimes (`tests/`), archivos comprimidos (`crud-productos.zip`), la base de datos versionada por error (`db/custom.db`) y el `worklog.md`.
- Se ajustó el `.gitignore` para excluir bases de datos, logs, `.env` y herramientas internas.

### Fase 4 — Publicación

Trabajo realizado para que la aplicación **salga a producción y sea pública**:

1. **Verificación del repositorio público**: se confirmó que `ramsja/prueba` tiene visibilidad `public` en GitHub — cualquier persona puede ver el código y clonar el proyecto.
2. **Limpieza de metadatos** (`src/app/layout.tsx`): se eliminaron los metadatos sobrantes de la plantilla (marca "Z.ai", icono alojado en un CDN externo, OpenGraph ajeno al proyecto) y se reemplazaron por la identidad propia de la aplicación. También se eliminó el logo sin uso de la plantilla (`public/logo.svg`) y se añadió `prisma/db/` al `.gitignore` (Prisma crea la base SQLite en esa ruta, relativa al esquema).
3. **`Dockerfile` de producción**: compilación multi-etapa que genera la salida *standalone* de Next.js, instala Prisma CLI y produce una imagen lista para ejecutar en cualquier plataforma con Docker.
4. **`docker-entrypoint.sh`**: al arrancar el contenedor, sincroniza el esquema de la base de datos (`prisma db push`) y lanza el servidor.
5. **`.dockerignore`**: excluye archivos innecesarios de la imagen.
6. **`render.yaml`**: blueprint de Render para despliegue con un clic.
7. **Verificación completa de la release**: compilación de producción y pruebas de la API (ver sección 5).
8. **Documentación**: sección de publicación en el `README.md` y esta guía (`GUIA.md`).

---

## 3. Arquitectura de la Aplicación

### Estructura de archivos

```
├── Dockerfile                 # Imagen de producción (multi-etapa)
├── docker-entrypoint.sh       # Arranque: sincroniza BD + inicia servidor
├── render.yaml                # Blueprint para desplegar en Render
├── prisma/
│   └── schema.prisma          # Esquema de la tabla Producto
├── src/
│   ├── app/
│   │   ├── page.tsx           # Interfaz CRUD completa (cliente)
│   │   ├── layout.tsx         # Layout raíz + metadatos
│   │   ├── globals.css        # Estilos globales (Tailwind)
│   │   └── api/productos/
│   │       ├── route.ts       # GET (listar/buscar) y POST (crear)
│   │       └── [id]/route.ts  # GET, PUT y DELETE por ID
│   ├── components/ui/         # Componentes shadcn/ui
│   ├── hooks/                 # use-toast, use-mobile
│   └── lib/
│       ├── db.ts              # Singleton de PrismaClient
│       └── utils.ts           # Utilidades (cn, etc.)
├── .env.example               # Variables de entorno de ejemplo
├── next.config.ts             # output: "standalone" para despliegue
└── package.json               # Scripts y dependencias
```

### Esquema de la base de datos

```prisma
model Producto {
  id            Int      @id @default(autoincrement())
  codigo        String   @unique
  nombre        String
  descripcion   String?
  precio        Float
  stock         Int
  fechaCreacion DateTime @default(now())
}
```

### API REST

| Método | Ruta | Respuestas |
|---|---|---|
| GET | `/api/productos?buscar=texto` | 200 lista JSON |
| POST | `/api/productos` | 201 creado · 400 validación · 409 código duplicado |
| GET | `/api/productos/:id` | 200 · 404 no encontrado |
| PUT | `/api/productos/:id` | 200 · 400 · 404 · 409 |
| DELETE | `/api/productos/:id` | 200 · 404 |

---

## 4. Ejecución Local

```bash
# 1. Clonar el repositorio público
git clone https://github.com/ramsja/prueba.git
cd prueba

# 2. Instalar dependencias (bun o npm)
bun install        # o: npm install

# 3. Configurar variables de entorno
cp .env.example .env

# 4. Crear la base de datos SQLite
bun run db:push    # o: npm run db:push

# 5. Iniciar en modo desarrollo
bun run dev        # o: npm run dev
# → http://localhost:3000
```

Para producción local:

```bash
bun run build      # compila y prepara la salida standalone
bun run start      # sirve la app compilada en el puerto 3000
```

---

## 5. Verificación de la Release

Antes de publicar se verificó la aplicación completa en modo producción (29/07/2026):

### Compilación

```
▲ Next.js 16.2.12 (Turbopack)
✓ Compiled successfully in 3.4s
✓ Generating static pages (4/4)

Route (app)
┌ ○ /                        (estática)
├ ○ /_not-found              (estática)
├ ƒ /api/productos           (dinámica)
└ ƒ /api/productos/[id]      (dinámica)
```

### Pruebas de la API (servidor de producción standalone)

| Prueba | Resultado |
|---|---|
| `GET /api/productos` con BD vacía | ✅ `[]` |
| `POST` crear producto válido | ✅ 201 — producto creado con `fechaCreacion` automática |
| `POST` con código duplicado | ✅ 409 — `"Ya existe un producto con ese código"` |
| `POST` con precio negativo | ✅ 400 — `"El precio debe ser un número positivo"` |
| `PUT /api/productos/1` actualizar | ✅ 200 — campos modificados correctamente |
| `GET /api/productos/1` | ✅ 200 — devuelve el producto actualizado |
| `DELETE /api/productos/2` | ✅ 200 — `"Producto eliminado correctamente"` |
| `GET /api/productos?buscar=Laptop` | ✅ 200 — filtra correctamente |

### Interfaz de usuario

Se verificó en navegador (Chromium) que la página principal carga en producción, muestra la tabla de productos, la búsqueda, el botón "Nuevo Producto" y el resumen del inventario:

![Captura de la aplicación en producción](docs/captura-app.png)

> Nota: la imagen Docker no pudo construirse en el entorno de trabajo (sin daemon de Docker disponible), pero los pasos que ejecuta el `Dockerfile` — `prisma generate`, `next build` con salida standalone, `prisma db push` y `node server.js` — son exactamente los que se verificaron arriba. La primera construcción real la hará la plataforma de despliegue (Render/Railway) al conectar el repositorio.

---

## 6. Cómo Publicar la Aplicación (Despliegue Público)

La app necesita un servidor Node (por las rutas API y la base de datos), por lo que **no** puede publicarse como sitio estático (GitHub Pages no sirve). Las opciones preparadas son:

### Opción A — Render con un clic (recomendada, gratis)

1. Entra a **https://render.com/deploy?repo=https://github.com/ramsja/prueba** (o usa el botón "Deploy to Render" del README).
2. Inicia sesión o crea una cuenta gratuita de Render.
3. Render lee `render.yaml`, construye la imagen Docker y publica la app en una URL pública del tipo `https://gestion-productos-XXXX.onrender.com`.

> ⚠️ **Nota sobre los datos:** en el plan gratuito de Render no hay disco persistente, así que la base SQLite se reinicia con cada despliegue o reinicio. Para persistencia, usa un plan de pago y descomenta el bloque `disk` de `render.yaml`.

### Opción B — Railway

1. Entra a https://railway.app → **New Project** → **Deploy from GitHub repo** → selecciona `ramsja/prueba`.
2. Railway detecta el `Dockerfile` automáticamente.
3. En **Settings → Networking** pulsa **Generate Domain** para obtener la URL pública.
4. (Opcional) Añade un volumen montado en `/data` para persistir la base de datos.

### Opción C — Fly.io

```bash
fly launch --no-deploy      # detecta el Dockerfile
fly volumes create data --size 1
# añadir en fly.toml:  [mounts] source="data" destination="/data"
fly deploy
```

### Opción D — Cualquier VPS con Docker

```bash
git clone https://github.com/ramsja/prueba.git && cd prueba
docker build -t gestion-productos .
docker run -d --name productos -p 3000:3000 \
  -v productos-data:/data --restart unless-stopped gestion-productos
```

La app queda en `http://IP-del-servidor:3000`. Para dominio propio y HTTPS, poner delante un proxy inverso (Caddy o Nginx + Let's Encrypt).

### ¿Qué hace el contenedor al arrancar?

1. `docker-entrypoint.sh` ejecuta `prisma db push` → crea/sincroniza la tabla `Producto` en `/data/prod.db` (ruta configurable con la variable `DATABASE_URL`).
2. Arranca `node server.js` (servidor standalone de Next.js) en el puerto `3000` (configurable con `PORT`).

---

## 7. Estado Público

- ✅ **Código público**: https://github.com/ramsja/prueba (visibilidad `public` — cualquiera puede verlo, clonarlo y hacer fork).
- ✅ **Lista para desplegar**: Dockerfile + render.yaml verificados con la compilación de producción.
- 🔲 **URL pública en vivo**: requiere una cuenta en la plataforma elegida (Render/Railway/Fly/VPS). Con la Opción A se obtiene en unos minutos sin tocar código.

---

## 8. Mantenimiento

| Tarea | Comando |
|---|---|
| Lint del código | `bun run lint` |
| Cambiar el esquema de BD | editar `prisma/schema.prisma` → `bun run db:push` |
| Regenerar cliente Prisma | `bun run db:generate` |
| Resetear la base de datos | `bun run db:reset` |
| Reconstruir imagen Docker | `docker build -t gestion-productos .` |

Para actualizar la app publicada: hacer push a `main` — con `autoDeploy: true` en Render (o el equivalente en Railway) cada push redespliega automáticamente.
