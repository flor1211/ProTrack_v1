# ProTrack — Master Knowledge Base

**Purpose:** self-contained technical handoff for future ChatGPT/developer sessions. This describes the checked-in source inspected on 2026-11-11. “Implemented” means a code path exists; it does not prove production operation, tested behavior, legal correctness, or deployed schema. Secrets are intentionally excluded.

## System summary

ProTrack is a multi-tenant institutional procurement and supplier workflow web application. Its major lifecycle is annual planning → department procurement plans and budgets → APP → purchase request → procurement/BAC review and method selection → RFQ and supplier quotations or a method-specific route → award → purchase order → supplier response/documents. It also provides tenant/user administration, supplier accreditation, notifications, audit history, role dashboards, analytics, legal acceptance tracking, and Gemini-backed item categorization/chat.

Seven roles are defined: `SUPER_ADMIN`, `TENANT_ADMIN`, `PROCUREMENT_HEAD`, `PROCUREMENT_STAFF`, `BAC_MEMBER`, `DEPARTMENT_HEAD`, `SUPPLIER`. React exposes separate portal route trees for each. Backend DRF role permissions are used on many endpoints; object ownership and tenant scoping must still be verified per view.

## Stack and system shape

- Frontend: JavaScript, React 19, React Router 7, Vite 8, Axios, Bootstrap/React Bootstrap, icon libraries, SweetAlert2/Toastr, Chart.js.
- Backend: Python 3.12, Django 6, Django REST Framework, SimpleJWT, PostgreSQL via psycopg2, Django CORS/filter/schema packages.
- External integrations: Supabase JS for storage/client operations; Firebase web messaging + backend Firebase Admin; Gemini APIs; SMTP/Brevo/Resend email code/config; Google login support.
- Document/data tools: pandas/NumPy/SciPy/scikit-learn/mlxtend, openpyxl, python-docx, ReportLab, Pillow.
- Deployment: Docker Compose; Node-built static frontend served by nginx (port 8080) and `/api/` proxied to Django/Gunicorn (port 8000); backend DB is external/not in Compose. Backend image runs as non-root; no automatic migration startup command is visible.

Flow: React role routes → domain service → shared Axios adds bearer token + optional `X-Tenant` → nginx `/api/` proxy → Django root/app URLconf → permission/view/serializer/services → ORM/PostgreSQL. Supabase/Firebase/email/Gemini are separate external integrations.

## Modules and principal data

- **Users/tenants/departments:** custom UUID `User` extending AbstractUser, roles, tenant/department FKs, invitation/reset/activation fields; UUID Tenant and Department; tenant branding and middleware.
- **Planning:** FiscalYear; DepartmentBudget; PPMP; PPMPItem; PPMPItemQuarter; APP. Constraints include unique tenant/year, tenant/department/year/fund budget, unique APP per tenant/year; PPMP line total is quantity × unit cost.
- **Catalog/compliance:** Product, ProductRequest, ProductCategorization; ProcurementCategory, ItemCategory, StandardizedItem/Keyword, BudgetObject, ProcurementRule, ItemCategorization, budget classification and AI chat/knowledge records. Human review/approval exists alongside Gemini/local validation.
- **Procurement:** PurchaseRequest and items; ProcurementActivity; UnsolicitedCompetingOffer. Supports normal PR status flow and multiple non-RFQ methods in views/services.
- **Sourcing:** RFQ (one-to-one PR), RFQSupplier, Quotation (unique per RFQ/supplier), QuotationItem (unique per quotation/PR item), QuotationEvaluation.
- **PO:** PurchaseOrder from RFQ or ProcurementActivity; PurchaseOrderDocument. PO routes support issue/accept/reject and docs/PDF/DOCX.
- **Suppliers:** SupplierProfile tied one-to-one to user, SupplierDocumentRequirement, SupplierDocument; completion and expiration properties; expiry management command needs external scheduling.
- **Cross-cutting:** Notification, DeviceToken, AuditLog, LegalAcceptance. Analytics/reports are primarily computed; report API route integration needs verification.

Relationships: Tenant owns departments, many users/data. Department has budgets, PPMPs, PRs. APP groups PPMPs and PRs. PPMP has items and quarterly allocations. PR has items and can proceed through RFQ or ProcurementActivity. RFQ has invited suppliers, quotations, and one evaluation. Supplier participates in RFQs/quotes/awards/POs. PO links to RFQ or activity and owns documents. Audit/notification/legal records reference users and sometimes tenant.

## Frontend areas

Active routes: `/department` (PPMP/products/PR), `/head` (planning, PR, RFQ, awards, POs, suppliers, analytics), `/staff` (planning/PR/RFQ/suppliers/deliveries/analytics), `/bac` (PR/RFQ/evaluation/compliance), `/tenant` (users/departments/fiscal years/budgets/settings), `/supplier` (profile/docs/RFQ/quotes/PO), `/super` (tenant/user admin). Shared routes include auth, legal, audit, notifications, reports, analytics, unauthorized. RoleGuard is a client navigation control only. State mostly uses local React hooks and contexts for auth, tenant branding, alerts, notifications; no Redux store is declared.

