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
- **Personalised recommendation**: top 5 phones for a budget and priorities, with a score and the reasons for each choice
- Catalogue with search and filters (brand, OS, budget), phone details
- Administration (admin role): add, edit, delete phones

## API
| Method | Route | Access |
|---|---|---|
| GET | `/api/health` | public (API + database status) |
| POST | `/api/auth/register`, `/api/auth/login` | public, returns a JWT |
| GET | `/api/auth/me` | authenticated |
| GET | `/api/phones?brand=&os=&maxPrice=&q=` | public |
| GET | `/api/phones/:id` | public |
| POST / PUT / DELETE | `/api/phones[/:id]` | admin |
| GET | `/api/brands` | public |
| POST | `/api/recommendations` | authenticated |

## How the recommendation works
1. **Constraints**: phones above the budget, with the wrong OS or without required 5G are filtered out.
2. **Normalisation**: each criterion is scaled between 0 and 1 (min-max over the catalogue) so that GB, mAh, MP and prices become comparable. Camera resolution uses a log scale; for price, cheaper is better.
3. **Weighted sum (SAW)**: score = Σ (weight × normalised value) / Σ weights × 100, with weights from 0 to 5 chosen by the user.
4. **Explanation**: the criteria that contribute most to each phone's score are shown as reasons.

## Run everything with Docker
```bash
docker compose up -d --build --wait
```
Open http://localhost:5000, then run the smoke test:
```powershell
powershell -ExecutionPolicy Bypass -File scripts/smoke.ps1 -BaseUrl http://localhost:5000
```

## CI/CD (Jenkins)
| Pipeline | Trigger | Jenkinsfile |
|---|---|---|
| Build & Smoke | Pull Request to `dev` | `jenkins/Jenkinsfile.pr` |
| Full build | push on `dev` | `jenkins/Jenkinsfile.dev` |
| Versioned build | tag `vX.Y.Z` | `jenkins/Jenkinsfile.release` |

Stages: Checkout → Setup → Build (Node 22 ‖ Node 24, in parallel) → Test → Run (Docker) → Smoke Test → Archive Artifacts → Cleanup.
Artifacts: build logs, test log, smoke results, pipeline report (status of each stage), release bundle.

Git workflow: `feature/*` → PR → `dev` → PR → `main` (protected) → tag `vX.Y.Z`.

## Run the API locally (without Docker for the API)
```bash
docker run -d --name pw-mysql -e MYSQL_ROOT_PASSWORD=rootpw -e MYSQL_DATABASE=phonewise -e MYSQL_USER=phonewise -e MYSQL_PASSWORD=phonewise -p 3306:3306 -v "$(pwd)/db/init.sql:/docker-entrypoint-initdb.d/init.sql:ro" mysql:8.4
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
- **v1.2.0**: ELECTRE outranking method, comparison, favourites
- **v2.0.0**: ML service (fair-price prediction, clustering), evaluation
