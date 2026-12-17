# OpenPath Complete REST API Reference

Base URL (local development): `http://localhost:8080`
Interactive Swagger UI: `http://localhost:8080/swagger-ui.html`
OpenAPI JSON: `http://localhost:8080/v3/api-docs`

All error responses use `ApiError` JSON (`400` Validation, `401` Unauthorized, `403` Forbidden, `404` Not Found, `409` Conflict, `422` Business Rule Violation, `500` Internal Server Error).

---

## 1. Health & Authentication (`HealthController`, `AuthController`, `RoleTestController`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Runs `SELECT 1` on MySQL and returns API + DB status (`200` / `503`). |
| `POST` | `/api/auth/register` | Public | Creates a `LEARNER` account (`201`, `400`, `409`). Server ignores any client role field. |
| `POST` | `/api/auth/login` | Public | Returns signed HS256 JWT + `UserResponse` (`200`, `401`). |
| `GET` | `/api/auth/me` | Bearer JWT | Returns current authenticated user profile (`200`, `401`). |
| `GET` | `/api/test/{authenticated\|learner\|contributor\|reviewer}` | Role-based | Live RBAC verification endpoints (`200` / `403`). |

---

## 2. Resource Catalogue & Accessibility Review (`ResourceController`, `ReviewQueueController`, `BookmarkController`)

| Method | Endpoint | Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/resources` | `CONTRIBUTOR` | Submit resource with metadata & accessibility flags (`201`, `status=PENDING_REVIEW`, `published=false`). |
| `PUT` | `/api/resources/{id}` | `CONTRIBUTOR` (Owner) | Edit and resubmit resource (`status=PENDING_REVIEW`, `published=false`). |
| `GET` | `/api/resources/mine` | `CONTRIBUTOR` | List contributor's own submissions. |
| `GET` | `/api/resources` | Public or Auth | Search, filter (`q`, `topic`, `language` incl. `te`/`hi`/`en`, `difficulty`, `format`, `maxDuration`, `maxFileSizeKb`, `lowBandwidth` / `lowBandwidthOnly`, `requireCaptions`, `requireTranscripts`, `requireKeyboardNav`, `minRating`), sort, and paginate approved resources. |
| `GET` | `/api/resources/recommendations` | `LEARNER` | Rule-based personalized recommendations with explicit match reasons. |
| `GET` | `/api/resources/{id}` | Authenticated | View resource detail, latest reviewer audit, alternative resources, and record a view event. |
| `PATCH` | `/api/resources/{id}/review` | `REVIEWER` | Submit 6-item accessibility checklist + decision (`APPROVED` / `CHANGES_REQUESTED` / `REJECTED`). Blocks self-review (`403`) and incomplete metadata approval (`422`). |
| `GET` | `/api/resources/{id}/reviews` | Authenticated | View accessibility review history. |
| `GET` | `/api/reviews/pending` & `/api/reviews/queue` | `REVIEWER` | Inspect pending and filtered review queues. |
| `POST` / `DELETE` | `/api/resources/{id}/bookmarks` | `LEARNER` | Add (`201` / `409` duplicate) or remove (`200`) bookmark. |
| `GET` | `/api/bookmarks` | `LEARNER` | List bookmarked resources. |

---

## 3. Learning Paths & Progress (`LearningPathController`, `EnrollmentController`)

| Method | Endpoint | Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/learning-paths` | `CONTRIBUTOR` | Create structured learning path (`201`). |
| `GET` | `/api/learning-paths` & `/api/learning-paths/{id}` | Authenticated | List or view learning paths & ordered steps. |
| `GET` | `/api/learning-paths/mine` | `CONTRIBUTOR` | List contributor's created paths. |
| `POST` | `/api/learning-paths/{id}/items` | `CONTRIBUTOR` (Owner) | Add ordered approved resource step (`422` if unapproved or cross-path prerequisite). |
| `PATCH` | `/api/learning-paths/{id}/items/{itemId}/prerequisite` | `CONTRIBUTOR` (Owner) | Update prerequisite (`422` on self-link or cycle). |
| `DELETE` | `/api/learning-paths/{id}/items/{itemId}` | `CONTRIBUTOR` (Owner) | Delete step (`422` if another step depends on it). |
| `POST` | `/api/learning-paths/{id}/enroll` | `LEARNER` | Enroll in learning path (`201`, `409` duplicate). |
| `GET` | `/api/enrollments/me` & `/api/enrollments/{id}` | `LEARNER` (Owner) | View enrollment & step completion status. |
| `PATCH` | `/api/enrollments/{id}/progress/{itemId}` | `LEARNER` (Owner) | Complete/uncomplete step (`403` non-owner, `422` missing prerequisite). |

