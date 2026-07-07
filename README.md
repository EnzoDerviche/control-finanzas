# Control de Finanzas Personales

Aplicación web moderna para gestión de finanzas personales construida con Next.js 15, TypeScript, Prisma 7 y PostgreSQL.

## Stack Tecnológico

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Shadcn/ui (base-nova)
- **Gráficos**: Recharts 3
- **Backend**: API Routes de Next.js
- **Base de datos**: PostgreSQL
- **ORM**: Prisma 7 con `@prisma/adapter-pg`
- **Autenticación**: Supabase Auth (email/contraseña, cookies seguras)
- **Fechas**: date-fns
- **Deploy**: Vercel

## Funcionalidades

- **Dashboard** con balance total, ingresos, gastos y movimientos + 4 gráficos
- **Transacciones**: CRUD completo con búsqueda, filtros, ordenamiento y paginación
- **Categorías**: CRUD completo con colores e íconos personalizables
- **Reportes**: Análisis detallado, top gastos, promedios mensuales
- **Autenticación**: Login con Supabase Auth

## Requisitos previos

- Node.js 20+
- PostgreSQL 14+ (local o en la nube)
- npm

## Variables de entorno

Copia el archivo `.env.example` como `.env` y configura:

```env
DATABASE_URL="postgresql://usuario:password@host:5432/control_finanzas?schema=public"
NEXT_PUBLIC_SUPABASE_URL="https://tu-proyecto.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="tu-anon-key"
```

### Configurar Supabase Auth

1. Creá un proyecto en [supabase.com](https://supabase.com)
2. En **Authentication → Providers**, dejá activado **Email**
3. En **Authentication → Users**, creá tu usuario (email + contraseña)
4. En **Project Settings → API**, copiá la **Project URL** y la **publishable key** al `.env`

### Migrar datos locales a Supabase

1. En **Project Settings → Database → Connection string**, copiá la URI (modo **Session pooler** o **Direct**)
2. Agregala al `.env` como `SUPABASE_DATABASE_URL` (dejá `DATABASE_URL` apuntando a tu Postgres local)
3. Ejecutá:

```bash
npm run db:migrate-to-supabase
```

El script crea el schema en Supabase y copia categorías, transacciones, tarjetas, gastos y sueldos con los mismos IDs.

4. Cuando quieras que la app use Supabase como base de datos, reemplazá `DATABASE_URL` por la conexión **directa** (`db.[proyecto].supabase.co:5432`, usuario `postgres`). El pooler (puerto 6543) puede fallar en desarrollo local.

## Ejecutar localmente

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar variables de entorno

```bash
cp .env.example .env
# Editar .env con tus datos de PostgreSQL
```

### 3. Crear base de datos

En PostgreSQL, crea la base de datos:

```sql
CREATE DATABASE control_finanzas;
```

### 4. Ejecutar migraciones

```bash
npm run db:migrate
```

> Si es la primera vez, ingresa el nombre de la migración cuando se pida (ej: `init`)

### 5. Poblar con datos de ejemplo

```bash
npm run db:seed
```

### 6. Iniciar el servidor de desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) e ingresá con el usuario que creaste en Supabase.

## Acceso

Las credenciales se gestionan en el panel de **Supabase → Authentication → Users**. No hay usuarios hardcodeados en el código.

## Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm start` | Iniciar en producción |
| `npm run db:migrate` | Ejecutar migraciones |
| `npm run db:generate` | Regenerar cliente Prisma |
| `npm run db:seed` | Poblar base de datos con ejemplos |
| `npm run db:studio` | Abrir Prisma Studio |
| `npm run db:push` | Push del schema sin migración |

## Deploy en Vercel

### 1. Preparar base de datos en producción

Recomendamos [Neon](https://neon.tech) o [Supabase](https://supabase.com) para PostgreSQL serverless en Vercel.

### 2. Conectar repositorio

```bash
# Subir a GitHub primero
git init
git add .
git commit -m "feat: initial commit"
git remote add origin https://github.com/tu-usuario/control-finanzas.git
git push -u origin main
```

Luego conecta el repositorio en [vercel.com](https://vercel.com).

### 3. Variables de entorno en Vercel

En la configuración del proyecto en Vercel, agrega:

```
DATABASE_URL = postgresql://...  (URL de tu PostgreSQL en producción)
NEXT_PUBLIC_SUPABASE_URL = https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY = tu-anon-key
```

### 4. Ejecutar migraciones en producción

```bash
# Desde tu máquina local con la DATABASE_URL de producción
DATABASE_URL="postgresql://..." npx prisma migrate deploy
DATABASE_URL="postgresql://..." npm run db:seed
```

### 5. Desplegar

Vercel detecta automáticamente Next.js y ejecuta el build. No se requiere configuración adicional.

## Estructura del proyecto

```
src/
├── app/
│   ├── (dashboard)/        # Rutas protegidas con layout
│   │   ├── layout.tsx      # Layout con sidebar y header
│   │   ├── dashboard/      # Página principal
│   │   ├── transactions/   # Gestión de movimientos
│   │   ├── categories/     # Gestión de categorías
│   │   └── reports/        # Reportes y análisis
│   ├── api/                # API Routes
│   │   ├── auth/           # Login/logout
│   │   ├── categories/     # CRUD categorías
│   │   ├── transactions/   # CRUD transacciones
│   │   ├── dashboard/      # Datos del dashboard
│   │   └── reports/        # Datos de reportes
│   ├── login/              # Página de login
│   └── globals.css
├── components/
│   ├── ui/                 # Componentes Shadcn/ui
│   ├── layout/             # Sidebar y Header
│   └── charts/             # Gráficos con Recharts
├── features/
│   ├── categories/         # Formularios y diálogos de categorías
│   ├── transactions/       # Formularios, filtros y diálogos
│   ├── dashboard/          # Tarjetas de estadísticas
│   └── reports/            # Componentes de reportes
├── lib/
│   ├── supabase/           # Clientes Supabase (browser, server, proxy)
│   ├── prisma.ts           # Cliente Prisma
│   ├── utils.ts            # Utilidades (formateo)
│   ├── validations.ts      # Schemas Zod
│   └── iconOptions.ts      # Catálogo de íconos
├── services/               # Acceso a datos (Prisma)
├── types/                  # Tipos TypeScript
└── proxy.ts                # Protección de rutas + sesión Supabase
prisma/
├── schema.prisma            # Schema de base de datos
├── seed.ts                  # Datos iniciales
└── migrations/              # Migraciones generadas
```

## Notas de arquitectura

- **Server Components** para páginas estáticas, **Client Components** para interactividad
- **API Routes** para toda la lógica del backend
- **Prisma 7** con `@prisma/adapter-pg` (driver adapters requeridos en Prisma 7)
- La configuración de la conexión a la base de datos está en `prisma.config.ts`
- **Cookies HttpOnly** gestionadas por Supabase Auth (`@supabase/ssr`)
- El **proxy** protege todas las rutas excepto `/login` y `/api/auth`
