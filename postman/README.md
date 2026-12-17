# OpenPath Day 1 Postman Collection

## Files

- `OpenPath-Day1.postman_collection.json` — All Day 1 endpoints grouped into Health, Authentication, and Role-Based Access Control (RBAC).
- `OpenPath-Day1.postman_environment.json` — Local environment variables (`base_url`, demo emails, and token variables).

## How to Use in Postman

1. Start MySQL and the Spring Boot backend (`./scripts/start-backend.sh`).
2. Open Postman and click **Import**.
3. Import both `OpenPath-Day1.postman_collection.json` and `OpenPath-Day1.postman_environment.json`.
4. Select the **OpenPath Day 1 Local** environment in the top-right dropdown.
5. Update `contributor_password` and `reviewer_password` in your local Postman environment to match the values in your root `.env` file (`DEMO_CONTRIBUTOR_PASSWORD` and `DEMO_REVIEWER_PASSWORD`).
6. Run the requests in order (or use **Collection Runner**). The login requests automatically save `learner_token`, `contributor_token`, `reviewer_token`, and `auth_token` into your environment.
