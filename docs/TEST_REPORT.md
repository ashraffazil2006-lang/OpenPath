# OpenPath – End-to-End Test Report (Verification Run)

**Date:** 2026-12-18 (local verification)  
**Tester role:** Software testing engineer / full-stack developer (automated + manual API/DB/code inspection)  
**Environment:** macOS, Java 25.0.1 (project targets Java 17), Maven 3.10.3, Node v24.13.1, npm 11.8.0, MySQL 8.0/9.x local instance on `127.0.0.1:3307` (DB `openpath_db`), Spring Boot backend on `http://localhost:8080`, React/Vite frontend on `http://localhost:5173`.

## Scope and honesty note
- I **did not rebuild** the project. I tested the existing codebase and running services.
- I **did not change DB credentials, reset DB, or delete existing data**. Test records were created with unique emails/titles (isolated).
- I **did not push to GitHub**.
- New browser screenshots were captured with headless Chrome for public/responsive pages: `docs/screenshots/landing-1440.png`, `landing-375.png`, `login-768.png`, `register-1024.png`. Authenticated role-dashboard screenshots were not re-captured in this session because no Playwright session harness was available; those flows were verified by live API/DB tests and existing project evidence in `docs/FINAL_PROJECT_REPORT.md`.

## 1) Application startup / connectivity

| ID | Module | Test description | Expected | Actual | Status | Evidence | Related source |
|---|---|---|---|---|---|---|---|
| ST-01 | Startup | MySQL running | MySQL reachable on configured port | MySQL listening on 3307; `SELECT 1` succeeded | PASS | `lsof` showed mysqld on 3307; `mysql ... SELECT 1` returned ok | `.env` (DB_PORT=3307), `scripts/start-local-mysql.sh` |
| ST-02 | Startup | Spring Boot running | Backend up on 8080 | Java process listening on 8080; health UP | PASS | `lsof` 8080 LISTEN; `GET /api/health` => `{"status":"UP","database":"UP"}` | `backend/src/main/resources/application.yml`, `HealthController.java` |
| ST-03 | Startup | React/Vite running | Frontend up on 5173 | Node/Vite listening on 5173; HTTP 200 | PASS | `lsof` 5173; `curl http://localhost:5173/` HTTP 200 | `frontend/vite.config.js` |
| ST-04 | Connectivity | Frontend-backend connectivity | CORS/API calls succeed | Backend CORS allows configured origin; API calls from local env succeed | PASS | `SecurityConfig.corsConfigurationSource()` reads `app.cors.allowed-origins`; login/register/resource APIs returned expected JSON | `config/SecurityConfig.java`, `.env` |
| ST-05 | Connectivity | DB connectivity | Backend connected to MySQL | Health reports DB UP; data queries work | PASS | `/api/health` DB UP; MySQL counts/tables returned | `HealthController.java`, `application.yml` |
| ST-06 | API docs | Swagger/OpenAPI available | OpenAPI JSON/UI reachable | OpenAPI JSON HTTP 200, title OpenPath API, 59 paths | PASS | `GET /v3/api-docs` 200; paths include required endpoints | `config/OpenApiConfig.java`, `pom.xml` springdoc |

## 2) Backend automated tests / build

| ID | Module | Test description | Expected | Actual | Status | Evidence | Related source |
|---|---|---|---|---|---|---|---|
| AT-01 | Backend tests | Run Maven tests | Existing tests pass | `Tests run: 21, Failures: 0, Errors: 0, Skipped: 0`, BUILD SUCCESS | PASS | `mvn -ntp test` output | `backend/src/test/java/com/openpath/*` |
| AT-02 | Frontend build | Production build | Build succeeds | `npm run build` succeeded (`✓ built`) | PASS | Vite build output; dist generated | `frontend/package.json`, `vite.config.js` |
| AT-03 | Frontend automated tests | Run available frontend tests | Tests pass if present | No frontend test/spec files found; no test script | NOT TESTED | `find frontend/src -name '*test*' -o -name '*spec*'` empty; package.json has no test script | `frontend/package.json` |

## 3) Authentication & authorization (live API)