---

## 4. Study Planner, Analytics, Preferences & Notifications (`StudyPlannerController`, `PreferenceAndNotificationController`)

| Method | Endpoint | Role | Description |
| --- | --- | --- | --- |
| `POST` / `GET` / `PUT` / `DELETE` | `/api/study-planner/goals`, `/goals/{id}` | `LEARNER` (Owner) | Create, list, edit, and delete study goals and daily allocation. |
| `POST` / `GET` | `/api/study-planner/tasks` | `LEARNER` | Create single/recurring tasks (bounded by end date) & list tasks. |
| `PUT` / `DELETE` | `/api/study-planner/tasks/{id}` | `LEARNER` (Owner) | Edit or delete owned study task. |
| `PATCH` | `/api/study-planner/tasks/{id}/status` | `LEARNER` (Owner) | Toggle `PENDING` / `COMPLETED` / `MISSED`. |
| `PATCH` | `/api/study-planner/tasks/{id}/reschedule` | `LEARNER` (Owner) | Reschedule incomplete task (`422` past recurrence end date). |
| `POST` / `GET` | `/api/study-planner/sessions` | `LEARNER` | Log or list actual study sessions (kept separate from planned time). |
| `GET` | `/api/study-planner/analytics` | `LEARNER` | Real-database KPIs and 7 chart datasets for Learner Dashboard. |
| `GET` / `PUT` | `/api/preferences` | `LEARNER` | Read/update language, format, accessibility, and reminder preferences. |
| `GET` / `PATCH` | `/api/notifications` & `/read`, `/read-all` | Authenticated | Read and mark notifications read. |

---

## 5. AI Companion, Notes, Ratings, Community & Reviewer Reports

| Method | Endpoint | Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/ai/ask` | `LEARNER` | Context-aware AI Companion (uses `AI_API_KEY` on backend or transparent local study helper). |
| `POST` / `GET` / `DELETE` | `/api/notes`, `/api/notes/{id}` | `LEARNER` | Save, list, and delete personal study notes. |
| `POST` / `GET` | `/api/resources/{id}/ratings` | `LEARNER` (POST) / Auth (GET) | Submit/edit multi-criteria rating (`422` without engagement) or list reviews. |
| `GET` | `/api/contributor/ratings` | `CONTRIBUTOR` | View learner ratings on owned resources. |
| `GET` / `POST` | `/api/community/experiences` | Auth / `LEARNER` | Search or share peer learning experiences. |
| `POST` | `/api/community/experiences/{id}/{helpful\|bookmark\|adopt}` | `LEARNER` | Toggle helpful/bookmark or **Use This Study Plan** into Study Planner. |
| `POST` | `/api/reports` | Authenticated | Report inappropriate rating, experience, or resource. |
| `GET` / `PATCH` | `/api/moderation/reports`, `/api/moderation/reports/{id}` | `REVIEWER` | Review and dismiss/hide reported content. |
| `GET` | `/api/reports/accessibility` & `/export` | `REVIEWER` | Filtered SDG 4 & SDG 10 analytics JSON and CSV download. |
