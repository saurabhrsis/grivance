# Jalgaon Grievance Portal · जनसमाधान

A complete, modern rebuild of the district **Public Grievance Redressal System**: this time for
**Jalgaon district** (Nashik Division, Maharashtra, the Banana City of India), with a fresh design language that moves away
from traditional government-software look-and-feel.

> 🖥️ **Backend included** (`backend/`): the legacy Vande Mataram Node/MongoDB backend, converted to a
> modern **Mongoose schema + indexing** architecture (Express 5, Zod, helmet, rate limiting) with the
> **exact same API endpoints and response contract**. Interactive **Swagger API docs** are served at
> `/api-docs`. See [backend/README.md](backend/README.md).

> ⏱️ **Our promise:** every complaint is resolved within **30 days**. Portal tagline:
> *"तुमची तक्रार, ३० दिवसांत निराकरण."* (Your grievance, resolved in 30 days.)

> 🎨 Design system: vivid **royal blue** (#4c63f5) + **flame orange** (#f96007) + gold accents, soft
> cards, glass headers, Inter typography. A clean, contemporary SaaS-style experience with no dull
> greens. The official **Jalgaon district** seal and the **Government of Maharashtra** mudra
> are used in the header, footer and auth screens.

## ✨ What's inside

### Public portal
| Page | Highlights |
|---|---|
| **Home** | Hero carousel (3 slides with wave divider), live counters, quick actions, resolution-rate ring, how-it-works, departments, district administration, FAQ preview, CTA band |
| **Raise a Complaint** | 3-step flow: mobile OTP verification → complaint form (category, taluka, village, priority) → confirmation with complaint ID |
| **Track Complaint** | Lookup by complaint ID + mobile, full status timeline, SLA info |
| **Departments** | All 10 district departments with heads & coverage |
| **About / Contact / FAQ / Terms / Privacy** | Full content pages incl. Know Jalgaon (facts, famous things and places to visit with real photographs), contact form, taluka office directory |
| **Gallery** | Photo grid + video cards with fullscreen lightbox (keyboard arrows, continuous browsing); videos embed from YouTube |

### Office dashboard (role-based)
| Panel | Role | Features |
|---|---|---|
| **Dashboard overview** | All | KPI cards, complaint trend chart, status donut, dept-wise bars, recent complaints, notifications |
| **Complaint Lookups** | All | Tabs: All / New / In Progress / Resolved / Re-opened / Closed / Rejected · filters · CSV export · manage modal with status actions + remark timeline |
| **Escalated Complaints** | Admin / Dept | SLA-breached complaints, overdue badges, district-review actions |
| **Department / Sub-Department / Post / User / Super-User Management** | Admin | Full CRUD: search, create/edit modals, delete confirm, pagination |
| **Notifications** | All | Type filters (escalation / assignment / resolution / info), mark-read |
| **Reports** | All | Period & dept filters, 4 charts, month-wise summary table, CSV export, print |
| **Raise Complaint (Citizen Desk)** | Customer Care | Counter-assisted filing with mobile OTP |
| **Profile** | All | Account details, notification preferences, change password |
| **Auth** | All | Split-screen sign-in with demo accounts, forgot-password (email/mobile OTP), reset password |
| **Topbar tools** | All | Dark/light theme toggle · A-/A/A+ font-size multiplier · EN/हिंदी/मराठी language switcher (all persisted) |

> Privacy: complaint data is never listed publicly. Citizens can only view their own complaint and its full details through Track Complaint (complaint ID + registered mobile).
>
> Branding: the official Jalgaon district seal is used as the favicon and across the header, dashboard sidebar and auth screens (transparent logo asset `public/images/jalgaon-logo.png`).

## 🧭 Demo accounts

| Role | Username | Password |
|---|---|---|
| Admin (District Collector) | `admin` | `admin123` |
| Department User (PWD) | `officer` | `officer123` |
| Customer Care | `care` | `care123` |
| Super User (Additional Collector) | `super` | `super123` |

## 🏛 District data
- **15 talukas**: Jalgaon, Bhusawal, Chopda, Yawal, Raver, Muktainagar, Bodwad, Erandol, Dharangaon, Amalner, Parola, Pachora, Bhadgaon, Chalisgaon, Jamner
- 10 departments, complaint categories, gram panchayats, taluka offices
- All complaint/officer data is **sample data** for demonstration: no real citizen information.

## 🛠 Tech stack (all latest stable, Dec 2026)
- **React 19.3** + **Vite 8** (Rolldown): latest compiler & dev server
- **Tailwind CSS 4**: CSS-first `@theme` design tokens (ocean/sunset/ink/sand palette), `bg-linear-*` gradients
- **React Router 8**: declarative `BrowserRouter` SPA routing (public + private role-based)
- **Recharts 3** analytics charts · **lucide-react** icons · **Inter Variable** font (bundled)
- Modern React idioms: `createRoot`, `useSyncExternalStore` for the reactive store, no legacy APIs
- Client-side mock store with `localStorage` persistence (create/update/delete work across panels)

## 🔌 API layer (same endpoints as the legacy backend)
All network calls go through `src/services/` and hit the **exact same endpoints** as the old
Vande-Matram backend: but with one clean pipeline instead of copy-pasted axios blocks:

- `httpClient.js`: base URL + timeout + auth cookie from **`.env`** (`VITE_API_BASE_URL`, …),
  Bearer JWT (legacy `vandeMataramToken` cookie contract kept), AbortController timeouts,
  uniform `ApiError`, session-expiry handling (`JWT_INVALID` → auto sign-out), and a graceful
  **demo fallback** (`VITE_USE_MOCK_FALLBACK`) so the portal works fully even with the backend offline
- `publicApi.js`: all `/public-portal/*` routes (OTP flows, raise-complaint, track-complaint,
  counts, departments, files)
- `officeApi.js`: all authenticated routes grouped by domain: `/user/*`, `/department/*`,
  `/sub-department/*`, `/post-department/*`, `/user-department/*`, `/complaint-management/*`,
  `/data-to-export/*` (CRUD, lookups, escalated, graphs, notifications, exports)

Legacy request payloads (`{ personalDetail, mobileNumber, complaintData }`) and response shape
(`{ status: "SUCCESS", … }`) are preserved, so the existing backend works unchanged.

## 🚀 Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
node scripts/smoke.mjs   # SSR smoke test of every route
```

## 📁 Structure
```
src/
├── data/            # Jalgaon district data, mock dataset, client store
├── context/         # Auth (demo, role-based)
├── components/      # Shared UI kit (badges, tables, modals, timeline…) + public layout
├── lib/             # cn(), date helpers
├── pages/
│   ├── public/      # Home, About, Contact, Departments, FAQ, Raise/Track, Register, Legal
│   ├── auth/        # SignIn, ForgotPassword, ResetPassword
│   └── dashboard/   # Overview, ComplaintsPanel, Escalated, CrudPanel, Notifications,
│                    # Reports, RaiseComplaintCC, Profile
└── scripts/smoke.mjs
```
