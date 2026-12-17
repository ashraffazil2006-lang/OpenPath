# OpenPath Day 1 Database Scripts

This folder contains reference MySQL scripts for the Day 1 foundation.

## How Schema Creation Works on Day 1

In `backend/src/main/resources/application.yml`:

- The JDBC URL includes `createDatabaseIfNotExist=true`.
- `spring.jpa.hibernate.ddl-auto` is set to `update`, so Hibernate automatically creates/updates the `users` table from `User.java` when the Spring Boot backend starts.

These SQL files document the exact MySQL setup and make manual setup or demo verification easy:

| File | Purpose |
| --- | --- |
| `01_create_database_and_user.sql` | Creates `openpath_db` and the `openpath_user` account (replace the placeholder password first). |
| `02_schema_day1.sql` | Exact `CREATE TABLE` DDL for the `users` table matching `User.java`. |
| `03_verify_day1.sql` | Safe `SELECT` and `DESCRIBE` queries for checking registered users without exposing `password_hash`. |

## Demo Staff Accounts

Contributor and Reviewer demo accounts are **not** inserted by SQL scripts with hardcoded passwords. Instead, `DemoAccountInitializer.java` reads `DEMO_CONTRIBUTOR_*` and `DEMO_REVIEWER_*` from `.env` at application startup and hashes their passwords with `BCryptPasswordEncoder`.