## API namespaces

Root URLs in `backend/config/urls.py`: `/api/auth/`, `/api/superadmin/`, `/api/departments/`, `/api/tenant/`, `/api/dashboard/`, `/api/planning/`, duplicate planning alias `/api/planning/ppmps/`, `/api/procurement/`, `/api/rfq/`, `/api/purchase-orders/`, `/api/suppliers/`, `/api/auditlogs/`, `/api/compliance/`, `/api/notifications/`, `/api/analytics/`, `/api/legal/`, plus a second tenant URL include at `/api/`; Django admin at `/admin/`.

Route families: auth/login/token/refresh/profile/invitation/activation/password reset; superadmin tenant/user provisioning; department CRUD; tenant branding/users/departments; role dashboards; planning fiscal years/budgets/PPMP/items/APP; procurement products/product requests/PRs/method activities/exports; RFQs/invitations/quotations/evaluations/recommendations/awards; POs generation/status/docs/exports; supplier onboarding/requirements/documents; notifications/device tokens; audit list/summary/filters; compliance categories/rules/AI analysis/chat; market-basket analytics; legal status/acceptance. Exact methods, payload schemas and response structures vary by handler—read app `urls.py`, view, serializer, permissions. A URL path declaration does not specify the HTTP method.

## Important behavior and integration notes

- Access JWT lasts 15 min; refresh JWT 7 days; refresh rotation/blacklisting disabled. Frontend stores access/refresh/user in localStorage and retries one 401.
- `X-Tenant` comes from local cached user. Middleware resolution is not by itself authorization; verify every queryset and linked object's tenant.
- FiscalYear `clean()` checks dates and one active year only when model validation runs. Budget `remaining_budget` is allocated less summed PPMP planned totals. Supplier profile completion is count of populated fields; document completion counts distinct required-document requirements with an upload. Expiration “soon” logic uses 30 days and `date.today()`, while `is_expired` uses Django local date.
- RFQ is one-to-one with PR; quotation per supplier/RFQ is unique; award fields link supplier/quotation. PO can be produced from RFQ or method activity. Budget commitment logic is in `purchaseorders/budget_service.py`.
- Gemini assists classification/chat; it is not the authoritative procurement decision. Firebase push delivery is distinct from in-app notifications.

## Known concerns to carry forward

1. `frontend/src/utils/permisions.js` defines `isProcurementHead` twice in the same module and may fail parsing if imported; file name is misspelled and helper overlaps `roles.js`. `roles.js` includes `isProcurementtaff` typo. Verify import graph/build.
2. PPMP model choices list only `DRAFT`, while views/UI/migrations use a broader lifecycle; reconcile serializer/model/state validation.
3. Reports app/screens are present but no `reports` URL include is visible in root URLs; report API behavior uncertain.
4. Compliance URL routes for dashboard/recommend/report/history/PR assessment are commented out.
5. Tenant route include is duplicated at `/api/tenant/` and `/api/`; planning URLconf is included twice.
6. Role permissions often check only role. Audit object-level tenant boundaries and cross-tenant linked FKs.
7. LocalStorage JWT risks XSS exposure; Vite `VITE_*` variables are public build output.
8. Repo contains `.env`, Firebase service-account JSON, SQLite DB, SQL dumps and seed/API text artifacts. Values/data intentionally not documented; determine tracking/history and rotate any exposed credential.
9. Delivery pages exist, but no dedicated delivery model appears in the primary model inventory. Validate persistence in views/other systems.
10. Schedule for supplier expiration command, production migrations, external DB, storage policies, mail/Gemini/Firebase setup are unknown.
11. `TenantMiddleware` prints each incoming `X-Tenant` value to stdout; tenant identifiers may therefore enter aggregated logs.

## Development rules of thumb

Before a change, trace frontend page → service → URL → view → permission → serializer/query filters → service/model and related notifications/audit. Search all status values and transitions before editing workflow states. Preserve tenant checks on reads and writes, Decimal money arithmetic, actor/timestamp metadata, and transaction/idempotency semantics for budget and PO operations. Read migrations before schema edits; don't edit existing migration history casually. Keep AI recommendations human-reviewed. Don't trust front-end guards or client tenant headers. Check Supabase storage policies and never put server secrets in Vite variables.

## Source/documentation limits

Repository was inspected read-only for this task; application code was not changed and no tests/build were run. Environment/secret values were not included. Production behavior, actual PostgreSQL state, migrations applied, current third-party settings, legal validity, endpoint-by-endpoint payload schema, report completeness, and delivery storage are unknown and require verification. The specialized docs in this folder provide the longer module, schema, route, workflow, and security notes.