| ID | Module | Test description | Expected | Actual | Status | Evidence | Related source |
|---|---|---|---|---|---|---|---|
| AU-01 | Auth | Register learner | 201, role LEARNER | 201, role LEARNER, id returned | PASS | `POST /api/auth/register` for `tester.1797567891...` | `AuthService.register()`, `AuthController` |
| AU-02 | Auth | Duplicate email | 409 | 409 `A record with the same unique value already exists.` | PASS | duplicate register call | `GlobalExceptionHandler`, DB unique `uk_users_email` |
| AU-03 | Auth | Invalid login | 401 generic | 401 `Invalid email or password.` | PASS | wrong password login | `AuthService.login()`, `GlobalExceptionHandler` |
| AU-04 | Auth | JWT issued/validated | token returned; `/me` works | Login returned JWT (len 216); `/me` returned user | PASS | login + `/api/auth/me` | `JwtService`, `JwtAuthenticationFilter` |
| AU-05 | Auth | Invalid/missing token | 401 | `/me` with invalid token 401; protected endpoint without token 401 | PASS | curl checks | `RestAuthenticationEntryPoint`, `SecurityConfig` |
| AU-06 | Auth | Password hashing | BCrypt hash stored, not plain password | DB shows `$2a$10$` prefix, length 60 | PASS | MySQL query (no password values shown) | `PasswordEncoder` bean, `AuthService` |
| AU-07 | Auth | Role-based authorization | wrong role denied | Learner POST /api/resources => 403; contributor review => 403; reviewer queue allowed | PASS | live API checks | `SecurityConfig` requestMatchers, `@PreAuthorize` |
| AU-08 | Auth | Expired token | 401/unauthorized | Not executed with a real expired token | NOT TESTED | token expiry configured (`JWT_EXPIRATION_MS=86400000`) but no expired-token runtime test performed | `JwtService` |
| AU-09 | Auth | Logout | client clears token and protected routes blocked | Logout behavior exists in frontend code; browser logout flow not re-run in this session | PARTIAL | code inspection (`Navbar.handleLogout` clears session, navigates to login); prior e2e evidence in checkpoint | `frontend/src/components/Navbar.jsx`, `AuthContext.jsx` |

## 4) Mandatory endpoint smoke (live API)

| ID | Module | Test description | Expected | Actual | Status | Evidence | Related source |
|---|---|---|---|---|---|---|---|
| API-01 | Resources | `POST /api/resources` | 201 for contributor | 201 created resource id 15 (PENDING_REVIEW) | PASS | curl with contributor token | `ResourceController.submitResource` |
| API-02 | Resources | `GET /api/resources` | 200 paged approved resources | 200 with `content`, `totalElements`, filters supported | PASS | `GET /api/resources?q=...` returned match | `ResourceController.listApprovedResources` |
| API-03 | Review | `PATCH /api/resources/{id}/review` | reviewer can approve/request changes | 200 approved with correct checklist payload; 400 for wrong payload shape | PASS | first wrong payload 400, corrected payload 200 | `ResourceController.reviewResource`, `AccessibilityReviewRequest` |
| API-04 | Learning paths | `POST /api/learning-paths` | 201 | 201 path id 8 | PASS | curl | `LearningPathController.createPath` |
| API-05 | Enrollment | `POST /api/learning-paths/{id}/enroll` | 201; duplicate blocked | 201 then 409 duplicate | PASS | curl | `LearningPathController.enroll`, `LearningPathService` |
| API-06 | Progress | `PATCH /api/enrollments/{id}/progress/{itemId}` | enrolled learner updates own progress | 200, progress 100%, status COMPLETED | PASS | curl | `EnrollmentController.updateStepProgress` |
| API-07 | Bookmarks | `POST /api/resources/{id}/bookmarks` | 201; duplicate blocked | 201 then 409 | PASS | curl | `ResourceController.addBookmark` |
| API-08 | Reports | `GET /api/reports/accessibility` | 200 report for reviewer | 200 with totals/breakdowns/SDG note | PASS | curl + JSON keys | `ReportController.getAccessibilityReport` |
| API-09 | Reports export | `GET /api/reports/accessibility/export` | CSV export | 200 CSV (`Metric,Value...`) | PASS | curl saved `/tmp/report.csv` | `AnalyticsReportService.exportAccessibilityCsv` |

## 5) Business rules / negative cases

