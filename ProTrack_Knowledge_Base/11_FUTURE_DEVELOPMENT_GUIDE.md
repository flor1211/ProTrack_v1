# 11 — Future Development Guide

## Start here before changing code

1. Read `config/urls.py` and the target app's `urls.py`; map its frontend service and page.
2. Trace the view through permission decorator, serializer, tenant queryset, linked model checks, service helper, and response.
3. Read current model and migration history before changing status values or relationships.
4. Trace state changes in all role portals: the same entity may be updated by staff, head, BAC, and supplier.
5. Review notification and audit event side effects when changing workflow transitions.
6. Verify database migration/deployment process and external integrations in a non-production environment.

## Patterns worth preserving

- Frontend API calls go through shared `services/api.js`, with per-domain wrappers. Keep endpoint paths consistent with root/app URL composition.
- Backend generally uses UUID entity identifiers and explicit role permissions.
- Tenant-owned data normally has a tenant FK. Apply tenant scoping to reads, writes, and all linked objects, even when role permission passes.
- Workflow actions are named endpoints (submit/approve/reject/issue/accept) rather than generic CRUD alone; preserve state validation, actor/timestamp metadata, and event side effects.
- Use Decimal fields/Decimal arithmetic for money; do not replace with binary floating-point calculations.
- Keep file content in managed storage and persist URLs/metadata, not raw file bytes in relational records.

## Change-sensitive areas

- **Statuses:** PPMP, PR, RFQ, quotation, evaluation, activity, PO, supplier document, and APP states are referenced by models, views, frontend conditions, notifications, analytics, and migrations. Search all references before altering choices.
- **Budget:** PPMP planned totals and PO commitment accounting can affect budget availability; inspect transaction boundaries, idempotency, cancellation/rejection reversals, and cross-fund mapping.
- **Tenant IDs:** model FKs can point to objects from another tenant unless views validate consistency. Do not accept tenant IDs or supplier/RFQ/PR IDs without scoped lookup.
- **Award/PO:** RFQ awards and ProcurementActivity-based POs use distinct generation paths; preserve one-to-one uniqueness and idempotency.
- **Auth:** tokens are persisted in multiple frontend helpers/contexts; update login/refresh/logout together.
- **Notifications:** backend notification records and Firebase push are separate; failure of push should not silently lose in-app event history.
- **Uploads:** frontend Supabase flow and backend URL fields must agree on ownership/privacy and file lifetime.
- **AI classification:** preserve human review and explicit evidence/reasoning; never silently convert generated recommendation to final compliance/award decisions.

## Coding and repository conventions

Python uses Django app modules with snake_case functions/classes, model migrations, per-app permissions, and serializers. Frontend uses ES modules, React function components, local hooks, JSX, role/domain directory groupings, and service wrappers. Existing formatting is inconsistent (mixed quote styles, long view files, naming typos); follow nearby style without propagating defects. There is no typed API schema or centralized state library.

## Before merging a feature

Confirm endpoint methods/request/response with actual view code, ensure serializer validation and permission coverage, constrain all data by tenant and owner, update/add migrations for schema changes, update each affected role UI/service, handle errors and loading states, preserve audit/notification semantics, and run the relevant existing checks in the project's supported environment. This report's author did not run those checks.

## Unknown operational prerequisites

Confirm PostgreSQL provisioning, migrations, static files, Supabase buckets/policies, Firebase credentials/project and browser VAPID config, email sender/provider, Gemini keys/models, expiry command schedule, environment variable injection, nginx host/proxy behavior, backups, and release/rollback procedures with the deployment owner.
