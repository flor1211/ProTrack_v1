# 10 — Security Review

This is a source/configuration review only. No destructive tests, live endpoint probing, credential use, or database access were performed.

## Positive controls visible in code

- DRF defaults to SimpleJWT; custom role permission classes gate many APIs.
- Password validators include similarity, minimum length, common password, and numeric password validators.
- Access token lifetime is short (15 minutes), refresh is 7 days.
- Production-mode settings configure secure redirect, HSTS, and secure session/CSRF cookies when `DEBUG` is false; proxy SSL header is configured.
- CORS is restricted to named origins plus tenant-domain regexes, and `X-Tenant` is allowed.
- Backend Docker image runs as non-root; Compose mounts Firebase credentials read-only.
- Legal acceptance constraints and relational uniqueness rules protect several state invariants.

## Sensitive artifacts discovered (values deliberately omitted)

The repository contains `backend/.env`, `frontend/.env`, `backend/firebase/web-service-account.json`, `backend/firebase/mobile-service-account.json`, plus a SQLite DB, SQL dumps, and seed/API text files. A targeted `git ls-files` check showed `backend/db.sqlite3` is tracked; the other named sensitive files were not listed as tracked by that check (this does not inspect Git history or other refs). Do not paste these contents into ChatGPT or documentation. Determine whether credential files were previously committed/shared, rotate exposed credentials if so, and move secrets into a managed secret store. Firebase service-account JSON files contain highly sensitive private-key material; treat them as credentials. `.env` files may include keys/passwords. No secret values are included here.

## Risks visible from implementation

- **Browser tokens in localStorage:** XSS can access JWTs. Consider HttpOnly/Secure/SameSite cookie design or strong CSP/XSS controls after compatibility review.
- **Tenant isolation:** client-provided `X-Tenant` is context, not proof of membership. Audit every view for tenant-scoped querysets and cross-tenant foreign-key consistency. Role-only permission checks are insufficient for object-level access.
- **Frontend authorization is not enforcement:** role guard uses cached localStorage user data; APIs must independently check role and object scope.
- **Credential/build exposure:** Vite env variables are embedded in browser bundle. Supabase anon/Firebase web keys are public identifiers by design only if backend policies/allowed domains are correct; never embed service-role/private keys.
- **Email/reset/invitation:** tokens/codes and attempt fields exist, but rate limiting, one-time invalidation, constant-time handling, and delivery behavior need inspection in `users/views.py`/services. Do not assume fields alone make flow secure.
- **Debug/config drift:** `DEBUG` is environment-derived, and production security flags depend on its exact value. Confirm deployed `DEBUG=False`, `SECRET_KEY`, allowed hosts, proxy config, CORS, and trusted origins.
- **Upload controls:** model fields store file URLs and Supabase is present, but file size/type validation, bucket privacy, signed URL lifecycle, malware scanning, and authorization are not established by models.
- **Auditability:** AuditLog is mutable at ORM level and only records events that code explicitly logs; completeness/retention/tamper resistance are not shown.
- **Request logging:** `TenantMiddleware` prints the incoming `X-Tenant` header to standard output on every request. This is not a credential in current design, but it creates noisy logs and records tenant identifiers; remove or replace with structured, access-controlled logging if unnecessary.
- **AI privacy:** descriptions/chat may be sent to Gemini. Review what fields are transmitted and provider retention/contract before using personal/confidential data.
- **Google client IDs** are present as configuration constants; these are identifiers, not private secrets. Verify intended audiences and token validation.

## Security review priority

1. Verify no private credentials remain in Git history or shared artifacts; rotate where appropriate.
2. Review tenant/object authorization on sensitive read/write endpoints, especially IDs supplied by clients.
3. Review authentication reset/activation throttling and token lifecycle.
4. Validate storage bucket policies/file access and upload validation.
5. Confirm production deployment security settings and proxy/TLS behavior.