| ID | Module | Test description | Expected | Actual | Status | Evidence | Related source |
|---|---|---|---|---|---|---|---|
| BR-01 | Resources | Invalid external URL rejected | 4xx validation/business rule | 422 `Resource URL must be a valid http:// or https:// web address.` | PASS | bad URL POST | `ResourceService.validateResourceUrl()` |
| BR-02 | Resources | Required fields validated | 400 with field errors | 400, 8 field errors | PASS | missing fields POST | `ResourceRequest` Bean Validation, `GlobalExceptionHandler` |
| BR-03 | Workflow | Unapproved resource not public | not in public catalog | before approval public search count 0; after approval present by id in /api/resources list | PASS | search before/after | `ResourceService.searchApprovedResources()` |
| BR-04 | Workflow | Contributor cannot self-approve/review own resource | 403/blocked | 403 on reviewer endpoint (role) | PARTIAL | role block verified; same-user reviewer-role self-review path not separately created | `ResourceService.reviewResource()` owner check + SecurityConfig |
| BR-05 | Bookmarks | Duplicate bookmark prevented | 409 | 409 `Resource is already bookmarked.` | PASS | two POSTs | `ResourceService.addBookmark()` |
| BR-06 | Enrollment | Duplicate enrollment prevented | 409 | 409 `You are already enrolled in this learning path.` | PASS | two enroll POSTs | `LearningPathService.enroll()` |
| BR-07 | Progress ownership | Only enrolled learner can update own progress | 403/blocked | Unauthenticated 401; other-role access blocked (403). Different enrolled learner ownership case not fully simulated | PARTIAL | 401/403 checks; service enforces ownership | `LearningPathService.updateStepProgress()` |
| BR-08 | Prerequisites/cycles | No circular/self prerequisites | 422/business rule | Not executed in this run | NOT TESTED | code has cycle checks | `LearningPathService.updatePrerequisite()/validateNoPrerequisiteCycle()` |
| BR-09 | Concurrency | No duplicate records under concurrent requests | no corruption/duplicates | Not executed (no concurrent load test run) | NOT TESTED | DB unique constraints exist for bookmarks/enrollments | V2 migration unique keys |

## 6) Database verification (read-only checks)

| ID | Module | Test description | Expected | Actual | Status | Evidence | Related source |
|---|---|---|---|---|---|---|---|
| DB-01 | DB connectivity | App/DB connected | UP | Health DB UP; MySQL queries succeeded | PASS | health + mysql select | `application.yml`, `HealthController` |
| DB-02 | Migrations | Flyway applied | V1-V3 present | flyway_schema_history shows V1,V2,V3 success | PASS | SQL query | `db/migration/V1__...V3__...` |
| DB-03 | Tables/entities | Core tables exist | required tables present | users/resources/paths/enrollments/bookmarks/progress_records/study_goals/tasks/sessions/ratings/experiences/notifications etc. present | PASS | `SHOW TABLES` | entities + migrations |
| DB-04 | Constraints/indexes | PK/FK/unique/indexes | present | users unique email+role index; resources indexes; bookmarks unique learner/resource; enrollments unique learner/path; FKs present | PASS | SHOW INDEX / information_schema | V1-V3 SQL, entities |
| DB-05 | Data persistence | Records persist | created records visible | created QA resource/bookmark/path/enrollment/progress visible in API/DB counts | PASS | API responses + report counts | repositories/services |
| DB-06 | Data safety | No existing data deleted/reset | existing data remains | no destructive SQL run; existing users/resources counts remained | PASS | read-only checks only | test procedure |

## 7) Modules not fully exercised in this run

| ID | Module | Test description | Expected | Actual | Status | Evidence | Related source |
|---|---|---|---|---|---|---|---|
| NT-01 | Learner UI flows | Full browser flow for search/filter/bookmark/progress/planner/AI/community | all work end-to-end | Not fully re-run in browser this session | NOT TESTED | routes/components exist; prior report claims browser pass | frontend learner pages |
| NT-02 | Contributor UI | Submit/edit/resubmit/path builder UI | works in browser | Not fully re-run | NOT TESTED | pages exist | contributor pages |
| NT-03 | Reviewer UI | Review queue/checklist/analytics/moderation UI | works in browser | Not fully re-run | NOT TESTED | pages exist | reviewer pages |
| NT-04 | Responsive/accessibility audit | 375/768/1024/1440 visual + keyboard + contrast audit | no layout/accessibility issues | Not re-run with screenshots in this session | NOT TESTED | responsive CSS exists; prior e2e evidence in checkpoint | `frontend/src/styles/theme.css` |
| NT-05 | Security penetration | SQLi/XSS/upload/security headers deep test | no vulnerabilities | Only basic authz/input validation checks performed | PARTIAL | parameterized JPA/Spring used; no deep pentest | controllers/services/security |

