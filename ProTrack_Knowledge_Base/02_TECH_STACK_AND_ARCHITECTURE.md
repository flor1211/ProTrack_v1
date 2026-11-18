# 02 — Tech Stack and Architecture

## Technologies found in manifests/configuration

| Layer | Technologies actually declared or configured |
|---|---|
| Frontend | JavaScript ES modules, React 19, React DOM, React Router 7, Vite 8, Axios |
| UI | Bootstrap 5, React Bootstrap, Bootstrap Icons, React Bootstrap Icons, Lucide React, React Icons, SweetAlert2, Toastr |
| Charts | Chart.js 4 and react-chartjs-2 |
| Browser integrations | Supabase JS 2; Firebase JS 12 / Firebase Messaging |
| Backend | Python 3.12 image; Django 6; Django REST Framework; SimpleJWT; django-cors-headers; django-filter; django-environ; drf-spectacular |
| Data | PostgreSQL configured as Django default; psycopg2-binary. A checked-in SQLite DB also exists but is not configured as the default. |
| AI/analysis | google-generativeai / Google AI client libraries; pandas, NumPy, SciPy, scikit-learn, mlxtend, matplotlib |
| Files/documents | Supabase Storage client; Pillow; openpyxl; python-docx; ReportLab |
| Messaging/email | firebase-admin, SMTP configuration, Brevo SDK, Resend SDK |
| Serving/deployment | Docker Compose, Dockerfiles, nginx, Gunicorn, WhiteNoise, Render-related host allowance |
| Developer tools | ESLint, pytest, pytest-django, IPython/Jupyter packages; npm lockfiles and Python requirements pinning |

The backend `package.json` only declares Supabase JS; no backend Node application is present. Exact library versions are in `frontend/package.json`, `backend/requirements.txt`, and lockfiles.

## Request path

1. Vite serves the single-page app; React Router selects role/path pages.
2. Frontend service modules call a shared Axios instance. The request interceptor adds `Authorization: Bearer <access>` from localStorage and `X-Tenant` from cached user data when available.
3. nginx serves static assets, rewrites React routes to `index.html`, and proxies `/api/` to the Django container.
4. Django middleware includes CORS, common, tenant, security, session, CSRF, authentication, messages, and clickjacking middleware. DRF uses SimpleJWT authentication by default.
5. URL configuration dispatches `/api/...` namespaces to Django apps; views use ORM models and serializers/services.
6. Django connects to PostgreSQL using `DB_*` environment variables. File URLs/storage and external services are managed separately.

## Tenant context

`frontend/src/services/api.js` derives `X-Tenant` from local user data. `backend/tenants/middleware.py` is responsible for tenant context resolution. Model ownership often includes `tenant`; actual isolation depends on each view's queryset/filter/permission logic, so do not assume middleware alone enforces all object-level tenant boundaries.

## Authentication

Custom `users.User` extends `AbstractUser` and stores role, tenant, optional department, verification/invitation/reset fields. REST authentication is SimpleJWT. Tokens are stored in browser localStorage; the Axios response interceptor refreshes on 401 once and clears local state on refresh failure. Access lifetime is 15 minutes; refresh lifetime is 7 days; rotation/blacklisting are disabled in settings. Google login code and invitation/password-reset flows are present. Role guard checks cached user role on the client; DRF permissions are the server-side authority where applied.

## External integrations (configured/code-backed; runtime status unknown)

- Supabase client initialized from Vite environment values; upload service uses the client. Bucket policies and whether all document paths use it are unverified.
- Firebase web messaging uses a generated service worker; backend Firebase Admin sends push notifications using service-account JSON paths.
- Gemini calls exist in compliance categorization/chat services and an isolated `test_gemini.py`.
- Email code/config references SMTP, Brevo, and Resend. Which provider is used by each deployed workflow depends on the code path and environment.
- Google OAuth client IDs are configured in Django settings.

## Deployment configuration

Compose has frontend and backend services on a bridge network. Frontend image is built by Node 22 and served by nginx on port 8080 externally; backend image uses Python 3.12 and Gunicorn on port 8000, one worker, 120-second timeout. Compose mounts `backend/firebase` read-only. No database service is defined in Compose, so the database is expected externally or separately. Backend Dockerfile creates a non-root `appuser`; deployment entrypoint does not visibly run migrations or collectstatic at container start. Verify release procedures separately.

## Configuration caution

Frontend `VITE_*` values are build-time client values and are embedded in shipped assets; never put private server credentials there. Files with secrets were discovered in repository paths; no values are reproduced here. See security review.
