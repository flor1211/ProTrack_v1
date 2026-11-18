# 04 — Modules and Features

Status terms: **Code-backed** means source has an implementation path; **partial/verify** means source has meaningful pieces but the complete operational path or consistency is unverified; **inactive/legacy** means files/routes are visibly commented, oddly named, or not connected to the main route tree.

| Module | Users and interactions | Backend/data | Dependencies and status |
|---|---|---|---|
| Identity and access | All roles log in; users activate accounts, reset passwords, edit profiles | `users.User`, invitation/reset fields; `users/views.py`, serializers, permissions; JWT | Code-backed. LocalStorage token storage and role UI guards; review in security doc. |
| Tenant administration | Tenant admin manages departments/users, settings, fiscal years and budgets | Tenant, Department, User, FiscalYear, DepartmentBudget; tenant/superadmin/planning endpoints | Code-backed; verify scope enforcement per query. |
| Department planning | Department head creates PPMPs and item/quarter plans; submits for review | PPMP, PPMPItem, PPMPItemQuarter, Product, DepartmentBudget | Code-backed, but model status choice only lists `DRAFT` despite view transitions; inconsistency. |
| APP planning | Procurement staff compiles PPMPs into APP, submits; head approves/rejects | APP and PPMP M2M; planning views | Code-backed, unique tenant/fiscal year means one APP per year; ensure intended revisions fit. |
| Product catalog | Departments request products; procurement categorizes/approves standardized products | ProductRequest, ProductCategorization, Product; compliance category/item models | AI plus manual review paths present. Verify external AI config and validation. |
| Purchase requests | Department submits PR linked to APP; procurement reviews; head approves; BAC reviews/recommends/returns | PurchaseRequest, PurchaseRequestItem, ProcurementActivity, APP, Department | Code-backed. Detailed status and activity rules are spread across large views and service files. |
| Procurement methods | Procurement staff/head selects method; method candidates/rules and method-specific activities; BAC starts/records cases | ProcurementRule, ProcurementActivity, UnsolicitedCompetingOffer; method/workflow services | Partial/verify: source supports multiple cases (negotiated, repeat order, unsolicited offer, direct acquisition/sales/STI), but legal correctness/config must be independently confirmed. |
| RFQ and quotation | Procurement creates/publishes RFQ, invites verified suppliers; suppliers view/decline/respond; BAC evaluates/recommends; head approves | RFQ, RFQSupplier, Quotation, QuotationItem, QuotationEvaluation | Code-backed and broad. One quotation per supplier/RFQ. Endpoint roles differ; check exact actions. |
| Purchase orders | Procurement generates/edits/issues; supplier accepts/rejects, uploads PO docs | PurchaseOrder, PurchaseOrderDocument; budget service; RFQ/activity links | Code-backed. Multiple generators indicate non-RFQ procurement methods too. Delivery model is not a dedicated table in shown PO models; verify actual delivery workflow. |
| Supplier accreditation | Tenant staff configures requirements/invites; supplier profile/doc upload; staff approves/rejects; expire command | SupplierProfile, SupplierDocumentRequirement, SupplierDocument | Code-backed. Expiration automation only occurs if management command is scheduled/run externally. |
| Notifications | Users view/read notifications; web/device tokens; frontend foreground/background push | Notification, DeviceToken; Firebase services | In-app code-backed; delivery/runtime setup unknown. |
| Audit | Authorized roles query logs, summaries, filters | AuditLog and helper `auditlogs/utils.py` | Code-backed; retention/immutability and event coverage unknown. |
| Compliance/AI | Staff analyzes PPMP/product items, validates rules, standardizes items; users can use AI chat | ItemCategorization, ProcurementRule, ProcurementKnowledgeBase and AI conversation/message models | Partial/verify. Gemini APIs and heuristics are integrated; AI must not be treated as authoritative decision-maker. Some compliance URL routes are commented out. |
| Dashboards/reports | Role-specific dashboards; charts/report pages; exports | dashboard views; analytics service; reports app; underlying procurement models | Dashboard and market-basket API exist. Report module API integration/export completeness requires further per-report verification. |
| Legal | Authenticated users check policy status and record terms acceptance/privacy acknowledgement | LegalAcceptance, constraints, legal endpoints/pages | Code-backed; policy content/versioning appears configured as fixed versions in settings; actual legal validity outside source. |
| Super admin | Global tenant provisioning, tenant status, users and audit screens | Tenant/User plus provisioning serializer/views | Code-backed; destructive status/management actions require careful authorization review. |

## User-role access, as exposed by frontend and backend

- **Super admin:** global tenant/user management, dashboard, profile/settings, logs. Backend superadmin permission class is used for management endpoints.
- **Tenant admin:** institution configuration, users, departments, fiscal years, department budgets, dashboard/settings/logs. Backend tenant-admin permission classes gate many operations.
- **Procurement head:** planning oversight, APP approval, PR approval, RFQs, award recommendations/approval, POs, suppliers, analytics, logs.
- **Procurement staff:** PPMP/APP review, PR processing, RFQ tasks (part varies by endpoint), suppliers, analytics, delivery-oriented screens, logs.
- **BAC member:** BAC PR review, RFQ/quotation evaluation, recommendations, compliance assessment, dashboard/logs.
- **Department head:** own department planning, product list/request use, PR creation/list/details, delivery confirmation screens, dashboard/logs.
- **Supplier:** own profile/documents, invitations/RFQs, quotations, purchase orders, notifications/settings.

These are portal capabilities rather than a complete permission matrix. Backend custom permission classes frequently check only role; object ownership and tenant filters are in individual views and need endpoint-level review. Frontend-only access must never be relied on for security.
