# PhoneWise

Smartphone recommendation web app: helps users choose a phone that matches their budget and priorities.
Full-stack project (React + Express + MySQL) delivered through a Jenkins CI/CD pipeline with Docker.

> Academic project: ISG Sousse, 3rd year Business Computing (Advanced Web Development + Introduction to DevOps), 2026-2027.

## Stack
| Layer | Technology |
|---|---|
| Front-end | React (Vite), React Router, Bootstrap |
| Back-end | Node.js, Express (MVC), JWT, bcrypt |
| Database | MySQL 8 |
| DevOps | Git/GitHub, Docker (multi-stage), Docker Compose, Jenkins |

## Features
- Account creation and login (JWT, bcrypt-hashed passwords), protected pages
- **Personalised recommendation**: top 5 phones for a budget and priorities, with the reasons for each choice
- **Minimum requirements**: storage, RAM, battery, screen refresh rate, screen definition (HD+, Full HD+, Quad HD+) and camera
- **Two decision methods**: SAW (weighted sum, score out of 100) and ELECTRE I (outranking), or both side by side with the phones they agree on
- **Comparator**: up to 3 phones face to face, the best value of each line highlighted, shareable URL (`/compare?ids=3,7,12`)
- **Favourites**: heart button on every phone, "My favourites" page, stored per account
- Catalogue with search and filters (brand, OS, budget), phone details
- Administration (admin role): add, edit, delete phones
- Robustness: every input validated server-side (400 with the faulty field), clean logout and message when the session expires

## API
| Method | Route | Access |
|---|---|---|
| GET | `/api/health` | public (API + database status) |
| POST | `/api/auth/register`, `/api/auth/login` | public, returns a JWT |
| GET | `/api/auth/me` | authenticated |
| GET | `/api/phones?brand=&os=&maxPrice=&q=&ids=` | public (`ids`: 1 to 3 comma-separated ids, for the comparator) |
| GET | `/api/phones/display?minResolution=&minHz=` | public (screen filter: minimum definition HD/FHD/QHD and refresh rate) |
| GET | `/api/phones/:id` | public |
| POST / PUT / DELETE | `/api/phones[/:id]` | admin |
| GET | `/api/brands` | public |
| POST | `/api/recommendations` | authenticated. Body: `method` (`SAW` default, `ELECTRE`, `BOTH`), `budget`, `os`, `require5g`, `minimums` (`storage_gb`, `ram_gb`, `battery_mah`, `refresh_rate_hz`, `main_camera_mp`, `screen_resolution`), `weights` (0-5 per criterion), `thresholds` `{ c, d }` for ELECTRE |
| GET | `/api/favorites` | authenticated |
| POST / DELETE | `/api/favorites/:phoneId` | authenticated (POST is idempotent) |

Invalid input returns `400 { "message": "...", "field": "..." }`.

## How the recommendation works
1. **Constraints**: phones above the budget, with the wrong OS, without required 5G or below a minimum requirement are filtered out.
2. **Normalisation**: each criterion is scaled between 0 and 1 (min-max over the catalogue) so that GB, mAh, MP and prices become comparable. Camera resolution uses a log scale; for price, cheaper is better.
3. **Weighted sum (SAW)**: score = Σ (weight × normalised value) / Σ weights × 100, with weights from 0 to 5 chosen by the user.
4. **Explanation**: the criteria that contribute most to each phone's score are shown as reasons.

**ELECTRE I (outranking)** uses the same constraints, normalisation and weights:
- concordance C(a,b) = share of the total weight where *a* is at least as good as *b*;
- discordance D(a,b) = largest lead of *b* over *a* on a single criterion (values are in [0, 1]);
- *a* outranks *b* when C(a,b) ≥ c and D(a,b) ≤ d (defaults c = 0.70, d = 0.30, adjustable in the UI);
- ranking by net flow = number of phones outranked − number of phones that outrank it (ties: least outranked, then cheapest); phones that no other phone outranks are flagged "best choice".

A hand-computed example is documented in `server/tests/electre.test.js`. Design documents: `docs/cahier-des-charges.md`, `docs/conception/`.

## Run everything with Docker
```bash
docker compose up -d --build --wait
```
Open http://localhost:5080, then run the smoke test.
SQL scripts in `db/init/` run in order (`001_…`, `002_…`) the first time the database volume is created. To apply a new script to an existing database, either run it by hand or start again from the sample data with `docker compose down -v`.

Smoke test:
```powershell
powershell -ExecutionPolicy Bypass -File scripts/smoke.ps1 -BaseUrl http://localhost:5080
```

## CI/CD (Jenkins)
| Pipeline | Trigger | Jenkinsfile |
|---|---|---|
| Build & Smoke | Pull Request to `dev` (and release PR to `main`) | `jenkins/Jenkinsfile.pr` |
| Full build | push on `dev` | `jenkins/Jenkinsfile.dev` |
| Versioned build | tag `vX.Y.Z` | `jenkins/Jenkinsfile.release` |

Stages: Checkout → Setup → Build (Node 22 ‖ Node 24, in parallel) → Test → Run (Docker) → Smoke Test → Archive Artifacts → Cleanup.
Artifacts: build logs, test log, smoke results, pipeline report (status of each stage), release bundle.
Versioned build only: after the smoke test, the image is pushed to Docker Hub as `<user>/phonewise:vX.Y.Z` and `<user>/phonewise:latest` (Jenkins credential `dockerhub-creds`).

Git workflow: `feature/*` → PR → `dev` → PR → `main` (protected) → tag `vX.Y.Z`.

## Run the API locally (without Docker for the API)
```bash
docker run -d --name pw-mysql -e MYSQL_ROOT_PASSWORD=rootpw -e MYSQL_DATABASE=phonewise -e MYSQL_USER=phonewise -e MYSQL_PASSWORD=phonewise -p 3306:3306 -v "$(pwd)/db/init:/docker-entrypoint-initdb.d:ro" mysql:8.4
cd server
cp .env.example .env
npm install
npm run dev
```
Development admin account (seed data, change it in production): `admin` / `admin123`.

## Tests
```bash
cd server && npm test
```

## Roadmap
- **v1.0.0**: catalogue, authentication, admin CRUD, Docker, 3 Jenkins pipelines
- **v1.1.0**: personalised multi-criteria recommendation (SAW) with explanations
- **v1.2.0**: ELECTRE I and SAW/ELECTRE comparison, comparator, favourites, input validation, session expiry, new visual design
- **v1.3.0**: recommendation history, catalogue sorting and pagination (~50 models), user profile, brand management and admin dashboard
