# OpenPath — Railway Cloud Deployment Guide

This guide explains how OpenPath deploys to Railway using **three cloud components**, plus every configuration file, environment variable, and Git/Railway command in simple English.

---

## 1. Deployment Architecture

```text
Learner / Contributor / Reviewer (Laptop, Tablet, Mobile Browser)
   │
   │  HTTPS (Static React + Vite bundle + PDF.js + SPA Routing)
   ▼
[1. Railway Website — Frontend]  (Root Directory: /frontend, Output: dist, Fallback: index.html)
   │
   │  HTTPS REST JSON + Authorization: Bearer <JWT>
   │  CORS allows ONLY the Railway Website origin
   ▼
[2. Railway Service — Spring Boot Backend]  (Root Directory: /backend, Java 17 Dockerfile, binds $PORT)
   │
   │  Private Internal Network (mysql.railway.internal:3306 — NO public MySQL exposure)
   ▼
[3. Railway MySQL — Persistent Cloud Database]  (openpath_db, dedicated openpath_app user, Flyway V1–V3)
```

Why this architecture is clean and secure:
- **Browser never talks to MySQL or AI API directly:** Only Spring Boot holds `DB_PASSWORD`, `JWT_SECRET`, and optional `AI_API_KEY`.
- **Private networking between Spring Boot and MySQL:** Database queries travel over Railway's private internal network (`${{MySQL.MYSQLHOST}}`), so the database does not need to stay open to the public internet.
- **Persistent storage + Flyway:** Railway MySQL stores all 21 tables on a persistent volume, and Flyway (`V1__day1_users.sql`, `V2__day2_core_tables.sql`, `V3__day3_innovations.sql`) applies schema migrations safely without dropping existing data.
- **Safe demo seeding:** Leaving personal local rows on your MacBook only, `DemoAccountInitializer` creates the two demo staff accounts (`DEMO_CONTRIBUTOR_*`, `DEMO_REVIEWER_*`) and `Day2SampleDataInitializer` seeds sample open-licensed resources and a sample Java learning path when `learning_resources` is empty.

---

## 2. Explanation of Deployment Changes (Simple English)

1. **`backend/Dockerfile` (Java 17 Multi-Stage Build)**
   - **Stage 1 (`maven:3.9.9-eclipse-temurin-17`):** Downloads Maven dependencies cleanly and packages `openpath-backend-*.jar` using Java 17 (matching `pom.xml`).
   - **Stage 2 (`eclipse-temurin:17-jre`):** Copies only the compiled JAR into a lightweight runtime container, creates a non-root user (`openpath`), and runs `java -Dserver.port=${PORT:-8080} -jar /app/app.jar`.
2. **`backend/.dockerignore`**
   - Prevents local `target/`, `*.log`, and `.env` files from entering the Docker image.
3. **`backend/railway.json`**
   - Tells Railway to build using `backend/Dockerfile`, probe `GET /api/health` after startup (`SELECT 1` against MySQL), and restart on failure.
