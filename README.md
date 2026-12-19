# SAAD — Sociedad Amigos de la Astronomía de Dolores

Sitio de una sola página (más una página por proyecto) con panel de administración para editar todo su contenido. Stack: Vite + React 19 + Tailwind 4 + shadcn/ui en la web, Express 4 + Sequelize en el servidor (SQLite en desarrollo, PostgreSQL en producción) y Socket.IO para que los cambios del panel aparezcan al instante en el sitio.

## Puesta en marcha

```bash
npm install
cp .env.example .env
npm run dev
```

El sitio queda en http://localhost:3000 (o el `PORT` del `.env`) y el panel en `/admin`. La primera vez se crea la base con el contenido inicial y el usuario `admin` / `admin` (solo en desarrollo; el servidor escucha únicamente en esta computadora, salvo `HOST=0.0.0.0`). En producción una base vacía crea `admin` con la contraseña de `ADMIN_PASSWORD`, que es obligatoria: sin ella no arranca.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (API + web en el mismo puerto) |
| `npm run build` | Build de producción en `dist/` |
| `npm start` | Servidor de producción |
| `npm run lint` | Chequeo de tipos |
| `npm test` | Tests de la API |
| `npm run db:seed` | **Borra todo** y vuelve a cargar el contenido inicial |

## Formato de los textos

Las fotos de la galería se suben desde el panel (Galería → Agregar): el navegador las reduce a 1600 px antes de enviarlas y se guardan en la base de datos.

Los textos largos (historia y páginas de proyectos) admiten formato Markdown: `## Subtítulo`, `**negrita**`, `- lista`, `1. lista`, `[texto](https://…)`.
