# SAAD — Sociedad Amigos de la Astronomía de Dolores

Sitio de una sola página (más una página por proyecto) con panel de administración para editar todo su contenido. Stack: Vite + React 19 + Tailwind 4 + shadcn/ui en la web, Express 4 + Sequelize en el servidor (SQLite en desarrollo, PostgreSQL en producción) y Socket.IO para que los cambios del panel aparezcan al instante en el sitio.

## Puesta en marcha

```bash
npm install
cp .env.example .env
npm run dev
```

El sitio queda en http://localhost:3000 (o el `PORT` del `.env`) y el panel en `/admin`. La primera vez se crea la base con el contenido inicial y el usuario `admin` / `admin`: cambiá la contraseña desde **Usuarios** (abrí tu usuario) antes de publicar.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo (API + web en el mismo puerto) |
| `npm run build` | Build de producción en `dist/` |
| `npm start` | Servidor de producción |
| `npm run lint` | Chequeo de tipos |
| `npm test` | Tests de la API |
| `npm run db:seed` | **Borra todo** y vuelve a cargar el contenido inicial |

## Contenido pendiente

La estructura y el contenido inicial salen del documento que envió la SAAD (14/12/2026), en `server/services/initialContent.ts`. Lo que el documento deja vacío aparece en el sitio con el aviso "Contenido pendiente" y se cuenta en el panel: próximos eventos, las etapas 1987–2001 y 2001–2011, los años 2013 a 2016, 2024 y 2025, el proyecto del Laboratorio del Liceo Taruselli, los datos de contacto y las redes sociales.

Los textos largos (historia y páginas de proyectos) admiten formato Markdown: `## Subtítulo`, `**negrita**`, `- lista`, `1. lista`, `[texto](https://…)`.