## 8) Additional verification (same day follow-up, real execution)

| ID | Module | Test description | Expected | Actual | Status | Evidence | Related source |
|---|---|---|---|---|---|---|---|
| AV-01 | Browser E2E | Learner dashboard login + navigation (dashboard/resources/bookmarks/paths/progress/planner/community/logout) | pages load, logout returns to login | All pages loaded; logout redirected to `/login` | PASS | Playwright+Chrome headless run (`/tmp/pw/e2e.mjs`) + screenshots `learner-dashboard-1440.png`, `learner-resources-1440.png`, `learner-bookmarks-1440.png`, `learner-paths-1440.png`, `learner-progress-1440.png`, `learner-planner-1440.png` | `frontend/src/App.jsx`, learner pages |
| AV-02 | Browser E2E | Contributor dashboard/resources/add-resource/learning-paths | pages load | All pages loaded | PASS | screenshots `contributor-dashboard-1440.png`, `contributor-resources-1440.png`; Playwright nav checks | contributor pages |
| AV-03 | Browser E2E | Reviewer dashboard/queue/review form/analytics | pages load; review form has checklist/decision controls | Queue opened, review form opened, controls detected (8), analytics loaded | PASS | screenshots `reviewer-dashboard-1440.png`, `reviewer-queue-1440.png`, `reviewer-review-form-1440.png`, `reviewer-analytics-1440.png` | reviewer pages |
| AV-04 | Search filters | All search filters/pagination/sort | API returns filtered/paged results | topic/language/difficulty/format/maxDuration/maxFileSize/lowBandwidth/hasCaptions/minRating/sort/pagination all returned 200 with expected filtered values | PASS | live API calls (`/api/resources?...`) recorded in terminal | `ResourceService.searchApprovedResources()` |
| AV-05 | Workflow | Change-request and resubmission | reviewer requests changes; contributor resubmits; reviewer approves | CHANGES_REQUESTED -> resubmit returned PENDING_REVIEW/unpublished -> APPROVED | PASS | resource id 18 live API flow | `ResourceService.reviewResource()/updateResource()` |
| AV-06 | Prerequisites | Prerequisite block, self/circular prevention | cannot complete locked step; self/circular rejected | completing step before prerequisite returned 422; self 422; circular 422; after completing prerequisite next step completed (100%) | PASS | clean path/prereq test (path 10, enrollment 8) | `LearningPathService.updatePrerequisite()/updateStepProgress()` |
| AV-07 | Ownership/authz | Unauthorized/role/ownership restrictions | blocked | unauth update 401; learner/contributor role-forbidden actions 403; other learner cannot update someone else's progress 403 | PASS | live API checks | `SecurityConfig`, service owner checks |
| AV-08 | Expired JWT | Expired token rejected | 401 | crafted expired JWT (same configured secret, exp in past) returned 401 | PASS | local script + `/api/auth/me` => 401 | `JwtService.isTokenValid()` |
| AV-09 | Concurrency | Duplicate bookmark/enrollment race | only one record stored | parallel bookmark requests returned 201+409; DB count 1. parallel enroll returned 201+409; DB count 1 | PASS | parallel curl + MySQL count queries | DB unique constraints + service checks |
| AV-10 | Security/input | SQLi/XSS/basic input safety | no SQL injection; input validated/handled safely | SQLi login payload returned 400 validation (not auth bypass); SQLi search returned 200 with 0 matches; XSS-like resource title stored as data (201) but React renders escaped by default (no script execution observed) | PASS (basic) | live API checks; React JSX escaping default | JPA parameterized queries, Bean Validation, React rendering |
| AV-11 | File upload | File upload security | N/A if not implemented | No file upload endpoint/feature found | MISSING (feature not present) | code search/manual inspection (resources use URL metadata, not file upload) | `ResourceRequest` has URL/metadata only |
| AV-12 | Frontend automated tests | Add/run simple critical tests | pass | Added Vitest+RTL tests for ProtectedRoute role/guest guard and Login form labels; `npm test` => 2 files, 4 tests PASS | PASS | `frontend/src/test/AuthGuard.test.jsx`, `LoginPage.test.jsx`, `npm test` output | `vitest.config.js` |
| AV-13 | Responsive | 375/768/1024/1440 | no major overflow | screenshots captured for landing/login/register and role dashboards; login page no horizontal overflow at 375/768/1024/1440 (scrollWidth-clientWidth=0) | PASS (visual smoke) | screenshots in `docs/screenshots/` | `theme.css`, pages |
| AV-14 | Accessibility smoke | keyboard navigation + form labels/contrast basics | labels/focus visible | Login/register inputs have labels (tested); keyboard Tab moved focus to interactive element; focus styles exist in CSS. Full screen-reader/contrast audit not completed | PARTIAL | Playwright DOM checks + `theme.css :focus-visible` | Login/Register pages, `theme.css` |
| AV-15 | Secrets/git history | no exposed secrets in tracked history | no tracked .env/keys | Tracked files show no `.env` secrets (`.env` gitignored); `git ls-files` contains only `.env.example`/templates; name-only history scan found no env/key files. Values were not displayed | PASS | `git ls-files`, `git log --name-only` scan | `.gitignore`, repo history |

