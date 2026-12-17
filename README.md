# OpenPath — Inclusive Learning Access Platform

> **Your Goals. Your Pace. Your Path.**

OpenPath is an inclusive learning access platform designed so learners can find educational resources that match their **language**, **internet connectivity**, **knowledge level**, and **accessibility needs**, and then progress through structured learning paths at their own pace.

---

## Day 1 Scope (Implemented & Verified)

Day 1 establishes the complete full-stack foundation:

- **Backend (`Spring Boot 3.5` + `Java 17+` + `MySQL`):**
  - MySQL `openpath_db` with `users` table (`User` JPA entity + `UserRepository`).
  - Public Learner registration (`POST /api/auth/register`) with BCrypt password hashing and server-enforced `Role.LEARNER`.
  - Login (`POST /api/auth/login`) returning an HS256 JWT (`JwtService`).
  - Authenticated profile lookup (`GET /api/auth/me`) and health check (`GET /api/health` running `SELECT 1`).
  - Role-based authorization (`@PreAuthorize`) verified by `/api/test/authenticated`, `/api/test/learner`, `/api/test/contributor`, and `/api/test/reviewer`.
  - Startup provisioning of demo Contributor and Reviewer accounts via environment variables (`DemoAccountInitializer`).
  - Swagger UI / OpenAPI docs at `/swagger-ui.html`.
- **Frontend (`React 19` + `Vite` + `Bootstrap 5` + `theme.css`):**
  - Responsive, accessible landing page (`#FFFFFF` White, `#FFFEE8` Cream, `#0E4F4A` Deep Teal).
  - Registration and Login pages with client + server validation and accessible error messages.
  - Three role-specific protected dashboards (`/dashboard/learner`, `/dashboard/contributor`, `/dashboard/reviewer`) with real Day 1 user profile data, live `RoleAccessCheck` endpoint verification, and clearly labeled Day 2 placeholder cards (no fake data).
- **Planned for Day 2 (Not Implemented on Day 1):**
  - Resource submission, accessibility verification checklist, reviewer queue, search/filters, learning paths, bookmarks, and progress tracking.

---

## Repository Structure

```text
OpenPath/
├── backend/                  # Spring Boot 3.5 REST API + JWT Security + JPA
├── frontend/                 # React 19 + Vite SPA + responsive theme.css
├── database/                 # Reference MySQL setup, DDL schema, and verification SQL
├── postman/                  # Postman v2.1 collection & local environment JSON
├── scripts/                  # Helper scripts (MySQL start/stop, backend start, API smoke test)
├── docs/
│   ├── day1/                 # Problem/solution, actors, REST API plan, Judges Q&A
│   │   └── diagrams/         # Mermaid Use-Case, ER, Architecture, and Workflow diagrams
│   └── learning/             # Simple English guides for B.Tech CSE students
├── .env.example              # Environment variable template (never commit real .env)
└── README.md                 # Project overview and startup guide
```

---

## Prerequisites

- **Java JDK 17+** (Project tested on JDK 25 / JDK 27; `pom.xml` targets Java 17)
- **Maven 3.9+** (`mvn`)
- **Node.js 20+** and **npm**
- **MySQL 8+**

---

## Quick Start (Local Development)

### 1. Configure Environment Variables

Copy `.env.example` to `.env` in the project root and replace the placeholder values:

```bash
cp .env.example .env
```

Generate a strong JWT secret (at least 32 characters):

```bash
openssl rand -hex 32
```

Fill in `DB_PORT` (`3306` for standard MySQL, or `3307` if using the isolated local Homebrew MySQL script), `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, and optional `DEMO_CONTRIBUTOR_*` / `DEMO_REVIEWER_*` credentials.

### 2. Start MySQL

- **Option A — Standard local MySQL on port `3306`:** Ensure MySQL is running and run `database/01_create_database_and_user.sql` (after replacing the placeholder password).
- **Option B — Isolated Homebrew MySQL on port `3307` (macOS):**
  ```bash
  ./scripts/start-local-mysql.sh
  ```
  (Stop later with `./scripts/stop-local-mysql.sh`.)

### 3. Start the Spring Boot Backend

```bash
./scripts/start-backend.sh
```

Verify the backend and MySQL connection:

```bash
curl http://localhost:8080/api/health
```

Swagger UI is available at: `http://localhost:8080/swagger-ui.html`

### 4. Start the React Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Testing & Verification

1. **Automated Backend Integration Tests (17 tests using H2):**
   ```bash
   cd backend
   mvn test
   ```
2. **Live End-to-End Backend API Smoke Test (35 checks against Spring Boot + MySQL):**
   ```bash
   ./scripts/day1-api-smoke.sh
   ```
3. **Frontend Production Build Check:**
   ```bash
   cd frontend
   npm run build
   ```
4. **Postman Collection:** Import `postman/OpenPath-Day1.postman_collection.json` and `postman/OpenPath-Day1.postman_environment.json` (see `postman/README.md`).

---

## Documentation & Learning Guides

- **Day 1 Architecture & Planning (`docs/day1/`):**
  - [Problem Definition & Proposed Solution](docs/day1/problem-and-solution.md)
  - [Actors & Responsibilities](docs/day1/actors-and-responsibilities.md)
  - [Initial REST API Plan](docs/day1/rest-api-plan.md)
  - [Likely Judges' Questions & Answers](docs/day1/judges-qa.md)
- **Diagrams (`docs/day1/diagrams/`):**
  - [Use-Case Diagram](docs/day1/diagrams/use-case-diagram.md)
  - [ER Diagram](docs/day1/diagrams/er-diagram.md)
  - [System Architecture Diagram](docs/day1/diagrams/architecture-diagram.md)
  - [Business Workflow & Auth Sequence Diagrams](docs/day1/diagrams/business-workflow-diagram.md)
- **Student Learning Guides (`docs/learning/`):**
  - [1. Backend & MySQL Connectivity Walkthrough](docs/learning/01-project-and-backend-walkthrough.md)
  - [2. BCrypt, JWT & Spring Security Explained](docs/learning/02-jwt-and-security-explained.md)
  - [3. React Frontend & API Integration Walkthrough](docs/learning/03-react-frontend-walkthrough.md)
  - [4. Git & GitHub Commands Guide](docs/learning/04-git-and-github-guide.md)
