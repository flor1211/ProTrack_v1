# 01 — System Overview

## What ProTrack is

ProTrack is a browser-based institutional procurement and supplier management system. The checked-in implementation combines annual procurement planning, departmental purchasing requests, procurement review and BAC participation, RFQ publication and quotation evaluation, purchase orders, supplier accreditation documents, notifications, tenant administration, audit history, reporting, and AI-assisted item classification/chat functionality.

The intended problem domain is coordinating procurement work across institutions (tenants), departments, procurement staff/heads, BAC members, and external suppliers. Source code shows workflows and data structures intended to address those needs; it does not prove the system is deployed, adopted, compliant with a particular procurement law, or complete in operational practice.

## Users and portals

The custom Django user role choices are `SUPER_ADMIN`, `TENANT_ADMIN`, `PROCUREMENT_HEAD`, `PROCUREMENT_STAFF`, `BAC_MEMBER`, `DEPARTMENT_HEAD`, and `SUPPLIER`. The frontend defines separate portals at `/super`, `/tenant`, `/head`, `/staff`, `/bac`, `/department`, and `/supplier`. Roles are assigned by the backend user model; finer permissions are enforced by DRF permission classes on many API views. The frontend role guard is a navigation/UI gate and is not a replacement for backend authorization.

## Main capabilities evident in source

- Tenant branding, departments, user administration, fiscal years, and budgets.
- Department PPMP preparation and submission; procurement review; APP assembly and approval.
- Product requests, AI-assisted categorization/standardization, product approval, and catalog maintenance.
- Purchase requests, procurement-method recommendation/approval, and BAC procurement activities.
- RFQ creation/publication, supplier invitation, supplier quotation submission, quotation comparison/recommendation, and head approval.
- Purchase-order generation and issue; supplier acceptance/rejection; document upload and generated PDF/DOCX artifacts.
- Supplier profiles, document requirements, uploads, reviews, expiration processing, and verification status.
- In-app notification records, Firebase device tokens/web messaging, audit logs, dashboards/reports, and market-basket/AI analysis.
- Legal-document status/acceptance tracking.

## Architecture at a glance

React 19 + React Router + Vite frontend → Axios service layer → Django 6 / Django REST Framework API → PostgreSQL through Django ORM. JWT access/refresh tokens are handled through SimpleJWT. Tenant subdomain/header context is conveyed using `X-Tenant`, and middleware sets request tenant context. Supabase client is configured for file storage operations; Firebase Admin and Firebase Web Messaging are used for notification capabilities. Email integration code includes SMTP, Brevo, and Resend dependencies/configuration. Gemini integration exists in compliance services. Docker Compose builds frontend/nginx and backend/Gunicorn containers.

## Status assessment

There is substantial implemented code across the workflow, not merely mock screens. A feature is “implemented” here when source includes a page/service/endpoint/model path; it is not a claim that it passes integration tests or works in the deployed environment. Some workflows appear partial or internally inconsistent: status choices can lag route logic, some optional routes/files look like abandoned experiments, and there are endpoint/tenant/security details requiring verification. See documents 06, 09, and 10.

## Unknowns requiring external verification

- The active production environment, actual database schema/data, migrations applied, object-storage buckets/policies, and scheduled jobs.
- Whether environment secrets are rotated/current and whether service-account files are required in deployment.
- Complete behavior of all endpoints under real users and cross-tenant cases.
- Business/legal correctness of procurement method rules and AI output.
- Whether reports, legacy SQL/text dumps, `api.txt`, and seed files represent live/current data.
