# Gestión de Productos — Aplicación CRUD

Aplicación web para la gestión completa de productos (Crear, Leer, Modificar, Eliminar). Desarrollada con **Next.js 16**, **TypeScript**, **Tailwind CSS 4**, **shadcn/ui** y **Prisma ORM** (SQLite).

![Captura de la aplicación](docs/captura-app.png)

> 📖 Consulta **[GUIA.md](GUIA.md)** para la guía completa del proyecto: todo lo que se hizo, cómo se verificó y cómo publicarla.

## Requisitos Previos

| Herramienta | Versión mínima | Notas |
|---|---|---|
| [Node.js](https://nodejs.org/) | >= 18.17 | Se recomienda la versión LTS |
| [Bun](https://bun.sh/) | >= 1.0 | Usado como gestor de paquetes y runtime |
| Git | >= 2.30 | Para clonar el repositorio |

> **Nota:** No se necesita instalar un servidor de base de datos por separado. La aplicación utiliza **SQLite**, el cual se almacena en un archivo local (`db/dev.db`).

## Instalación

1. **Clonar el repositorio:**

```bash
git clone <url-del-repositorio>
cd <nombre-del-repositorio>
```

2. **Instalar dependencias:**

```bash
bun install
```

3. **Configurar variables de entorno:**

Copiar el archivo de ejemplo y ajustar si es necesario:

```bash
cp .env.example .env
```

El contenido por defecto de `.env` es:

```
DATABASE_URL="file:./db/dev.db"
```

4. **Crear la base de datos:**

Ejecutar las migraciones de Prisma para crear la tabla `Producto`:

```bash
bun run db:push
```

Este comando:
- Lee el esquema definido en `prisma/schema.prisma`
- Crea el archivo `db/dev.db` automáticamente (si no existe)
- Genera el cliente de Prisma (`node_modules/.prisma/client`)

> El esquema de la tabla `Producto` se encuentra en `prisma/schema.prisma` e incluye los campos: `id`, `codigo`, `nombre`, `descripcion`, `precio`, `stock`, `fechaCreacion`.

## Ejecución

### Modo desarrollo

```bash
bun run dev
```

La aplicación estará disponible en `http://localhost:3000`.

Este comando:
- Inicia el servidor de desarrollo de Next.js en el puerto 3000
- Habilita recarga en caliente (hot reload)
- Muestra los logs en tiempo real

### Comandos disponibles

| Comando | Descripción |
|---|---|
| `bun run dev` | Inicia el servidor de desarrollo |
| `bun run lint` | Ejecuta el linter (ESLint) |
| `bun run db:push` | Sincroniza el esquema Prisma con la base de datos |
| `bun run db:generate` | Genera el cliente de Prisma |
| `bun run db:reset` | Elimina y recrea la base de datos |

## Estructura del Proyecto

```
├── prisma/
│   ├── schema.prisma          # Esquema de la base de datos (tabla Producto)
├── db/
│   └── dev.db                 # Base de datos SQLite (se genera automáticamente)
├── src/
│   ├── app/
│   │   ├── page.tsx           # Página principal con la interfaz CRUD
│   │   ├── layout.tsx         # Layout raíz de la aplicación
│   │   ├── globals.css        # Estilos globales
│   │   └── api/
│   │       └── productos/
│   │           ├── route.ts       # GET (listar) y POST (crear)
│   │           └── [id]/
│   │               └── route.ts   # GET, PUT (actualizar), DELETE (eliminar)
│   ├── components/
│   │   └── ui/                # Componentes de shadcn/ui
│   ├── hooks/
│   │   └── use-toast.ts       # Hook para notificaciones
│   └── lib/
│       ├── db.ts              # Instancia del cliente Prisma
│       └── utils.ts           # Utilidades generales
├── .env.example               # Ejemplo de variables de entorno
├── package.json
└── tsconfig.json
```

## Tabla Producto — Esquema

| Campo | Tipo | Restricciones | Descripción |
|---|---|---|---|
| `id` | INTEGER | PK, AUTO INCREMENT | Identificador único del producto |
| `codigo` | TEXT | UNIQUE, NOT NULL | Código del producto (ej: PROD-001) |
| `nombre` | TEXT | NOT NULL | Nombre del producto |
| `descripcion` | TEXT | NULLABLE | Descripción opcional del producto |
| `precio` | REAL | NOT NULL | Precio del producto (numérico con decimales) |
| `stock` | INTEGER | NOT NULL | Cantidad disponible en inventario |
| `fechaCreacion` | DATETIME | DEFAULT NOW() | Fecha y hora de creación (automática) |

## Funcionalidades

- **Listar productos:** Tabla con todos los productos registrados, ordenados por ID descendente
- **Buscar productos:** Búsqueda en tiempo real por código, nombre o descripción
- **Crear producto:** Formulario en diálogo modal con validación de campos
- **Modificar producto:** Edición de cualquier campo de un producto existente
- **Eliminar producto:** Eliminación con diálogo de confirmación
- **Validaciones:** Código único, campos obligatorios, precio positivo, stock entero no negativo
- **Notificaciones:** Toasts informativos para cada acción realizada
- **Resumen:** Total de productos y valor total del inventario
- **Responsive:** Diseño adaptable a móviles y escritorio

## API Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/productos` | Listar todos los productos. Query param `?buscar=texto` para filtrar |
| POST | `/api/productos` | Crear un nuevo producto. Body JSON con los campos del producto |
| GET | `/api/productos/:id` | Obtener un producto por su ID |
| PUT | `/api/productos/:id` | Actualizar un producto existente |
| DELETE | `/api/productos/:id` | Eliminar un producto |

### Ejemplo de petición POST

```bash
curl -X POST http://localhost:3000/api/productos \
  -H "Content-Type: application/json" \
  -d '{
    "codigo": "PROD-001",
    "nombre": "Laptop Dell XPS 15",
    "descripcion": "Laptop de alto rendimiento con pantalla 4K",
    "precio": 1299.99,
    "stock": 25
  }'
```

## Compilación para Producción

```bash
bun run build    # genera la salida standalone en .next/standalone
bun run start    # inicia el servidor de producción en el puerto 3000
```

> También funciona con npm: `npm run build` y `npm run start`.

## Publicación (Despliegue Público)

El repositorio es público: **https://github.com/ramsja/prueba**

La aplicación incluye un `Dockerfile` de producción y un blueprint de Render (`render.yaml`), por lo que puede publicarse en cualquier plataforma que soporte Docker. Consulta la guía completa en **[GUIA.md](GUIA.md)**.

### Opción 1 — Render (un clic, gratis)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/ramsja/prueba)

1. Haz clic en el botón (necesitas una cuenta gratuita de Render)
2. Render detecta `render.yaml`, construye la imagen Docker y publica la app en una URL `https://<nombre>.onrender.com`

> En el plan gratuito la base de datos SQLite es efímera (se reinicia con cada despliegue). Ver notas en `render.yaml`.

### Opción 2 — Railway / Fly.io / cualquier host con Docker

```bash
docker build -t gestion-productos .
docker run -d -p 3000:3000 -v productos-data:/data gestion-productos
```

La app queda disponible en el puerto 3000; el volumen `productos-data` persiste la base de datos.

## Tecnologías

- **[Next.js 16](https://nextjs.org/)** — Framework de React con App Router
- **[TypeScript 5](https://www.typescriptlang.org/)** — Tipado estático
- **[Tailwind CSS 4](https://tailwindcss.com/)** — Framework de utilidades CSS
- **[shadcn/ui](https://ui.shadcn.com/)** — Librería de componentes de interfaz
- **[Prisma ORM](https://www.prisma.io/)** — ORM para la base de datos
- **[SQLite](https://www.sqlite.org/)** — Base de datos ligera embebida en archivo
- **[Lucide React](https://lucide.dev/)** — Iconos
