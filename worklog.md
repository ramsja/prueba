---
Task ID: 1
Agent: Main
Task: Build complete CRUD application for Product management

Work Log:
- Updated Prisma schema with Producto model (id, codigo @unique, nombre, descripcion, precio, stock, fechaCreacion)
- Pushed schema to SQLite database with `bun run db:push`
- Created API route `src/app/api/productos/route.ts` (GET with search, POST with validation)
- Created API route `src/app/api/productos/[id]/route.ts` (GET, PUT, DELETE)
- Fixed `findUnique` to `findFirst` for codigo lookup due to Turbopack cache issue
- Built complete frontend page `src/app/page.tsx` with:
  - Product listing table with responsive columns
  - Search bar with debounced API calls
  - Create/Edit dialog with form validation
  - Delete confirmation alert dialog
  - Toast notifications for all actions
  - Currency formatting (GTQ) and date localization (es-GT)
  - Stock badges with color coding (default/secondary/destructive)
  - Inventory value summary
  - Sticky footer
- Updated layout with Spanish locale and proper metadata
- Verified all CRUD operations end-to-end with Agent Browser
- Created .env.example and comprehensive README.md

Stage Summary:
- Full CRUD application operational at /route
- 4 products tested (create, read, update, delete all working)
- Search functionality verified
- Responsive design verified (375px and 1280px viewports)
- Clean ESLint, no errors
