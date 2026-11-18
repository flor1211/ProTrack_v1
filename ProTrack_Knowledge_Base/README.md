# ProTrack Knowledge Base

This folder documents the checked-in ProTrack application implementation for use by developers and a separate ChatGPT conversation. It is based on repository source, migrations, package manifests, and deployment files inspected on 2026-11-11. It does not reproduce credentials or environment values.

## Documents

1. `01_SYSTEM_OVERVIEW.md` — purpose, users, capabilities, and implementation confidence.
2. `02_TECH_STACK_AND_ARCHITECTURE.md` — languages, frameworks, integrations, and deployment path.
3. `03_PROJECT_STRUCTURE.md` — repository map and important files.
4. `04_MODULES_AND_FEATURES.md` — role-facing modules, dependencies, and status.
5. `05_DATABASE_DOCUMENTATION.md` — Django models, key relationships, constraints, and ERD narrative.
6. `06_BACKEND_AND_API_DOCUMENTATION.md` — API namespaces, route catalog, security mechanisms, and caveats.
7. `07_FRONTEND_DOCUMENTATION.md` — routes, layouts, state, forms, and service layer.
8. `08_SYSTEM_WORKFLOWS.md` — implemented business paths through the system.
9. `09_DEVELOPMENT_STATUS_AND_KNOWN_ISSUES.md` — observed gaps and confirmed/suspected defects.
10. `10_SECURITY_REVIEW.md` — source-level security observations and sensitive-file handling.
11. `11_FUTURE_DEVELOPMENT_GUIDE.md` — safe orientation for future maintainers.
12. `12_PROTRACK_MASTER_KNOWLEDGE_BASE.md` — self-contained context suitable for pasting into a new ChatGPT conversation.

Start with the master document for a handoff. Consult the specialized document before changing its area. Treat “verified” as present in source, not proof that deployment or end-to-end behavior is correct. Confirm uncertainties against the running environment and database before making data-affecting changes.

## Scope and limitations

The project contains `.env` files, Firebase service-account JSON files, database snapshots, SQL dumps, and seed/API text artifacts. Those were not copied into these documents. Secret values are intentionally omitted. Runtime values, production data, third-party account configuration, and deployed state were not validated. Endpoint method/body details should be checked in the referenced view function because this report groups some endpoints by route family for readability.
