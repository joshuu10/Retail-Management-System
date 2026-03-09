# Architecture Overview

## System Topology
- `backend`: Laravel 12 API-first service with Sanctum auth, tenant context middleware, RBAC, queues, and audit logging.
- `frontend`: Next.js 15 TypeScript web app with premium dashboard UX, command palette, analytics cards/charts, POS flow, and tenant switching.
- `mobile`: Expo Router TypeScript Android-ready app with secure token storage, workspace switching, dashboard summaries, inventory lookup, and alerts.
- `packages/shared-types`: Shared business contracts for cross-app typing.

## Tenancy Model
- Shared PostgreSQL database with strict workspace scoping.
- Every operational row carries `workspace_id` (direct or guaranteed relation).
- API reads `X-Workspace-Id` and validates membership in `workspace_memberships`.
- Role assignment is per membership (`membership_roles`).
- Sensitive actions are audit logged with workspace + branch context.

## Security Controls
- Sanctum token auth.
- Middleware-based tenant guard and permission guard.
- FormRequest validation and scoped resource access checks.
- Sensitive domain mutations logged in `audit_logs`.

## Pharmacy Specialization
- `workspaces.business_type = pharmacy` enables medicine-focused behavior.
- `products.is_medicine` + `products.prescription_required`.
- `inventory_batches.expires_at` supports batch/expiry workflows.
- Notification model supports near-expiry and medicine safety alerts.

