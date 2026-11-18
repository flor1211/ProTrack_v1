# 03 — Project Structure

## Repository map

```text
protrack_v5/
├── compose.yaml                  # two-service Compose topology
├── frontend/                     # React/Vite client and nginx image
│   ├── package.json / lockfile   # frontend packages and scripts
│   ├── Dockerfile, nginx.conf    # production build and static/API routing
│   ├── vite.config.js            # React plugin, Firebase worker generation
│   └── src/
│       ├── App.jsx, main.jsx, index.css
│       ├── routes/               # role portal route trees
│       ├── pages/                # role and feature screens
│       ├── components/           # reusable forms, modals, layouts, charts
│       ├── layouts/              # role shells/sidebar/header
│       ├── services/             # API access wrappers
│       ├── contexts/             # auth, tenant, alerts, notifications
│       ├── config/, utils/, styles/
│       └── firebase-messaging-sw.js
└── backend/                      # Django project and domain apps
    ├── config/                   # settings, URL root, WSGI/ASGI
    ├── users/, tenants/, departments/
    ├── planning/, procurement/, compliance/
    ├── rfq/, suppliers/, purchaseorders/
    ├── notifications/, auditlogs/, legal/
    ├── dashboard/, analytics/, reports/, superadmin/
    ├── each app: models/views/urls/serializers/permissions/services as present
    ├── migrations/               # schema history
    ├── management/commands/      # maintenance/demo/sync commands
    ├── requirements.txt, Dockerfile, Procfile
    └── firebase/, .env, db.sqlite3, SQL/text artifacts (sensitive/data-bearing)
```

## Backend app responsibilities

- `config`: Django settings, root URL map, WSGI/ASGI entry points.
- `users`: custom identity, login, JWT-adjacent, invitations, activation, password reset, profile endpoints and permissions.
- `tenants`: institution, attachment models, tenant resolution middleware, branding/configuration.
- `departments`: department CRUD and serializers/permissions.
- `planning`: fiscal years, department budgets, PPMP/PPMP items/quarters, APP workflows; sync/reset commands.
- `procurement`: products/product requests, PRs/items, procurement-method/activity workflow, service/helper modules and document exports.
- `compliance`: categories, standardized items/keywords, procurement rules, budget objects, classification results, AI context/chat, BAC/compliance services.
- `rfq`: RFQ, invitations, quotations and evaluation/recommendation.
- `suppliers`: supplier profile and documents, requirements, invitations, lifecycle service and expiry command.
- `purchaseorders`: PO generation/status/documents, budget service, document exports.
- `notifications`: in-app notification/device token data and Firebase delivery services.
- `auditlogs`: audit record query/summary/filter utilities.
- `legal`: acceptance records and legal status endpoints.
- `dashboard`: role-specific aggregate endpoints.
- `analytics`: market-basket analysis service/endpoint.
- `reports`: present app with views/models/admin/tests; extent of active routes and persistence requires inspection per view.
- `superadmin`: tenant provisioning and global user/tenant operations.

## Frontend structure and conventions

Pages are grouped by role (`department`, `bac`, `procurement-head`, `procurement-staff`, `tenantadmin`, `supplier`, `superadmin`) and feature (`reports`, `analytics`, `legal`, `audit`, `notification`). Components mirror those role and domain groupings. `services/api.js` centralizes Axios and token/tenant headers; domain service files wrap endpoint paths. State is mostly component-local React hooks, with contexts for auth, tenant branding, alerts, and notifications. There is no Redux/RTK store apparent in dependencies.

## Notable irregular/legacy artifacts

Files with `x`/`xxx`/`test`/`backup` naming include alternative or abandoned page/modal/routes and should not be presumed active. Examples include `routes/x ProcurementRoutes.jsx`, `pages/procurement-staff/procurement/test*.jsx`, and supplier `x ...` pages/modals. `frontend/src/utils/permisions.js` has a misspelled filename and a related `roles.js` duplicate/misspelled helper. Root `q`, `backend/api.txt`, `seed.txt`, `feed.sql`, `feed2.sql`, and checked-in DB are not normal application modules; inspect for provenance before use and do not copy their contents into public documentation.
