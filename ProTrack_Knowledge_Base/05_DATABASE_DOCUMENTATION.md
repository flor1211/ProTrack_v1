# 05 — Database Documentation

## Technology and source of truth

Django ORM models and migrations define the intended relational schema. `config/settings.py` configures PostgreSQL via `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT`. A SQLite `backend/db.sqlite3` and SQL dumps are checked in, but are not the configured default; their freshness and provenance are unknown. Do not infer production schema/data from them without verification.

Most domain entities use UUID primary keys. Django's auth framework and standard tables are also present. Relationships below are described from model foreign keys; `on_delete` behavior is noted where important.

## Domain entities

### Identity and tenancy

- **Tenant**: UUID, organization name, unique subdomain, address, logo URL, primary/secondary colors, active flag, created timestamp.
- **User** (`AbstractUser` extension): UUID, role choice, nullable tenant FK (cascade), nullable department FK (set null), verification, invitation and reset-token/code/expiry/attempt fields, activation timestamp, created timestamp. Django fields include username/password/email and account flags.
- **Department**: UUID, tenant FK (cascade), name/code/description/active/created; code is nullable and not unique in model.
- **Attachment**: tenant FK, file metadata/URL/module, integer uploader ID (not an FK), timestamp.

### Planning

- **FiscalYear**: tenant, year, start/end dates, active/closed, creator; unique `(tenant, year)`; model `clean()` rejects non-increasing dates and multiple active years per tenant (only when validation is invoked).
- **DepartmentBudget**: tenant, fiscal year (PROTECT), department, fund source, allocated/committed/PO-committed/utilized money, status, creator/timestamps; unique `(tenant, department, fiscal_year, source_of_funds)`.
- **PPMP**: tenant, department, optional protected DepartmentBudget, creator, fiscal year integer, unique optional PPMP number, type, source of funds, status, planned total and submit/review/approval/rejection metadata, project description/remarks.
- **PPMPItem**: PPMP, optional protected Product, requested product name/specification/reason, quantity/unit/estimated unit cost/status; computed estimated total = quantity × unit cost.
- **PPMPItemQuarter**: item, Q1–Q4 and quantity; unique `(ppmp_item, quarter)`.
- **APP**: tenant, fiscal-year integer, status, many-to-many PPMPs, total, generated/submitted/approved/rejected metadata/remarks; unique `(tenant, fiscal_year)`.

### Procurement and compliance

- **Product**: tenant, optional source PPMP item, name, procurement category, item category, standardized item, unit, approval status and actors/rejection reason; conditional unique `(tenant,name)` except rejected records.
- **ProductRequest**: tenant, requester, requested name/unit/specification/reason/status, processor/rejection metadata.
- **ProductCategorization**: product request and category/item/standardized-item suggestions, confidence, AI reasoning, status and analyst/timestamp.
- **ProcurementCategory**: name/description/active; name declared globally unique.
- **ItemCategory**: tenant + procurement category + name/description/active; unique tenant/category/name.
- **StandardizedItem**: tenant + item category + name/active; unique tenant/name. **StandardizedItemKeyword**: standardized item + keyword, unique pair.
- **BudgetObject**: tenant, code/name/description/active; unique tenant/code.
- **ProcurementRule**: tenant, procurement category, method, rule type, minimum/maximum amounts, legal reference, applicability text, description, flags (posting/BAC/security), priority, active. No model-level range constraint is visible.
- **ItemCategorization**: optional PPMP item, suggested categories/budget object, proposed standard item, AI confidence/reasoning, analyzed item fields, validation JSON, compliance/standardization/rejection status and analyst/time.
- **BudgetClassification** (declared in compliance models): tied to PR, compliance and risk choices; inspect full model before changing its constraints/fields.
- **AIConversation/AIMessage**, **ProcurementKnowledgeBase**, plus other compliance models: persistent AI context/chat and configuration; consult compliance models and migrations for exact field details.
- **PurchaseRequest**: tenant, department, APP, creator, globally unique PR number, purpose/status/total and review/approval/rejection details. **PurchaseRequestItem**: PR item data and standardized product relationship; inspect model for exact fields.
- **ProcurementActivity**: PR-linked non-RFQ/method workflow, method and method-specific details/status/timestamps/actors as the model evolves. **UnsolicitedCompetingOffer**: activity, supplier, amount/basis/document and recorder; unique supplier per activity.

### Supplier, sourcing, and fulfillment

- **SupplierProfile**: tenant, one-to-one user, company/contact/email/phone/business/address/status/logo/time.
- **SupplierDocumentRequirement**: tenant, name/description, document-number label, expiration requirement, required/active/time.
- **SupplierDocument**: supplier + requirement, number/expiration/file URL/remarks/status/upload/review metadata.
- **RFQ**: tenant, one-to-one PR, globally unique RFQ number, title/description/closing/status/publication, creator, awarded supplier/quotation/amount/time.
- **RFQSupplier**: RFQ + supplier, invitation status/timestamps; unique pair.
- **Quotation**: RFQ + supplier, unique nullable quotation number, total, remarks/file/status/submitted/evaluated metadata; unique RFQ/supplier.
- **QuotationItem**: quotation + PR item, name/unit/specification/quantity/unit price; unique quotation/PR item; computed line total.
- **QuotationEvaluation**: tenant, one-to-one RFQ, optional recommended quotation, summary/remarks/recommender/approver/status/timestamps.
- **PurchaseOrder**: tenant, optional one-to-one RFQ (set null), optional one-to-one ProcurementActivity (PROTECT), supplier, PO number unique, amount/status/delivery/payment/address, issue/accept/reject fields and creator.
- **PurchaseOrderDocument**: PO, type, reference, URL/remarks/uploader/time.

### Cross-cutting

- **Notification**: recipient user, title/message/type/reference UUID/read flag/time.
- **DeviceToken**: user, unique token/platform/active/timestamps.
- **AuditLog**: tenant/user, module/action/record ID/description/time.
- **LegalAcceptance**: user and optional tenant, document type/version/action/time; partial unique constraints separate global and tenant acceptances; check constraint requires terms→accepted and privacy→acknowledged.
- **Analytics/Reports**: analytics and reports models files contain no substantive model declarations in the inspected source; analysis is primarily computed from domain data.

## ERD narrative

Tenant is the top-level boundary. Tenant has departments, users, planning years/budgets, supplier profiles/documents, procurement products/rules, RFQs, POs, audit records, and legal acceptances. Department has budgets and PPMPs and PRs. FiscalYear has budgets; DepartmentBudget has PPMPs. PPMP has many items; an item can reference a product; items can have quarterly allocations and categorization records. APP associates many PPMPs and owns PRs. PR has items and may have an RFQ or ProcurementActivity. RFQ has invited suppliers and quotations; each quotation has line items tied back to PR items, and RFQ has one evaluation. PO is generated from either RFQ or procurement activity and owns documents. SupplierProfile belongs to a tenant/user and participates in invitations, quotations, awards, POs, and documents. Notifications/audit/legal records reference user and tenant as appropriate.

## Constraints and caveats

Important uniqueness rules are listed above. Many relationships use cascade deletion; `PROTECT` on budgets/products/PO activity prevents certain deletions. Foreign keys do not automatically guarantee tenant IDs match across linked objects. `clean()` rules only run if callers invoke model validation; they are not database constraints. Integer fields such as `Attachment.uploaded_by` are not referential FKs. Historical migrations are extensive; inspect/apply them through Django migration tooling, not hand edits to live schema. Avoid treating SQL dumps as current schema.
