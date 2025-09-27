# Roadmap Learning Paths (Guía de rutas de aprendizaje)

Aplicación web para crear, visualizar y seguir rutas de aprendizaje con pasos, dependencias y progreso en tiempo real. La app solo muestra estructura y enlaces externos (no aloja contenido educativo).

## Estructura

- `backend/`: API Node.js + Express. Integra Supabase (RLS) y expone endpoints de rutas y progreso.
- `web/`: Frontend Vite + React + Tailwind. Editor visual con React Flow y estado global con Zustand.
- `supabase/schema.sql`: DDL y políticas RLS para Supabase.

## Requisitos previos

- Node.js 18+
- Cuenta de Supabase (proyecto creado)

## Configuración de Supabase

1) Crea un proyecto en Supabase y copia SUPABASE_URL y API keys (anon publica).
2) En la consola SQL de Supabase, ejecuta el contenido de `supabase/schema.sql`.
3) En la sección Realtime, habilita Realtime en tablas `roadmaps` y `roadmap_progress`.

Importante:
- NO uses tu cadena de conexión de base de datos (postgresql://...) en el frontend. Esa credencial es estrictamente server-side (o para CLI/migraciones) y debe guardarse solo en variables de entorno del servidor.
- El frontend únicamente necesita `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.

## Backend

1) Copia `.env.example` a `.env` en `backend/` y rellena:

```
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
PORT=4000
CORS_ORIGIN=http://localhost:5173
```

2) Instala y ejecuta:

```
cd backend
npm install
npm run dev
```

El backend expone:
- `GET /api/roadmaps` (listar rutas del usuario)
- `POST /api/roadmaps` (crear ruta)
- `GET /api/roadmaps/:id` (ruta con progreso)
- `POST /api/progress` (actualizar progreso de un paso)

Todas requieren `Authorization: Bearer <access_token_supabase>`.

## Frontend

1) Copia `.env.example` a `.env` en `web/` y rellena:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_API_BASE=http://localhost:4000
```

2) Instala y ejecuta:

```
cd web
npm install
npm run dev
```

Abre http://localhost:5173. Inicia sesión (OAuth magic link/GitHub si lo habilitas en Supabase). Luego puedes:
- Crear una ruta demo (botón en la UI) y cargarla en el editor.
- Marcar pasos como completados para desbloquear dependientes en tiempo real.

## Notas de seguridad
- No uses `SERVICE_ROLE_KEY` en frontend ni backend de usuario final.
- RLS está activa: cada usuario solo accede a sus recursos.
- El backend delega autorización a Supabase usando el JWT del usuario.
- La URL de base de datos (postgresql://...) nunca debe enviarse al frontend ni incluirse en repositorios.

## Troubleshooting
- 401/403: revisa que el token de sesión esté presente y válido en el header.
- Realtime: valida que las tablas estén habilitadas y el canal filtre por tu `roadmap_id` y `user_id`.

---

MIT © 2025