## Bugs found / fixed
- **No product code bugs found in this follow-up.** Earlier Day 1 smoke-test failures (`15/35`) occurred because [scripts/day1-api-smoke.sh](../scripts/day1-api-smoke.sh) requested `role: "REVIEWER"` without a single-use invitation code. Under the current Reviewer invitation-code security policy, the backend rejects uninvited Reviewer registration with `422`.
- **Smoke test script updated ([scripts/day1-api-smoke.sh](../scripts/day1-api-smoke.sh)):** Updated learner registration to request `LEARNER` and added dedicated Reviewer invitation-code security checks (missing code -> `422`, invalid code -> `422`, valid single-use code via `scripts/issue-reviewer-invite.sh` -> `201` + `REVIEWER` RBAC, code reuse -> `422`).
- **Database migrated (`3307` -> `127.0.0.1:3306`):** All `22` tables, `41` foreign keys, `10` unique constraints, and Flyway `V1`–`V4` history migrated cleanly to MySQL `8.0.45` (`Local instance 3306`) while preserving `3307` untouched.

## 9) Latest Full Verification Run (Post-3306 Migration, 2026-12-18)

| Suite / Check | Command / Harness | Result | Notes |
|---|---|---|---|
| API & Reviewer Invitation Smoke | `./scripts/day1-api-smoke.sh` | **44 / 44 PASS** | Health, `LEARNER` registration, duplicate `409`, validation `400`, missing/invalid/valid/reused Reviewer invitation codes, JWT `/me`, `LEARNER`/`CONTRIBUTOR`/`REVIEWER` RBAC, OpenAPI `/v3/api-docs` |
| Backend Integration Tests | `cd backend && mvn test` | **26 / 26 PASS** | `AuthAndSecurityIntegrationTest` (`22`), `Day2CoreWorkflowIntegrationTest` (`2`), `Day3InnovationsIntegrationTest` (`2`); `0` failures, `0` errors, `0` skipped |
| Frontend Unit Tests & Build | `cd frontend && npm test && npm run build` | **6 / 6 PASS** + Build OK | Vitest (`AuthGuard.test.jsx` `3`, `RegisterPage.test.jsx` `2`, `LoginPage.test.jsx` `1`); Vite `vite build` transformed `735` modules |
| Headless Chrome E2E & Responsive | `node browser_verify.mjs` | **43 / 43 PASS** | `0` horizontal overflow (`320px`–`1920px`), `React` login, Learner reload, all 11 Learner + 6 Contributor + 6 Reviewer routes, PDF.js canvas render, AI Companion (`Offline Study Helper`), `0` JS exceptions, `0` HTTP `5xx` |
| MySQL `3306` Live Persistence | `mysql -h 127.0.0.1 -P 3306` | **PASS** | `22` tables, Flyway V0–V4 (`success=1`), live writes verified in `3306` while `3307` stayed untouched |

## Remaining Caveats
- **Optional external AI credentials:** With `AI_API_KEY` unset in local `.env`, AI Companion operates in transparent `Offline Study Helper` mode rather than live external LLM API calls.
- **Git / PR workflow:** Local changes remain uncommitted/unpushed pending explicit user approval.
