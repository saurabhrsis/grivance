# Vande Mataram Grievance Backend (Mongoose edition)

Modern rebuild of the legacy Vande Mataram Node backend, converted from the raw
MongoDB `MongoClient` pattern to **Mongoose schema models with indexing**, and
hardened with a current security stack. **Every endpoint path and response
contract is identical to the legacy API**, so the existing frontend integrates
unchanged.

## Stack

| Area | Choice |
| --- | --- |
| Runtime | Node.js >= 20, ESM |
| HTTP | Express 5 |
| Database | MongoDB via **Mongoose 8** (schemas, validation, indexes) |
| Validation | Zod (request schemas) |
| Auth | jsonwebtoken (HS256), bcryptjs cost 12, httpOnly cookie + Bearer |
| Security | helmet, CORS allowlist, express-rate-limit (global + OTP + login), hpp, NoSQL-operator sanitizer, strict multer upload filter |
| Excel export | ExcelJS (streams the workbook) |
| Jobs | node-cron escalation sweep (SLA 7 days) |

## Quick start

```bash
cd backend
cp .env.example .env        # set MONGO_URI + SECRET_KEY
npm install
npm run seed                # optional demo data (ALLOW_DEMO_SEED=true)
npm start                   # http://localhost:3013
```

Root `GET /` answers `"Vande Mataram Live"` exactly like the legacy service.

## API documentation (Swagger / OpenAPI)

Interactive Swagger UI is served at **`/api-docs`** (raw spec at `/api-docs.json`),
documenting all 101 mounted endpoints across the 8 groups with request/response
schemas, the legacy response envelope and JWT/cookie auth. In development the
Vite dev server proxies `/api-docs` too, so the docs are reachable from the
frontend origin on :5173 as well.

## Endpoints (identical to legacy)

Mounts: `/user`, `/department`, `/sub-department`, `/post-department`,
`/user-department`, `/complaint-management`, `/public-portal`, `/data-to-export`.
All responses keep the legacy envelope `{ status: "SUCCESS" | "FAILED", message, ... }`
including the legacy quirk of HTTP 200 for business failures.

See `src/routes/index.js` for the full endpoint-to-controller mapping
(~100 endpoints), grouped one-to-one with the legacy routers.

## Models & indexes

- `User` (`user`) — unique `userId`, hashed `password` (select false), compound
  `departmentId + subDepartmentId + level` for access queries.
- `Department` / `SubDepartment` / `Post` (`department`, `subdepartment`,
  `postmanagement`) — name and parent lookups indexed.
- `Complaint` (`complaint`) — unique `complaintId`, compound indexes on
  `complaintStatus + createdAt`, `complaintData.departmentId + status`,
  `mobileNumber + createdAt`, `escalated + escalatedAt`, `priority + status`.
- `Notification` (`notification`) — `read + time`, `complaintId`.
- `Otp` (`otp`) — TTL index auto-expires records; per-mobile daily attempt cap.
- `WebsiteVisitor` (`websiteVisitor`), `Counter` (`idSequence`) — atomic
  `$inc` sequences for complaint ids (`RNG-YYYY-####`).

Legacy collection names are preserved so existing data keeps working.

## Security notes

- No raw driver access anywhere; all queries go through Mongoose models.
- `$`-operator and dotted keys stripped from all user input (NoSQL injection).
- Rate limits: global 300/15min, OTP 10/hour, login 25/15min (configurable).
- Uploads: up to **2 files per request** (5 MB each), pdf/png/jpg/webp/doc/docx
  only, randomised filenames, path-traversal safe file serving; complaint
  actions (assign/resolve/re-open/reject/close) and raise-complaint all accept
  attachment uploads that are visible on both the office and citizen sides.
- `SECRET_KEY` and production mode enforced via Zod-validated env config.
- Graceful shutdown on SIGTERM/SIGINT.

## Demo logins (seed only)

`admin/admin123`, `officer/officer123`, `care/care123`, `super/super123`
