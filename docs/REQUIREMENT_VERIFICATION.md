# OpenPath – Requirement Verification

Status meanings: **PASS** = executed and met. **PARTIAL** = some evidence passed but not fully exercised. **MISSING** = required by prompt but not implemented/found. **NOT TESTED** = present/unknown but not executed in this run.

## Core hackathon requirements

| ID | Requirement | Status | Evidence (this run) | Notes / file |
|---|---|---|---|---|
| RQ-01 | App starts (MySQL, Spring Boot, React) and connects | PASS | MySQL 3307 listening, backend 8080 health UP, frontend 5173 HTTP 200 | `application.yml`, `.env`, health endpoint |
| RQ-02 | Swagger/OpenAPI available | PASS | `/v3/api-docs` HTTP 200, 59 paths | `OpenApiConfig.java` |
| RQ-03 | User registration/login/JWT/protected routes | PASS | register/login/me/401/403 checks passed | `AuthController`, `SecurityConfig`, `JwtService` |
| RQ-04 | Role-based access (Learner/Contributor/Reviewer) | PASS | role endpoint matrix + forbidden checks passed | `SecurityConfig`, controllers `@PreAuthorize` |
| RQ-05 | Learner resource discovery + filters + pagination | PASS (API) | `/api/resources` supports q/topic/language/difficulty/format/maxDuration/maxFileSize/lowBandwidth/accessibility/minRating/sort/page/size; search returned paged content | `ResourceController`, `ResourceService.searchApprovedResources()` |
| RQ-06 | Bookmarks add/remove | PASS (API) | add bookmark 201, duplicate 409, delete endpoint exists | `ResourceController` POST/DELETE `/bookmarks` |
| RQ-07 | Learning path enrollment + progress | PASS (API) | create path 201, enroll 201, duplicate 409, progress PATCH 200 to COMPLETED | `LearningPathService` |
| RQ-08 | Contributor submit resource + validation + invalid URL | PASS | create 201, missing fields 400, invalid URL 422 | `ResourceRequest`, `ResourceService.validateResourceUrl()` |
| RQ-09 | Reviewer queue/review/checklist/approve | PASS (API) | pending queue endpoint 200; review PATCH approved with checklist payload | `ReviewQueueController`, `AccessibilityReviewRequest` |
| RQ-10 | Unapproved resources not public | PASS | pending resource absent from public search; approved visible | `ResourceService` published-only search |
| RQ-11 | Reports + export + SDG metrics | PASS (API) | `/api/reports/accessibility` 200 JSON; `/export` 200 CSV | `ReportController`, `AnalyticsReportService` |
| RQ-12 | Study planner/goals/tasks/sessions | PASS (API smoke) | create goal 201, create task 201, reschedule guard 422, session 201, analytics 200, delete goal 200 | `StudyPlannerController/Service` |
| RQ-13 | AI companion multilingual + transparent offline fallback | PASS (offline mode) | `/api/ai/ask` returned answer with `liveAi:false`, modeLabel “Offline Study Helper (No AI_API_KEY configured)” | `AiCompanionService`; no AI_API_KEY configured |
| RQ-14 | PDF reader + AI panel | PARTIAL (code present) | PDF.js + AI panel implemented (`PdfReaderWithAi.jsx` uses pdfjs-dist, asks AI, saves notes). API AI endpoint tested (offline fallback). Full browser PDF interaction not re-run. | `frontend/src/components/PdfReaderWithAi.jsx`, `/api/ai/ask` |
| RQ-15 | Community tips/ratings/moderation/reporting | PARTIAL (code/API present) | endpoints exist and community list API returned 200. Not fully exercised end-to-end in browser for post/rate/report/moderate flows. | `CommunityController`, `RatingAndModerationController` |
| RQ-16 | Reminders/notifications | PARTIAL | notifications/unread-count/preferences APIs returned 200. Full reminder scheduler/browser notification UX not executed end-to-end. | `PreferenceAndNotificationController`, `NotificationService` |
| RQ-17 | Frontend responsive/accessible audit (375/768/1024/1440) | PASS (smoke) / PARTIAL (full audit) | Screenshots captured at 375/768/1024/1440 for public and authenticated dashboards; no major horizontal overflow detected on login at all sizes. Keyboard focus moves and form labels verified on login/register. Full screen-reader/contrast audit still partial. | `docs/screenshots/*`, Playwright checks, `theme.css` |
| RQ-18 | Security deep test (SQLi/XSS/secrets/history) | PASS (basic) / PARTIAL (deep) | Expired JWT rejected (401). SQLi login payload did not bypass auth (400 validation); SQLi-style search returned safe result. XSS payload stored as data but React escapes by default. No tracked .env secrets found; git history name-scan showed no env/key files. No deep pentest/upload scan. | `JwtService`, `SecurityConfig`, API tests, `.gitignore` |
| RQ-19 | Automated tests added for missing critical workflows | PASS (basic frontend) | Existing backend tests pass (21). Added simple frontend Vitest+RTL tests for ProtectedRoute role/guest guard and Login form accessibility; 4 tests PASS. | `frontend/src/test/*`, `frontend/vitest.config.js` |
| RQ-20 | Git branches and pull requests | MISSING evidence (local) | Local git shows only `main` and `origin/main`, no merge commits/PR metadata. No PRs fabricated. | `git branch -a`, `git log --oneline` |

## Mandatory rule checks

| Rule | Status | Evidence |
|---|---|---|
| Resources cannot be published without review/approval | PASS | New resource created as PENDING_REVIEW/published false; became approved after reviewer PATCH |
| Invalid external URL rejected | PASS | 422 for `not-a-url` |
| No ownership claim over external links | PARTIAL | Resource stores external URL/reference only; no ownership-transfer/copying logic found. Full UI copy audit not completed. |
| Only enrolled learner can update own progress | PASS | Other learner received 403 "You can only update progress for your own enrollment"; enrolled learner succeeded. |
| No circular/self prereqs | PASS | Self prerequisite returned 422; circular prerequisite returned 422. Prerequisite block before completion returned 422. |
| Duplicate bookmark/enrollment prevented | PASS | both returned 409 |
| Views/starts/completions recorded separately | PASS (code+DB schema) | `resource_views` table exists; enrollments/progress records separate; report includes views/starts/completions fields |
| Concurrent duplicate protection | PASS (basic race) | Parallel bookmark requests => one 201/one 409, DB count 1. Parallel enroll requests => one 201/one 409, DB count 1. |
