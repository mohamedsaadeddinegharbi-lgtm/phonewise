# Changelog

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
