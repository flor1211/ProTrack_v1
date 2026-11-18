# 08 — System Workflows

These sequences summarize code-backed paths. Exact transitions and validations are implemented across views/services; status names can vary by entity. They are not assertions of deployed process policy.

## 1. Identity, tenant, and role entry

1. User signs in through the institutional, supplier, or super-admin frontend.
2. Frontend calls `/api/auth/...`; backend resolves/validates user credentials or external Google login and returns user/token data.
3. Frontend stores tokens and user information in localStorage; role redirect chooses a portal.
4. Axios attaches the access JWT and, if present, `X-Tenant` derived from cached user's tenant subdomain.
5. Django JWT auth identifies the user; tenant middleware establishes request tenant context; each endpoint's permission and queryset logic governs access.

Invitation and activation flows add an invitation token/expiry and activation state. Password-reset endpoints include forgot, resend/verify code, and reset operations. Token refresh is attempted once after a 401.

## 2. Planning and budgeting

1. Tenant admin creates fiscal year and department budgets with fund source and allocation.
2. Department head prepares PPMP under a department/budget/fiscal year and adds item quantities, unit, and estimated cost, optionally quarterly allocations.
3. Item total is quantity × estimated unit cost; PPMP total is used as planned budget in budget calculations.
4. PPMP is submitted for procurement review; procurement staff may inspect/analyze/categorize items, assign standard items, approve/reject item review paths, and review PPMP.
5. Procurement compiles eligible PPMPs into a tenant/fiscal-year APP; APP can be submitted, approved/rejected, or resubmitted.
6. Department PR creation references an APP and creates purchase request items.

Budget model exposes remaining budget as allocated minus total PPMP planned budget. Separate committed/PO committed/utilized fields exist; `purchaseorders/budget_service.py` contains PO commitment updates. Confirm lifecycle arithmetic and rollback behavior before changing budget calculations.

## 3. Product request and categorization

1. Department requests a product with name/specification/reason.
2. Procurement invokes analyze/categorization endpoints; compliance services combine Gemini and local rule/standardization logic.
3. Suggested category, standardized item, confidence, reasoning, and validation are persisted.
4. Human review/approval may create a catalog Product linked to category/standardized item; product status is pending/approved/rejected.

Treat model output as advisory; human approval endpoints and status fields exist.

## 4. PR, method, and BAC path

1. Department submits PR associated with APP, department, tenant, and creator; total and submission status are stored.
2. Procurement staff reviews it; procurement head approval and rejection endpoints exist.
3. Procurement method candidates/recommendation/approval can create or update ProcurementActivity according to rules and request amount/conditions.
4. For methods requiring BAC involvement, BAC activity can be started and method-specific details/offers recorded. Dedicated endpoints exist for negotiated procurement, repeat order, and unsolicited offer competing/matching/award workflows.
5. PR may enter an RFQ sourcing route or a direct/method-specific PO generation route.

The exact state machine is spread across `procurement/views.py`, `workflow_service.py`, `method_service.py`, permissions, and migrations. Check allowed transitions in code before adding statuses.

## 5. RFQ to award

1. Procurement previews/creates RFQ from an eligible PR; RFQ has a closing date and starts in a status such as draft.
2. RFQ is published; verified suppliers are listed/invited; RFQSupplier tracks invitation/view/response/decline timestamps.
3. Supplier sees own RFQs and may decline or submit one quotation for the RFQ with line items/prices and a file URL.
4. Procurement/BAC closes RFQ and compares quotations; evaluation and recommendation are recorded.
5. Recommendation is approved by procurement head; RFQ/quotation awarded fields and statuses are updated.
6. PO is generated for awarded RFQ and can be issued.

RFQ and quotation statuses have model choices; follow view implementations for role and closing-date conditions.

## 6. PO and supplier delivery-side UI

1. Procurement generates a PO from RFQ or supported ProcurementActivity method.
2. Procurement issues PO; supplier accepts or rejects with remarks through supplier endpoints.
3. Supplier and procurement can upload/list PO documents; PO PDFs/DOCX are downloadable.
4. Frontend has delivery and delivery-confirmation screens/modals, but the checked-in PurchaseOrder models do not show a standalone delivery entity. Delivery persistence/state must be verified in view logic or another integration before assuming a complete delivery workflow.

## 7. Supplier onboarding and document review

1. Tenant staff configures active document requirements and invites supplier.
2. Supplier invitation is activated; SupplierProfile is created/maintained.
3. Supplier uploads a document with requirement, optional number/expiration, file URL; status defaults pending.
4. Procurement/admin staff approves or rejects; review actor/time/remarks are stored.
5. A management command can expire documents; actual schedule is external. Profile/document completion properties calculate percentage from required active requirements and uploaded requirement IDs.

## 8. Notifications/audit/legal

Business handlers create notification records for selected lifecycle events; users list/read notifications, while device token registration enables Firebase push. Audit helpers write module/action/record/description rows and authorized views expose list, filters, and summary. Legal UI obtains status and posts acceptance/acknowledgment; uniqueness and action/type DB constraints prevent duplicate versions and mismatched action types.
