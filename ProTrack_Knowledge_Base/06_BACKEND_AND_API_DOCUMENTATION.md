# 06 — Backend and API Documentation

## Backend patterns

Django project is `backend/config`; root API prefixes are in `config/urls.py`. Apps generally use function-based DRF views with `@api_view` and `@permission_classes`, serializers, permission modules, and domain service helpers. No general application service/repository abstraction is used consistently. JWT is the configured default authentication class. Endpoint-specific decorators may override permissions, including `AllowAny`. Validation is split across serializers, explicit request checks, model constraints, and business logic. Error bodies/status codes are endpoint-specific; there is no single response envelope visible.

## API prefix catalog

The table lists registered namespaces and route patterns. HTTP method, exact JSON schema, and response vary by handler; Django `path()` registrations alone do not declare methods. Inspect each named view in its app before relying on a contract. UUID path values are identifiers. Unless stated, protected calls use `Authorization: Bearer <access>` and may need `X-Tenant`.

| Prefix | Registered route families and purpose |
|---|---|
| `/api/auth/` | `login/`, `supplier/login/`, `super/login/`, `google-login/`, `token/refresh/`; `me/`, `me/update/`, `change-password/`; activate/invite/users/dashboard/activate/deactivate; forgot/resend/verify/reset password; SMTP test. Login returns tokens/user data; exact payload varies by path. |
| `/api/superadmin/` | dashboard; tenant create/list/detail/update/status; users list/update/status; tenant departments. |
| `/api/departments/` | list, create, `/<department_id>/` detail/update/delete behavior. |
| `/api/tenant/` | test tenant, branding/public branding/update, profile update, users, departments. A duplicate tenant URL include exists at `/api/`. |
| `/api/dashboard/` | role-specific `department/`, `staff/`, `head/`, `bac/`, `tenant/` aggregates. |
| `/api/planning/` and `/api/planning/ppmps/` | fiscal-year CRUD/active/activate; budgets create/list/mine/detail/update/approve/close; PPMP list/create/detail/item add/update/delete/review/analyze/approve/reject/standardization; APP list/create/detail/current-approved/attach/submit/approve/reject/resubmit. Both prefixes include the same URLconf, creating duplicate route aliases. |
| `/api/procurement/` | product requests/list/analyze/categorization/approval/product creation; product list/pending/approve/reject/edit; PR lists/details/create-submit/review/approve/reject/resubmit; procurement method candidates/recommend/approve/workflow; BAC activity start/list; method-specific negotiated/repeat/unsolicited offers; PR PDF/DOCX. |
| `/api/rfq/` | RFQ list/detail/preview/create/available PRs/publish/close; verified/direct-acquisition supplier lists, invite/supplier list; supplier RFQs/details/decline/submit quotation; supplier quotation list/detail; evaluation list/detail/comparison/recommendation; head recommendations/approve; awarded RFQs; quotation details. |
| `/api/purchase-orders/` | generate from RFQ or direct-acquisition/STI/sales/negotiated/repeat/unsolicited activity; list/detail/issue/accept/reject; supplier's own list/detail; documents list/upload; PDF/DOCX. |
| `/api/suppliers/` | dashboard; requirement list/manage/create/update/deactivate; invite/invitation detail; supplier list/detail/documents; profile create/me/update/logo; upload/update/list/detail document; approve/reject/pending document. |
| `/api/notifications/` | list current user's notifications, register device token, read one/read all/unread count. |
| `/api/auditlogs/` | list, summary, filters. |
| `/api/compliance/` | knowledge base, procurement/item categories, standardized items, budget objects, procurement rules CRUD-like list/create/update; PPMP item analyze/analyze-all/result; test Gemini; AI chat/history/clear. Several prospective dashboard/report/recommendation routes are commented out. |
| `/api/analytics/` | `market-basket/` analysis. |
| `/api/legal/` | `status/`, `accept/`. |
| `/admin/` | Django admin site (access depends on Django staff/superuser configuration). |

## Authentication/authorization details

Backend custom permission classes include tenant admin, department head, procurement staff/head, BAC member, supplier, audit viewer, super admin, and feature-specific combined roles. Several classes check role strings only. Confirm each handler’s queryset filters and object ownership checks before treating a route as tenant-safe. `IsAuthenticated` alone does not guarantee role or tenant access. Frontend services do not prove API access rules.

## Important workflow services

- `procurement/workflow_service.py`, `method_service.py`, and `services.py`: procurement activity state/method decisions and shared operations.
- `purchaseorders/budget_service.py`: budget reservation/commitment updates related to POs.
- `suppliers/services.py` and `management/commands/expire_supplier_documents.py`: supplier lifecycle/document expiration.
- `compliance/analysis_service.py`, `gemini_service.py`, `context_service.py`, `validation_service.py`, `standardized_item_service.py`, `bac_service.py`, `procurement_chat_service.py`: AI classification, context, validation, standardization, BAC and chat behavior.
- `analytics/services/market_basket_service.py`: market-basket computation.
- `users/brevo_service.py`, `resend_service.py`: email integrations.
- `notifications/firebase.py`: Firebase push delivery.

## Operational observations

`backend/api.txt` is a text artifact, not the URL configuration; use `config/urls.py` and app URL files as the route source of truth. Root includes tenants twice (specific `/api/tenant/`, and general `/api/`), and planning URLconf twice. Route order can matter for overlapping patterns. A checked-in API text dump may be stale. Detailed endpoint request/response schemas are deliberately not guessed in this high-level catalog; view/serializer code is authoritative.
