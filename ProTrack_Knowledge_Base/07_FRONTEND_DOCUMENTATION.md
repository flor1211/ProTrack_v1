# 07 — Frontend Documentation

## Bootstrap and routing

`src/main.jsx` mounts React and providers; `App.jsx` wraps BrowserRouter, notification and alert providers. Public legal document/acceptance routes are registered, `/supplier/*` uses SupplierRoutes, `/super/*` uses SuperAdminRoutes, and remaining paths use InstitutionalRoutes. Institutional routes cover login/reset/activation and tenant/head/staff/BAC/department subtrees. Role routes use `RoleGuard`, which reads cached user data and redirects unauthenticated or wrong-role visitors.

## Screens by portal

- **Department (`/department`)**: dashboard, PPMP list/detail, product list, PR list/create/detail, audit, notifications, profile.
- **Procurement head (`/head`)**: dashboard; fiscal years/budgets; PPMP and APP oversight; PR review/approval; RFQ list/create/detail; award recommendations/awarded RFQs; POs; suppliers; analytics; audit/notifications/profile.
- **Procurement staff (`/staff`)**: dashboard; PPMP/APP; PR list/review; RFQ create/list/detail; supplier management; analytics; delivery pages; notifications/audit/profile.
- **BAC (`/bac`)**: dashboard, PR list/detail, RFQ list/detail, quotation evaluation list/detail, compliance assessment, notifications/audit/profile.
- **Tenant admin (`/tenant`)**: dashboard, users, departments/details, fiscal years, budgets, settings, notifications/audit/profile.
- **Supplier (`/supplier`)**: login/activation/reset, dashboard/profile/notifications, requirements and docs, RFQ list/detail/quotation submission, quotations, POs, settings.
- **Super admin (`/super`)**: login, dashboard, tenants/detail, users, audit, profile/settings.
- **Shared screens**: legal acceptance/public docs, notifications, audit list, report pages, analytics, unauthorized.

`src/routes/` is the active route map. Page existence does not guarantee route reachability or full backend support. Several files named `x...`, `xxx...`, `test...`, or `backup` appear unused/legacy.

## Components and interaction patterns

Role-specific headers, sidebars, page headers, modal components, and form stepper components organize the UI. Domain components include RFQ tabs, quotation evaluation, planning/PPMP review, procurement PR steps, document review/upload, supplier controls, compliance cards/tables, report filters/export buttons, analytics charts, and notification dropdown. Forms generally keep state locally and call domain service functions; presentation and API behaviors are often co-located in page files.

## State and API connections

- `contexts/AuthContext.jsx`: small in-memory user context initialized from localStorage. `services/authService.js` and `utils/auth.js` also handle user/token persistence; inspect before consolidating.
- `contexts/TenantContext.jsx`: tenant branding/config fetched through API.
- `contexts/NotificationContext.jsx`: notification event subscriptions and Firebase foreground messages/navigation.
- `contexts/AlertContext.jsx` / `useAlert.js`: Toastr alerts.
- `services/api.js`: Axios base URL from `VITE_API_URL`; request attaches bearer token and tenant header; response retries one 401 via refresh endpoint.
- Domain services (`planningService`, `procurementService`, `rfqService`, `purchaseOrderService`, `supplier*Service`, `tenantSerivce`, `superadminService`, `authService`, `complianceService`, `analyticsService`, `dashboardService`, `notificationService`, `auditLogService`, `legalService`, `uploadService`) keep most HTTP calls out of pages.
- `config/supabase.js` initializes Supabase; Firebase config is in `firebase.js`; Vite dynamically replaces service-worker placeholders.

No centralized Redux store or typed API schema is declared. Client-side role checks, menus, and forms are usability measures; backend checks remain necessary.

## Development commands

In `frontend`, `npm run dev`, `npm run build`, `npm run lint`, `npm run preview`. Vite config includes a custom Firebase service worker generator that reads env values and writes `dist/firebase-messaging-sw.js` during build.
