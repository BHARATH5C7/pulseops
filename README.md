# PulseOps – Incident & Deployment Tracker

A MERN-stack web app for small engineering teams to log deployments, track incidents through their lifecycle, and see how reliable their services are at a glance.

> **Live demo:** https://pulseops-livid.vercel.app/ (frontend; API: https://pulseops-k2qx.onrender.com/api; demo login `demo@pulseops.dev` / `demo12345`)
>
> **Deployment guide:** [DEPLOYMENT.md](DEPLOYMENT.md)  
> **Demo video:** [`<add link>`](https://youtube.com/watch?v=Frn3plFkK1c&feature=shared)  
> **Author:** Bharath Kumar Yara

---

## 1. Problem

Small teams often track deployments in chat threads and incidents in spreadsheets. Nobody can quickly answer: *Which deploy broke production? How long did the outage last? Which service fails most?* PulseOps keeps that history in one place and turns it into simple reliability metrics.

## 2. Features

- **Authentication:** register and sign in with JWT, bcrypt password hashing, protected API routes
- **Services:** create, edit and delete services (deleting is blocked while history exists)
- **Deployments:** log a deployment (service, version, result, notes); filter by service and result; paginated
- **Incidents:** open an incident with a severity (SEV1–SEV3) and move it through `open → investigating → resolved`, with reopening allowed
- **Timeline:** each status change is recorded with a time, a comment and who made it
- **Dashboard:** open incidents, incidents by severity, mean time to resolve (MTTR), change failure rate, latest deployments
- **Search, filter, pagination** on incidents and deployments
- **Validation and error handling:** Zod validation on every write endpoint and query string, one consistent JSON error shape, readable messages in the UI

## 3. Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router, Axios, Recharts |
| Backend | Node.js, Express 4 |
| Database | MongoDB with Mongoose |
| Auth | JWT, bcryptjs |
| Validation | Zod |
| Testing | Jest, Supertest, MongoDB Memory Server |
| DevOps | Docker, Docker Compose, GitHub Actions |
| Hosting (free tier) | Vercel (frontend), Render (API), MongoDB Atlas (database) |
| AI tooling | Code0 (VS Code extension) |

## 4. Architecture

```
┌──────────────┐   HTTPS/JSON   ┌────────────────────┐   Mongoose   ┌──────────┐
│ React client │ ─────────────▶ │ Express REST API   │ ───────────▶ │ MongoDB  │
│ (Vite)       │ ◀───────────── │ auth · validation  │ ◀─────────── │          │
└──────────────┘                └────────────────────┘              └──────────┘
```

```
pulseops/
├── client/
│   └── src/
│       ├── api/            # Axios instance, error helper
│       ├── components/     # Layout and shared UI pieces
│       ├── context/        # Auth context
│       └── pages/          # Login, Dashboard, Incidents, IncidentDetail, Deployments, Services
├── server/
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # auth, validate, errorHandler
│   │   ├── models/         # User, Service, Deployment, Incident
│   │   ├── routes/         # Route definitions
│   │   ├── scripts/        # seed.js
│   │   ├── utils/          # incidentWorkflow, metrics, AppError, asyncHandler
│   │   └── validators/     # Zod schemas
│   └── tests/              # unit/ and api.test.js
├── docs/                   # WALKTHROUGH.md and screenshots/
├── DEPLOYMENT.md           # free hosting guide
├── Dockerfile              # single-container production image
├── render.yaml             # Render Blueprint
├── docker-compose.yml
└── .github/workflows/ci.yml
```

### Data models

- **User:** name, email (unique), passwordHash
- **Service:** name, environment, description, owner; unique per name and environment
- **Deployment:** service, version, status (`success | failed | rolled_back`), notes, deployedBy
- **Incident:** service, title, description, severity, status, timeline[{status, comment, by, at}], reportedBy, resolvedAt

## 5. API Overview

All routes except `/auth/*` and `/health` need `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Sign in, receive JWT |
| GET | `/api/auth/me` | Current user |
| GET / POST | `/api/services` | List / create |
| PUT / DELETE | `/api/services/:id` | Update / delete |
| GET | `/api/deployments?service=&status=&page=&limit=` | List with filters |
| POST | `/api/deployments` | Log a deployment |
| GET | `/api/incidents?q=&status=&severity=&service=&page=&limit=` | List with filters |
| POST | `/api/incidents` | Open an incident |
| GET | `/api/incidents/:id` | Incident with timeline |
| PATCH | `/api/incidents/:id/status` | Change status (workflow enforced) |
| GET | `/api/dashboard/summary` | Aggregated metrics |

Errors always look like `{ "message": "...", "details": [{ "field": "...", "message": "..." }] }`.

## 6. Setup and Installation

**Prerequisites:** Node.js 18+ and a MongoDB instance (local or Atlas), or Docker.

```bash
git clone https://github.com/BHARATH5C7/pulseops.git
cd pulseops

# Backend
cd server
npm install
cp .env.example .env      # then edit values

# Frontend
cd ../client
npm install
cp .env.example .env
```

## 7. Running the Application

**Option A: local**

```bash
# Terminal 1
cd server && npm run seed && npm run dev    # seed is optional demo data

# Terminal 2
cd client && npm run dev
```

Open http://localhost:5173. After seeding, sign in with `demo@pulseops.dev` / `demo12345`.

**Option B: Docker Compose**

```bash
docker compose up --build
```

Client at http://localhost:8080, API at http://localhost:5000. To load demo data: `docker compose exec server npm run seed`.

### Running tests

```bash
cd server
npm test              # unit + API integration tests (downloads an in-memory MongoDB on first run)
npm run test:unit     # unit tests only, no database needed
```

**Option C: deploy online for free** (MongoDB Atlas + Render, optionally with the frontend on Vercel): follow [DEPLOYMENT.md](DEPLOYMENT.md).

CI runs the server tests and the client build on every push (`.github/workflows/ci.yml`).

## 8. Screenshots

Captured from the live deployment at https://pulseops-k2qx.onrender.com/ (the incident timeline view was captured from a local run with the same demo data).

| Dashboard | Incidents |
|---|---|
| ![Dashboard with open incidents, MTTR, change failure rate and latest deployments](docs/screenshots/01-dashboard.png) | ![Incidents list with search, status and severity filters](docs/screenshots/02-incidents.png) |

| Deployments | Services |
|---|---|
| ![Deployments list with filters and pagination](docs/screenshots/03-deployments.png) | ![Services management page](docs/screenshots/04-services.png) |

| Incident timeline |
|---|
| ![Incident detail with status workflow and timeline](docs/screenshots/05-incident-timeline.png) |

## 9. Testing & Known Limitations

**Covered by tests:** registration, duplicate emails, login, token protection, validation errors, service rules, deployment filters, the incident workflow (valid and invalid moves), regex-safe search, the dashboard summary, plus unit tests for metrics, workflow and schemas.

**Known limitations**
- All signed-in users share the same data (no teams or roles)
- Token is stored in `localStorage` (an httpOnly cookie would be safer)
- No rate limiting on login
- Offset pagination, which slows down on very large collections
- `<add anything else you find while testing>`

## 10. AI Development Experience

Code0 was my primary tool for running, testing and deploying the application. I checked the results myself. Claude helped generate the API, React UI, tests and Docker setup; GitHub Copilot helped publish the project to GitHub.

| # | Task completed with Code0 | What I verified myself | Outcome |
|---|---|---|---|
| 1 | Run the server test suite | Reviewed the test results | All 36 server tests pass |
| 2 | Build the React client for production | Checked the build output | Production client build succeeds |
| 3 | Run the app with demo data and check its main flows | Signed in with the demo account and checked the dashboard and deployment data | API-backed dashboard loads |
| 4 | Deploy the app and check the live service | Checked the API health endpoint and opened the live site | App is live at https://pulseops-livid.vercel.app/ with its API on Render |

**What I learned**
- AI output is a draft: I always ran it and tested it before keeping it.
- Deployment issues only showed up on the live URL, so I tested there too.

## 11. Future Improvements

- Roles and team workspaces
- Slack or email alerts for SEV1 incidents
- CSV export of incident reports
- Optimistic concurrency when two people edit an incident

## 12. License

MIT
