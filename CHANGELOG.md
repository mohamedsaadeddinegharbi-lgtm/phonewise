# Changelog

## [Unreleased]
### Added
- Screen filter: `GET /api/phones/display?minResolution=FHD&minHz=120` returns the phones with at least this definition (HD < FHD < QHD) and refresh rate, fastest screens first; "Screen filter" panel in the catalogue (5 tests).
- Smoke test: new check on `/api/phones/display?minHz=120` (7 checks).
- Docker image label `demo=G03B`.

### Changed
- Docker Compose publishes the app on port 5080 by default (`APP_PORT`), README updated.

## [1.3.1]
### Added
- `GET /api/brands` is cached for one hour (`Cache-Control: public, max-age=3600`), with an automated test (102 tests).

### Fixed
- Brand route typo (`/api/brand`) caught by the PR pipeline smoke test before the merge (PR #7, build 1 FAILED, build 2 PASSED).

## [1.3.0]
### Added
- Versioned build: the tested image is pushed to Docker Hub (`<user>/phonewise:vX.Y.Z` and `latest`) after the smoke test.

### Changed
- The PR pipeline also validates release pull requests to `main`.
- The pipeline report is printed once, at the end of each build.
- Docker build: npm cache mount (`--mount=type=cache`) and download retries, so a dependency change no longer fails on a network reset.

## [1.2.1]
### Added
- Request logging: one line per HTTP request (method, URL, status code, duration), visible with `docker compose logs app`.

### Fixed
- Runtime Docker image: `server/utils` is now copied into the final stage (the container failed to start without it; caught by the PR pipeline before the merge).

## [1.2.0]
### Added
- ELECTRE I outranking method (concordance, discordance, adjustable thresholds c and d), net-flow ranking and explanations.
- Minimum requirements on the recommendation page: storage, RAM, battery, refresh rate, screen definition and camera; new `screen_resolution` column (`db/init/003_screen_resolution.sql`).
- Phone photos: official manufacturer renders for 28 models (`client/public/images/phones/`, `db/init/004_phone_photos.sql`), shown in the catalogue, details, results, comparator and admin; brand visual for the others; photo field in the admin form.
- Phone cards: show/hide details (useState) and a link to the manufacturer's official page (`official_url`, `db/init/005_official_links.sql`); bold active navigation link.
- User-friendly method names: « Meilleur compromis » (SAW) and « Sans point faible » (ELECTRE I).
- Method choice on the recommendation page: SAW, ELECTRE I, or both side by side with the phones common to the two rankings.
- Comparator for up to 3 phones (best value of each line highlighted, shareable URL) and `?ids=` filter on `GET /api/phones`.
- Favourites: `favorites` table, `/api/favorites` endpoints, heart button and "My favourites" page.
- Reusable validation middleware applied to every route (400 with the faulty field).
- Clean logout and message when the session expires.
- New visual identity: theme, responsive navigation bar, login/registration presentation panel, brand visuals for phones, footer.

### Changed
- Shared decision criteria moved to `services/criteria.js`; SAW engine renamed `services/sawService.js` (same results).
- Database scripts moved to `db/init/` (`001_schema_seed.sql`, `002_favorites.sql`, `003_screen_resolution.sql`, `004_phone_photos.sql`, `005_official_links.sql`).
- Foreign-key errors return a precise message (unknown brand, unknown phone).

## [1.1.0]
### Added
- Personalised recommendation: budget, operating system and 5G constraints, priority sliders (performance, camera, battery, display, storage, price).
- Multi-criteria scoring engine (SAW: min-max normalisation + weighted sum) returning the top 5 phones with a score out of 100 and an explanation.
- `POST /api/recommendations` endpoint (authenticated) and unit tests for the engine.

## [1.0.0]
### Added
- REST API (Express, MVC): phones catalogue with filters, brands, health endpoint.
- Authentication: registration and login with bcrypt-hashed passwords and JWT; admin role.
- Admin CRUD for phones.
- React front-end: login, registration, catalogue with filters, phone details, administration.
- MySQL schema and sample data.
- Multi-stage Dockerfile, Docker Compose (app + MySQL with healthchecks), smoke test script.
- Three Jenkins pipelines: Pull Request build & smoke, full build on `dev`, versioned build on tags.
