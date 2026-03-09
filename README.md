# Retail and Pharmacy Management System

Enterprise-grade, multi-tenant business management platform for **Shop**, **Supermarket**, and **Pharmacy** operations across web and Android mobile.

## Monorepo Structure
- `backend` - Laravel API (`/api/v1`) with Sanctum, tenancy, RBAC, inventory, POS, reports, alerts, and audit logs
- `frontend` - Next.js TypeScript premium web app
- `mobile` - Expo Router TypeScript Android-ready mobile app
- `packages/shared-types` - shared contracts
- `docs` - architecture, design system, OpenAPI

## Assumptions
- Existing repository started with Laravel skeleton and empty frontend.
- Strongly organized multi-app structure is used (`backend`, `frontend`, `mobile`) instead of physically moving to `apps/*` to avoid breaking local paths.
- PostgreSQL is the primary target DB (SQLite still works for quick local tests).
- Sanctum token auth is used for web/mobile API access.
- Workspace context is provided by `X-Workspace-Id` (or active workspace fallback on user profile).
- Current implementation focuses on production-ready core workflows with extensible module boundaries.

## Implemented Enterprise Features
- Multi-tenant workspace model with strict workspace membership checks
- Workspace switching from API + web + mobile
- Per-workspace RBAC with roles/permissions and permission middleware
- Branch-aware inventory and stock movements
- Product catalog with medicine flags and prescription controls
- POS checkout with stock deduction and payment records
- Supplier and purchase receiving modules with automatic stock increase
- Personnel module (employees, shifts, attendance, performance metrics)
- Web create-entry forms for suppliers, purchases, employees, shifts, and attendance
- Dashboard KPIs + sales trend analytics
- Report exports (CSV and PDF) for sales trend
- Notification center and audit log tracking
- Demo seed data for `My Shop`, `My Supermarket`, `My Pharmacy`
- API feature tests for auth, tenant isolation, and sales flow
- Premium web shell: sidebar, topbar, workspace switcher, command palette, charts, responsive modules, dark mode
- Android-ready mobile app with secure token storage, workspace chips, dashboard, alerts, inventory lookup, reports summary, an Actions entry tab, and offline action queue sync

## Backend Setup
```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve
```

## Web Setup
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## Mobile Setup (Android)
```bash
cd mobile
cp .env.example .env
npm install
npm run start
npm run android
```

## Android Build Outputs
- APK preview build: `npm run build:apk`
- AAB production build: `npm run build:aab`

## Demo Credentials
- Email: `owner@retailms.test`
- Password: `Password123!`

## API Testing
```bash
cd backend
php artisan test
```

## Docker Quick Start
```bash
docker compose up --build
```

## Security Controls
- Sanctum token auth
- Workspace guard (`workspace.access`) to prevent cross-tenant data leaks
- Permission guard (`workspace.permission`) for privileged actions
- Form request validation
- Audit logging for sensitive actions

## Key API Prefix
- `/api/v1`

## Documentation
- [Architecture](docs/architecture.md)
- [Design System](docs/design-system.md)
- [OpenAPI](docs/openapi.yaml)

