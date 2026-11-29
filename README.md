# ProTrack: A Procurement and Supplier Management System with AI-Assisted Item Standardization and Market Basket Analysis

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [User Roles](#user-roles)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Running Tests and Builds](#running-tests-and-builds)
- [Deployment](#deployment)
- [Project Scope and Limitations](#project-scope-and-limitations)
- [License and Acknowledgments](#license-and-acknowledgments)

## Project Overview

ProTrack is a web-based procurement and supplier management system for State Universities and Colleges (SUCs). It supports procurement work across institutional tenants and departments, from planning and purchase requests through quotation evaluation and supplier response to a purchase order.

Procurement teams often work with disconnected planning documents, repeated or inconsistent item descriptions, manual approvals, and limited visibility into supplier and purchasing patterns. ProTrack brings those workflows into a shared application with role-based access, tenant-aware records, standardized item and budget classification assistance, and procurement analytics. Its purpose is to help institutions organize procurement activity and make purchasing information easier to review.

## System Access

ProTrack provides separate access portals based on user roles.

| Portal | Authorized Users | Link |
|---|---|---|
| **Super Admin Portal** | Super Admin | [Access Super Admin Portal](https://pro-track.tech/super/login) |
| **Institutional Portal** | Tenant Admin, Procurement Head, Procurement Staff, BAC Member, Department Head | [Access Institutional Portal](https://bsu-lipa.pro-track.tech/login) |
| **Supplier Portal** | Supplier | [Access Supplier Portal](https://bsu-lipa.pro-track.tech/supplier/login) |

Users should access the portal corresponding to their assigned role and use their authorized account credentials to sign in.

## Key Features

The following features are represented in the current frontend and backend implementation:

- **Multi-tenant procurement management:** Institutional tenants, tenant branding, tenant-specific departments, and tenant-scoped procurement records.
- **Project Procurement Management Plan (PPMP):** Department plans and items, submission and review, and links from planning items to procurement requests. AI-assisted item categorization and classification support are available in the planning workflow.
- **Annual Procurement Plan (APP):** APP creation and review workflow, with approved plans used as context for procurement planning.
- **Purchase request management:** Department purchase requests, item details, review, status changes, and routing through procurement and BAC roles.
- **PR consolidation for RFQ:** Procurement staff can consolidate compatible items from multiple eligible purchase requests. The backend includes allocation validation and PostgreSQL concurrency protections.
- **Procurement method management:** Procurement activities and method-specific workflows are represented in procurement and RFQ handling.
- **BAC management:** BAC-facing purchase request review, recommendation and return workflows, and quotation evaluation screens.
- **RFQ and supplier invitation:** RFQ creation, publication, supplier selection/invitation, and supplier-facing RFQ views.
- **Quotation submission and evaluation:** Suppliers can submit quotations; procurement and BAC workflows support comparison, recommendation, and award decisions.
- **Purchase order management and supplier response:** Purchase orders can be generated and issued, and suppliers can accept or reject them.
- **Supplier profile and document management:** Supplier profiles, required documents, uploads, and review/status management.
- **AI-assisted item categorization and standardization:** The application provides AI-supported procurement item/category analysis; recommendations are associated with existing standardized-item and category records.
- **AI-assisted budget classification:** PPMP analysis includes AI recommendations for procurement classification and UACS code selection, subject to validation and review.
- **UACS Object Code and Sub-Object Code categorization:** UACS reference data and eligibility validation support manual selection and AI-assisted recommendations for applicable PPMP items.
- **Descriptive and prescriptive analytics:** Dashboards summarize procurement activity; planning analysis and AI recommendations provide decision support. Recommendations should be reviewed by authorized users.
- **Market Basket Analysis:** An authenticated analytics feature builds transactions from non-draft purchase requests and calculates frequent item sets and association rules using the Apriori algorithm. Results can be filtered by fiscal year and department.
- **Reports and dashboards:** Role-oriented dashboards and report pages summarize procurement, supplier, audit, and compliance information represented in the application.
- **User management and role-based access control:** User invitations, activation/status management, authentication, and role-specific permissions and page routing.
- **Audit logs:** Audit event records and filtered/summary views for reviewing system activity.

## User Roles

| Role | Responsibilities in the application |
| --- | --- |
| **Super Admin** | Manages institutional tenants, tenant status, and platform-level users. |
| **Tenant Admin** | Manages tenant users, departments, tenant profile/branding, and tenant settings such as categories, procurement rules, and budget reference data. |
| **Procurement Head** | Oversees procurement planning and operational workflows, reviews and approves plans/requests, manages procurement and RFQ activity, and handles award and purchase order actions. |
| **Procurement Staff** | Performs operational procurement work, including reviewing requests, preparing procurement/RFQ records, consolidating eligible PRs, and managing supplier and procurement records. |
| **BAC Member** | Reviews purchase requests and participates in BAC recommendation and quotation evaluation workflows. |
| **Department Head** | Manages department planning and purchase requests, including PPMP preparation and submission and related review tasks. |
| **Supplier** | Maintains a supplier profile and required documents, responds to invitations, submits quotations, and accepts or rejects purchase orders. |

Exact permissions depend on the endpoint and workflow; this table describes the role boundaries visible in the application and should not be treated as a complete authorization matrix.

## Technology Stack

Versions below are from the checked-in configuration files at the time this README was written.

| Area | Technology |
| --- | --- |
| Frontend | React **19.2.6**, Vite **8.0.12**, JavaScript (ES modules), React Router **7.16.0**, Bootstrap **5.3.8** |
| Backend | Python **3.12** container image; Django **6.0.5**, Django REST Framework **3.17.1**, Simple JWT **5.5.1** |
| Database | PostgreSQL via Django's PostgreSQL backend; `psycopg2-binary` **2.9.12**. Compose expects database connection settings from the backend environment and does not define a PostgreSQL service. |
| File storage | Supabase Storage client (`@supabase/supabase-js` **2.108.2**) is used by the frontend for uploads and public file URLs. Firebase Cloud Storage SDK is also included in backend dependencies; configure its service account for code paths that use Firebase services. |
| AI integration | Google Gemini through `google-generativeai` **0.8.6** for implemented categorization, procurement chat, and UACS recommendation integrations. |
| Data analytics | Python **3.12** ecosystem including pandas **3.0.3**, NumPy **2.4.4**, scikit-learn **1.9.0**, SciPy **1.18.0**, and mlxtend **0.25.0**. Market Basket Analysis uses mlxtend's transaction encoder and Apriori association-rule functions. |
| Email and notifications | SMTP settings, and Firebase Admin/Cloud Messaging code are present. Availability depends on configured provider credentials. |
| Containers and web serving | Docker Compose; backend image based on `python:3.12-slim` with Gunicorn **26.0.0**; frontend image based on `node:22-alpine` and served by `nginx:alpine`. |
| Hosting configuration | Container configuration is checked in. The repository does not define a full managed-host deployment manifest or provider-specific release pipeline. |

## System Architecture

1. The React/Vite single-page application runs in the browser and calls the Django REST API using the configured `VITE_API_URL`.
2. Django REST Framework handles authentication, role permissions, tenant context, procurement workflows, reporting, and analytics requests.
3. Django reads and writes application data in PostgreSQL. PostgreSQL is also required for the RFQ concurrency tests, which exercise row-level locking.
4. The frontend's upload service uses Supabase Storage. Firebase is used for web push messaging and is configured separately from the main API/database.
5. Backend AI service modules call Google Gemini for supported classification/recommendation flows. The service credentials are supplied as backend environment variables. The application validates or constrains recommendations against its available reference data and provides review workflows.
6. Market Basket Analysis is computed by the backend from tenant purchase request data; it does not require a separate analytics server.

## Project Structure

```text
.
├── .github/
│   └── workflows/              # GitHub Actions; PostgreSQL RFQ regression workflow
├── backend/
│   ├── config/                  # Django settings, root URLs, WSGI configuration
│   ├── tenants/                 # Tenant model, middleware, and tenant settings
│   ├── users/                   # Authentication, user model, role handling
│   ├── planning/                # PPMP/APP workflows, planning models and services
│   ├── procurement/             # Purchase requests and procurement activities
│   ├── rfq/                     # RFQ, consolidation, quotation, and evaluation
│   ├── purchaseorders/          # Purchase order generation and supplier response
│   ├── suppliers/               # Supplier profiles, invitations, and documents
│   ├── compliance/              # UACS/catalogue data and compliance services
│   ├── analytics/               # Market Basket Analysis and analytics API
│   ├── auditlogs/               # Audit records and audit views
│   ├── dashboard/               # Role-based dashboard APIs
│   ├── reports/                 # Report APIs
│   ├── notifications/           # Notification and Firebase integration
│   ├── departments/             # Department models and APIs
│   ├── superadmin/               # Platform administration
│   ├── legal/                    # Legal acceptance workflow
│   ├── requirements.txt         # Pinned Python dependencies
│   ├── manage.py                # Django management entry point
│   ├── Dockerfile               # Backend container definition
│   └── Procfile                 # Gunicorn web process declaration
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── config/              # API, Firebase, and Supabase client setup
│   │   ├── contexts/            # Shared React state/providers
│   │   ├── layouts/             # Role-oriented application layouts
│   │   ├── pages/               # User-facing application screens
│   │   ├── routes/              # Role-specific route groups
│   │   ├── services/            # API and storage calls
│   │   ├── styles/              # Application styles
│   │   └── utils/               # Shared frontend helpers
│   ├── public/                  # Static assets
│   ├── package.json             # Frontend scripts and dependencies
│   ├── vite.config.js           # Vite and Firebase messaging worker configuration
│   ├── Dockerfile               # Frontend build and Nginx serving image
│   └── nginx.conf               # Nginx configuration
└── compose.yaml                 # Local/container orchestration for backend and frontend
```

## Installation and Setup

### Prerequisites

- Git
- Python **3.12** (matching the backend container), pip, and a running PostgreSQL instance
- Node.js **22** and npm (matching the frontend container)
- Supabase and Firebase project settings for the related upload and notification features
- Gemini credentials for AI-assisted backend features

### 1. Clone the repository

```bash
git clone https://github.com/flor1211/ProTrack_v1.git)
cd backend
cd frontend
```

### 2. Set up the PostgreSQL database

Create a PostgreSQL database and user for local development, then note the database name, username, password, host, and port. PostgreSQL may be installed locally or run separately in Docker; the checked-in Compose file does not create a database service.

### 3. Configure the backend

Create `backend/.env` (this file is not tracked as an example) and set the backend variables documented below. Use your local PostgreSQL connection values and keep all credentials out of source control. `backend/config/settings.py` loads this file through `python-dotenv`.

Install dependencies and migrate the database:

```bash
cd backend
python -m venv .venv
```

Activate the environment:

```powershell
# Windows PowerShell
.venv\Scripts\Activate.ps1
```

```bash
# macOS/Linux
source .venv/bin/activate
```

Then run:

```bash
python -m pip install -r requirements.txt
python manage.py migrate
```

Start the backend development server:

```bash
python manage.py runserver
```

Django's development server listens on `http://127.0.0.1:8000` by default.

### 4. Configure and run the frontend

Create `frontend/.env` with the `VITE_` variables listed below. Vite exposes these values in the browser bundle, so do not put private server credentials in frontend variables.

```bash
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). Configure the backend's allowed CORS origin for that URL if you use a different local host or port.

## Environment Variables

No `.env.example` file is included in the repository. The names below are taken from backend settings, notification integration code, frontend references, and the Compose/Docker configuration. Put real values only in local ignored environment files or a deployment secret manager. Values marked optional enable their respective integration; without them the corresponding integration may be unavailable.

### Backend (`backend/.env`)

| Variable | Purpose |
| --- | --- |
| `SECRET_KEY` | Django signing and security key. Required; use a unique private value. |
| `DEBUG` | Django debug setting; set to `True` only for local development. Defaults to `False`. |
| `DB_NAME` | PostgreSQL database name. |
| `DB_USER` | PostgreSQL username. |
| `DB_PASSWORD` | PostgreSQL password. |
| `DB_HOST` | PostgreSQL hostname/address. |
| `DB_PORT` | PostgreSQL port. |
| `GEMINI_API_KEY` | Gemini credential used by categorization and UACS recommendation service code. |
| `CATEGORIZATION_API_KEY` | Read into Django settings; the current settings establish the variable, but repository inspection does not clearly establish an active consumer. |
| `GEMINI_UACS_TIMEOUT_SECONDS` | Optional positive timeout for Gemini UACS analysis; defaults to `90`. |
| `FIREBASE_SERVICE_ACCOUNT` | Firebase Admin service account JSON supplied as an environment value in supported deployment configuration. |
| `FIREBASE_WEB_SERVICE_ACCOUNT` | Firebase web notification service account JSON environment value where used. |
| `EMAIL_HOST` | SMTP server hostname. |
| `EMAIL_PORT` | SMTP SSL port; defaults to `465`. |
| `EMAIL_HOST_USER` | SMTP username. |
| `EMAIL_HOST_PASSWORD` | SMTP password. |
| `DEFAULT_FROM_EMAIL` | Default sender address used by Django email. |

Email provider variables are relevant only when the corresponding email sending path/provider is used. Never commit service-account JSON or credentials.

### Frontend (`frontend/.env`)

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Base URL of the backend API, including any required trailing slash/path expected by the frontend. |
| `VITE_SUPABASE_URL` | Supabase project URL for frontend Storage operations. |
| `VITE_SUPABASE_ANON_KEY` | Supabase public/anonymous client key used by the browser. Configure appropriate Supabase access policies; it is not a server secret. |
| `VITE_FIREBASE_API_KEY` | Firebase web app configuration. |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase web app auth domain. |
| `VITE_FIREBASE_PROJECT_ID` | Firebase project identifier. |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket configuration. |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Cloud Messaging sender ID. |
| `VITE_FIREBASE_APP_ID` | Firebase web app ID. |
| `VITE_FIREBASE_APP_MEASUREMENT_ID` | Optional Firebase measurement ID accepted by the frontend Docker build. |
| `VITE_FIREBASE_VAPID_KEY` | Firebase Cloud Messaging web push VAPID key. |

The Docker Compose file also passes the frontend values into the frontend image build using build arguments. Vite-prefixed values are compiled into client-accessible assets; do not supply private credentials through them.

## Running Tests and Builds

### Backend tests

From the `backend/` directory, run the Django test suite:

```bash
python manage.py test
```

Some tests and application code may require a configured PostgreSQL database and external integrations may require credentials if not mocked or skipped.

### PostgreSQL-specific RFQ consolidation tests

The dedicated GitHub Actions workflow starts PostgreSQL 16 and runs this focused suite. To reproduce locally, ensure the environment variables point to a disposable PostgreSQL test database, then run from `backend/`:

```bash
python manage.py test \
  rfq.test_consolidation_models \
  rfq.test_consolidation_api \
  rfq.test_consolidation_concurrency \
  purchaseorders.tests \
  rfq.tests \
  --verbosity 2
```

The concurrency tests specifically require PostgreSQL row-level locking; SQLite does not provide an equivalent test run.

### Frontend build

From `frontend/`:

```bash
npm run build
```

The configured frontend scripts also include `npm run lint` for ESLint.

## Deployment

The repository includes Dockerfiles for both application layers and a `compose.yaml` for running the backend and frontend containers. The backend image uses Python 3.12 and Gunicorn. The frontend image builds with Node 22, then serves the generated Vite assets with Nginx on container port 80. Compose publishes the frontend on host port `8080` and exposes the backend on the internal Compose network at port `8000`.

Compose expects `backend/.env` for backend settings and environment values available to Compose for its frontend build arguments. The backend service also mounts `backend/firebase` read-only at `/app/firebase`; provide this directory/file material only through a secure local/deployment setup if needed. A PostgreSQL service is not included, so configure `DB_*` to reach a separately provisioned PostgreSQL instance.

To build and start the containers after configuring those external requirements:

```bash
docker compose up --build
```

The repository also contains a Gunicorn `Procfile` and Django settings with hosting-related configuration, but no complete provider-specific deployment manifest or CI deployment workflow. Set production secrets, database access, allowed hosts, HTTPS, and storage/notification credentials in the selected hosting platform's secure configuration.

## Project Scope and Limitations

- The system covers procurement planning and request workflows, supplier quotations, evaluation/award, and purchase order issuance and supplier response.
- The Purchase Order process described by this project ends when the supplier **accepts or rejects** the order. Delivery, receiving, and inspection are outside the documented implemented scope of the project.
- AI outputs are recommendations and are constrained by application data/validation; users remain responsible for review and final decisions.
- Some integrations require external PostgreSQL, Gemini, Supabase, Firebase, or email-provider configuration. Their presence in code does not mean credentials or hosted services are included in the repository.
- The Compose setup does not provision PostgreSQL or initialize third-party services.
