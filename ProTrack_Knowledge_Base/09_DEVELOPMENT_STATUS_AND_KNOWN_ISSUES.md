# 09 — Development Status and Known Issues

## Overall status

The project is a substantial working-codebase with UI, APIs, migrations, and core procurement data flows. Source inspection alone cannot establish that the app builds, endpoints pass tests, migrations are current, or integrations work in deployment. No build/tests were run for this documentation task.

## Implemented in source

Identity/JWT and account workflows; seven role portals; tenant and department administration; fiscal years/budgets/PPMP/APP; product catalog and AI categorization; PR review and method activities; RFQ/invitation/quotation/evaluation/award; PO creation and supplier response; supplier document onboarding/review; notifications; audit; dashboards; market basket; legal acceptance; Docker/nginx deployment.

## Partial, unfinished, or needs verification

- Reports app and multiple report screens exist, but reports URL namespace is not included in root URL config; actual report API availability is unclear. Export components/screens do not establish all exports work.
- Compliance URL file comments out classification history, dashboard, recommend-method, report, and PR assessment routes. Related screens/services may still call endpoints elsewhere.
- Frontend contains `x`/`xxx` and test/backup artifacts, possibly dead/unfinished routes/pages.
- PPMP model `STATUS_CHOICES` contains only `DRAFT`, while views/migrations/UI reference submitted/review/approved/rejected lifecycle values. Django CharField may store other strings, but model/admin/serializer validation can diverge.
- `SupplierDocument.is_expiring_soon` and `days_until_expiration` use `date.today()` while `is_expired` uses Django local date/timezone; timezone-edge inconsistency is possible.
- A number of modules have tests files, but tests were not executed or assessed for coverage.
- Database dumps, seed artifacts, and `api.txt` may be stale or contain sensitive/test data; provenance unknown.
- Delivery UI and management screens exist, but a dedicated delivery model/app is not apparent in current source map.
- Duplicate URL inclusion exposes tenant routes at both `/api/tenant/` and `/api/`; planning endpoints have aliases under `/api/planning/ppmps/`.
- There is no Compose database service or visible startup migration step; deployment relies on external provisioning/release process.

## Confirmed code observations/issues

1. **Frontend role guard redirects wrong-role supplier users to supplier login** rather than an unauthorized page, per `RoleGuard.jsx`; this may confuse users and is not server-side security.
2. **The super-admin route component is named `SupplierRoutes`** in `SuperAdminRoutes.jsx`. It functions as route code but is a misleading component name.
3. **Helper naming/duplication:** `roles.js` has `isProcurementtaff` typo; `permisions.js` is misspelled and overlaps role helper logic. `isProcurementHead` is defined twice in `permisions.js`, which is a JavaScript syntax-level duplicate declaration in module scope and may prevent that module from parsing if imported.
4. **Report API is not root-mounted:** `backend/reports/urls.py` does not appear in the checked-in file list; `reports` is installed but no reports include is in `config/urls.py`. Frontend report pages therefore need path-by-path verification.
5. **Compliance URL routes are visibly commented out** for multiple planned compliance endpoints.
6. **Database status and deployed schema are unverifiable from source**; checked-in SQLite and SQL data files are not the configured DB.
7. **TenantMiddleware prints the `X-Tenant` header to stdout** on every request, confirmed in source; this is noisy and may expose tenant identifiers in log aggregation.

## Suspected risks requiring reproduction

- Tenant boundaries may be inconsistent where views rely only on role permission classes or trust client `X-Tenant`; inspect object filters and linked tenant IDs for each route.
- Calling `date.today()` alongside timezone-aware date logic may shift expiration results near midnight in non-UTC locales.
- `TenantMiddleware` running before Django security/session/auth middleware is unusual; determine whether it only resolves headers/host or assumes `request.user` (which is not authenticated yet at that point).
- Long views and duplicated domain logic may create inconsistent state transitions; transaction/idempotency behavior should be reviewed, especially PO and budget updates.
- Frontend API refresh URL concatenates `VITE_API_URL` and `auth/token/refresh/`; correctness depends on whether the env value includes trailing slash.
- Browser localStorage holds bearer and refresh tokens, increasing impact of cross-site scripting.
- POs use cascade delete for supplier relationship, and RFQs are one-to-one with PR; deletion behavior may have business-data implications.
- AI and exports may be sensitive to provider availability, quotas, malformed data, and prompt injection in procurement descriptions/documents.

## Recommended verification order

Check the duplicate helper parse issue and route reachability; map each high-impact endpoint's HTTP methods, permission, tenant queryset, serializer, and state transition; verify migration status against a non-production DB; then exercise representative workflows and integrations in a controlled environment.