4. **`backend/src/main/resources/application.yml`**
   - `server.port: ${PORT:${SERVER_PORT:8080}}`: Uses Railway's injected `PORT` in the cloud, while preserving `SERVER_PORT=8080` from your local `.env`.
   - `spring.datasource.url`: Uses `DB_HOST` (or falls back to Railway's `MYSQLHOST` / local `127.0.0.1`), `DB_PORT` (`MYSQLPORT` / local `3307`), `DB_NAME` (`MYSQLDATABASE` / `openpath_db`), and `DB_CREATE_IF_NOT_EXISTS` (defaults `true` locally, set `false` in production once `openpath_db` exists).
   - `server.forward-headers-strategy: framework`: Lets Spring Boot respect HTTPS headers from Railway's reverse proxy.
5. **`backend/src/main/java/com/openpath/config/SecurityConfig.java`**
   - Reads `CORS_ALLOWED_ORIGINS` and strips any accidental trailing `/` so only your exact frontend domain is allowed to call the backend API.
6. **`frontend/src/api/axiosClient.js`**
   - Reads `VITE_API_BASE_URL` (embedded by Vite during `npm run build`) and defaults to `http://localhost:8080/api` for local development.
7. **`database/04_railway_dedicated_user.sql`**
   - SQL script to create `openpath_db` and a dedicated least-privilege MySQL user (`openpath_app`) restricted only to `openpath_db.*`.

---

## 3. Step-by-Step Railway Deployment Instructions

### Step A: Push Code to GitHub
Never commit `.env`, `.env.railway.local`, or `database/backups/*.sql` (all are in `.gitignore`).

```bash
git status
git add .
git commit -m "chore(deploy): add Railway Dockerfile, config, and deployment guide"
git remote add origin https://github.com/<your-username>/OpenPath.git
git push -u origin main
```

Simple command explanations:
- `git status`: Shows modified and untracked files so you can confirm `.env` and backups do not appear.
- `git add .`: Stages all non-ignored project files for the next commit.
- `git commit -m "..."`: Saves a snapshot locally on the `main` branch.
- `git remote add origin <URL>`: Links your local Git folder to your GitHub repository.
- `git push -u origin main`: Uploads `main` commits to GitHub and sets `origin/main` as the upstream branch.

### Step B: Provision Railway MySQL (Service 1)
1. Open [Railway](https://railway.com) -> **New Project** -> **Database** -> **Add MySQL**.
2. Open the MySQL service -> **Database** / **Connect** (temporarily run a query via Railway's built-in Query tab or temporary connection, then keep **Public Networking disabled**):
   - Run [`database/04_railway_dedicated_user.sql`](../../database/04_railway_dedicated_user.sql) after replacing `<PASTE_YOUR_GENERATED_PROD_DB_PASSWORD>` with the new `DB_PASSWORD` from your local untracked `.env.railway.local` file.
   - Verify `openpath_db` and `'openpath_app'@'%'` exist.

### Step C: Deploy Spring Boot Backend (Service 2)
1. Inside the same Railway project, click **+ Create** -> **GitHub Repo** -> choose your `OpenPath` repo.
2. Open **Settings**:
   - **Root Directory:** `backend`
   - Railway reads `backend/railway.json` and builds `backend/Dockerfile`.
3. Open **Variables** and add the backend values from `.env.production.example` (using your freshly generated values in local `.env.railway.local`):
   - `DB_HOST=${{MySQL.MYSQLHOST}}` (uses Railway private network!)
   - `DB_PORT=${{MySQL.MYSQLPORT}}`
   - `DB_NAME=openpath_db`
   - `DB_USERNAME=openpath_app`
   - `DB_PASSWORD=<your generated prod DB password>`
   - `DB_CREATE_IF_NOT_EXISTS=false`
   - `DB_USE_SSL=false`
   - `JWT_SECRET=<your generated 64-char secret>`
   - `JWT_EXPIRATION_MS=86400000`
   - `CORS_ALLOWED_ORIGINS=https://<frontend-domain-from-step-D>` *(update right after Step D)*
   - `DEMO_CONTRIBUTOR_NAME=OpenPath Contributor`
   - `DEMO_CONTRIBUTOR_EMAIL=contributor@openpath.local`
   - `DEMO_CONTRIBUTOR_PASSWORD=<your generated contributor password>`
   - `DEMO_REVIEWER_NAME=OpenPath Reviewer`
   - `DEMO_REVIEWER_EMAIL=reviewer@openpath.local`
   - `DEMO_REVIEWER_PASSWORD=<your generated reviewer password>`
   - Optional AI Companion: `AI_API_KEY`, `AI_API_URL`, `AI_MODEL` (leave `AI_API_KEY` empty for transparent Offline Study Helper mode).
4. Open **Settings -> Networking -> Generate Domain** (for example `https://openpath-backend-production.up.railway.app`).
5. Verify `https://<your-backend-domain>/api/health` returns `{"status":"UP","database":"UP"}`.

### Step D: Deploy Frontend on Railway Websites (Service 3)
1. Inside the same Railway project, click **+ Create** -> **GitHub Repo** -> choose `OpenPath` again -> choose **Website** (Railway Websites static hosting).
2. Open **Settings**:
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Fallback File:** `index.html` *(prevents 404 errors when refreshing React Router URLs like `/dashboard/learner`)*
3. Open **Variables** and add **before building**:
   - `VITE_API_BASE_URL=https://<your-backend-domain>/api`
4. Open **Settings -> Networking -> Generate Domain** (for example `https://openpath.up.railway.app`).
5. Copy that frontend domain back into the **Backend** service's `CORS_ALLOWED_ORIGINS` variable (`https://openpath.up.railway.app`) and redeploy the backend if Railway does not auto-restart it.

---

## 4. Local Development Compatibility Verification

Your MacBook continues working identically without any Railway changes:
- `./scripts/start-local-mysql.sh` -> starts local MySQL on `127.0.0.1:3307`.
- `./scripts/start-backend.sh` -> loads `.env`, sets `SERVER_PORT=8080`, connects to `127.0.0.1:3307/openpath_db`.
- `cd frontend && npm run dev` -> runs Vite on `http://localhost:5173` and defaults `VITE_API_BASE_URL` to `http://localhost:8080/api`.
