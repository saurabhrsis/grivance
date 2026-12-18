# Nagpur Grievance Workflow Prototype API

> This is an optional, local API-compatible development server for the independent Nagpur District workflow prototype. It is **not** an official Government of Maharashtra or Nagpur District service. Seed data is synthetic. Do not connect it to production, a live government database, real citizen accounts, SMS gateways, or public-service operations.

The Express/Mongoose backend retains the legacy endpoint paths, payload shapes, and response envelope for isolated compatibility testing. The shipped frontend has prototype mode hard-enabled: it uses local synthetic fixtures and does not send API requests to this server or any configured URL.

## Stack

- Node.js >= 20, ESM
- Express 5 and Mongoose 8
- Zod validation, JWT/bcrypt authentication
- Helmet, CORS, request limits, upload filtering
- ExcelJS exports, Swagger/OpenAPI at `/api-docs`
- Optional in-memory prototype fallback when MongoDB is unavailable

## Local development only

```bash
cd backend
cp .env.example .env
# Configure a disposable local MongoDB URI and a development-only secret.
npm ci
NODE_ENV=development ALLOW_SAMPLE_SEED=true npm run seed
npm run dev
```

The API listens on `127.0.0.1:3013` by default (loopback only). The default database name is `nagpurGrievancePrototype`. It is not exposed to your LAN or the public internet. Seeding exits unless `NODE_ENV=development` and `ALLOW_SAMPLE_SEED=true` are explicitly set. The guard is not a substitute for reviewing deployment configuration.

## Synthetic sample accounts

| Role | User ID | Password |
|---|---|---|
| Sample administrator | `admin` | `admin123` |
| Sample department user | `officer` | `officer123` |
| Sample customer-care user | `care` | `care123` |
| Sample reviewer | `super` | `super123` |

These credentials are public test fixtures, are not secure, and must never be deployed or reused for real accounts.

## API compatibility and prototype behavior

- Route groups retain the legacy mounts: `/user`, `/department`, `/sub-department`, `/post-department`, `/user-department`, `/complaint-management`, `/public-portal`, and `/data-to-export`.
- JSON responses retain the `{ status: "SUCCESS" | "FAILED", message, ... }` envelope for compatibility.
- Complaint IDs use the synthetic `NGP-YYYY-####` format.
- The development OTP utility writes its generated test value to the server console. **No SMS provider is configured and no SMS is delivered.** Never use real mobile numbers.
- The optional escalation job operates only on whatever database is configured. Its 7-day value is a prototype mechanic, not a service-level target or government rule. Keep it isolated to synthetic local data.
- Sample complaint histories, routing, assignments, notifications and outcomes do not represent citizens, workloads, government decisions, or actual officer actions.

Swagger UI is available at `/api-docs`, with the raw specification at `/api-docs.json`. The prototype UI does not call these endpoints; test this API separately with local synthetic fixtures only.

## Safety

- Do not use a production Mongo URI, production credentials, real citizen information, real evidence files, or an SMS provider.
- Do not treat the sample 30-day workflow, 7-day escalation job, or 15-day reopening path as an official timeline or guarantee.
- Never present this API or its seeded accounts as an authorized government service.
- Confirm endpoint behavior, privacy, access control, security, and applicable rules before any authorized production project.
