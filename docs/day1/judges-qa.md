# OpenPath — Evaluator & Judges Preparation Q&A Guide

Every answer below is grounded directly in the **actual OpenPath codebase** (`backend/`, `frontend/`, `database/`, `backend/src/main/resources/db/migration/`).  
To help third-year B.Tech CSE evaluators distinguish scope cleanly, each answer separates:
- **Official Requirement Scope** (directly from the TechForChange 2026 problem statement)
- **Additional Foundational Knowledge / Implementation Detail** (how we engineered it cleanly)

---

## 1. Problem Statement, Inclusive Education & SDG Alignment

### Q1. What problem does OpenPath solve, and why is a nonprofit learning network different from standard e-learning portals?
- **Official Requirement Scope:** Learners face language barriers, slow or intermittent internet, older/mobile devices, unclear accessibility support, and lack of structured guidance. OpenPath lets **Contributors** publish structured educational resources with language, level, format, duration, download size, and accessibility metadata; **Reviewers** verify metadata and accessibility; and **Learners** discover, bookmark, follow learning paths, and track progress (no live classes or high-stakes exams needed).
- **Foundational Knowledge:** Standard portals assume fast broadband, desktop screens, and English fluency. OpenPath applies **inclusive education** and **digital inclusion** principles—supporting low-bandwidth flags, explicit file sizes (`file_size_kb`), regional languages (Telugu, Hindi, English, etc.), offline metadata CSV export, and lightweight pages.

### Q2. How do SDG 4, SDG 10, the Five Ps, Leave No One Behind, and Equality vs Equity connect to OpenPath?
- **Official Requirement Scope:** OpenPath directly targets **SDG 4 (Quality Education)** and **SDG 10 (Reduced Inequalities)** guided by the principle **Leave No One Behind**.
- **Foundational Knowledge:**
  - **Equality vs Equity:** *Equality* gives every learner the exact same English 1080p video. *Equity* adapts access to each learner's barriers—providing Telugu tutorials, transcripts, low-bandwidth options (`lowBandwidthOnly=true`), and multilingual AI explanations so different learners can reach the same learning goal.
  - **Five Ps of Sustainable Development (People, Planet, Prosperity, Peace, Partnership):** OpenPath primarily serves **People** (inclusive skill access) and **Prosperity** (employability through structured learning) while operating as a **Partnership** network of Contributors, Reviewers, and Learners.
  - **Honest SDG Reporting (`AnalyticsReportService.java`):** We explicitly state (`AccessibilityReportResponse.sdgNote`) that platform view counts and step completions measure **catalog coverage and usage**, not guaranteed educational outcomes or reduced societal inequality.

---

## 2. Accessibility, WCAG & POUR Principles

### Q3. How does OpenPath apply WCAG and the POUR principles?
- **Official Requirement Scope:** Every resource submission includes a 6-item accessibility checklist (`Captions`, `Transcripts`, `Keyboard navigation`, `Alternative text for images`, `Readable colour contrast`, `Accessible document format`) supporting `YES`, `NO`, `NOT_APPLICABLE`, and `UNKNOWN`, and distinguishes contributor-reported flags from reviewer-verified checklists (`AccessibilityReview.java`).
- **Foundational Knowledge (POUR):**
  - **Perceivable:** Captions, transcripts, alt text, readable `#172B29` on `#FFFFFF` / `#FFFEE8` contrast, and chart summaries.
  - **Operable:** Keyboard-navigable menus (`Navbar.jsx`), skip-to-content link (`.op-skip-link`), visible `:focus-visible` outlines (`theme.css`), and touch-friendly buttons (`320px`–`1920px`).
  - **Understandable:** Plain labels, field-level validation (`GlobalExceptionHandler.java`), clear empty/loading states, and multilingual explanations in `PdfReaderWithAi.jsx`.
  - **Robust:** Semantic HTML landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), ARIA roles (`role="alert"`, `role="status"`, `aria-live="polite"`), and `@media (prefers-reduced-motion: reduce)`.
  - *Honesty safeguard:* We do not claim full WCAG AAA certification without external screen-reader audits; our checklist verifies resource metadata and our UI implements WCAG-aligned best practices.

### Q4. Why not treat `UNKNOWN` accessibility support as verified?
- **Official Requirement Scope:** In `ResourceService.reviewResource()`, Reviewers can mark checklist items as `YES`, `NO`, `NOT_APPLICABLE`, or `UNKNOWN`. `UNKNOWN` never sets the resource's verified support flag (`hasCaptions`, `keyboardNavigable`, etc.) to `true` (`ChecklistStatus.YES` is required to confirm support, and `metadataComplete = true` is required before `APPROVED`).

---

## 3. Roles, Six Mandatory Modules & Eight Official APIs

### Q5. Why retain exactly three roles (`LEARNER`, `CONTRIBUTOR`, `REVIEWER`) and block role selection during public registration?
- **Official Requirement Scope:** Only three primary roles exist. Public registration (`POST /api/auth/register`) creates `LEARNER` accounts only. `RegisterRequest` has no `role` field, and `AuthService.register()` explicitly assigns `Role.LEARNER`. Staff accounts (`CONTRIBUTOR`, `REVIEWER`) are provisioned via backend environment variables (`DemoAccountInitializer.java`).
- **Backend RBAC Enforcement:** Protected via `SecurityConfig.java` HTTP filter-chain rules AND `@PreAuthorize` controller annotations plus ownership checks (`resource.getContributor().getId().equals(contributor.getId())`, `enrollment.getLearner().getId().equals(learner.getId())`).

### Q6. Walk through all six mandatory functional modules and the eight official API endpoints.
1. **Resource Catalogue:** `POST /api/resources` (`CONTRIBUTOR`, `201`/`400`), `GET /api/resources?language=te&lowBandwidth=true&page=0` (Public or Auth, `200`/`400`), supports all 8 formats (`PDF`, `TEXT_TUTORIAL`, `BOOK`, `ARTICLE`, `VIDEO`, `AUDIO`, `WEBSITE`, `PRACTICE`) + ISO language mapping (`te`->`Telugu`, `hi`->`Hindi`, `en`->`English`).
2. **Accessibility Review:** `PATCH /api/resources/{id}/review` (`REVIEWER`, `200`/`403`/`422`) enforces 6-item checklist, blocks self-approval (`403`), sends `Notification` on approval or `CHANGES_REQUESTED`, and keeps `published = false` until approved.
3. **Personalized Discovery:** `GET /api/resources/recommendations` (`LEARNER`) ranks approved resources against `LearnerPreference` and explains *why* (`matchReasons`), plus suggests same-topic alternatives on `ResourceDetailPage.jsx`.
4. **Learning Paths:** `POST /api/learning-paths` (`CONTRIBUTOR`, `201`/`400`), `POST /api/learning-paths/{id}/enroll` (`LEARNER`, `201`/`409` duplicate check), `PATCH /api/enrollments/{id}/progress/{itemId}` (Enrolled `LEARNER`, `200`/`403`/`422`). Cycle detection walks upward in `LearningPathService.validateNoPrerequisiteCycle()` using a `Set<Long> visited` before saving.
5. **Progress, Bookmarks & Notifications:** `POST /api/resources/{id}/bookmarks` (`LEARNER`, `201`/`409` unique constraint `uk_bookmarks_learner_resource`), `GET /api/notifications`, `GET /api/preferences` / `PUT /api/preferences`. Viewing a resource increments `ResourceView` **only** and never auto-completes a step.
6. **SDG Analytics & Reporting:** `GET /api/reports/accessibility` & `/export` (`REVIEWER`, `200`/`403`) separates views from enrollments, starts, step completions, and path completions, with date/status/topic filters, metric definitions, and CSV export.

---

## 4. Security, Architecture & Software Engineering Foundations

### Q7. How do JWT, BCrypt, CORS, DTOs, and Global Exception Handling work together?
- **BCrypt:** `BCryptPasswordEncoder` hashes passwords with random salts in `AuthService.register()` and verifies login via `AuthenticationManager` without decrypting.
- **JWT (`JwtService.java`, `JwtAuthenticationFilter.java`):** Stateless HS256 token signed with `JWT_SECRET` (min 32+ chars from `.env`), expiring after `86400000` ms (`24h`). React stores `openpath_token` in `localStorage` and attaches `Authorization: Bearer <token>` in `axiosClient.js`.
- **CORS (`SecurityConfig.java`):** Strict origin allowlist read from `CORS_ALLOWED_ORIGINS` (e.g., `http://localhost:5173` locally, Railway Website URL in production). Trailing slashes are trimmed cleanly.
- **DTOs & Bean Validation:** Java `record` DTOs prevent exposing `passwordHash` or lazy Hibernate entities, while `@NotBlank`, `@Email`, `@Size`, `@Min`, `@Max` trigger `MethodArgumentNotValidException` -> `400` field errors in `GlobalExceptionHandler.java`.
- **HTTP Status Codes:** `200` OK, `201` Created, `400` Bad Request (validation), `401` Unauthorized (missing/expired/invalid JWT or bad login), `403` Forbidden (wrong role or non-owner), `404` Not Found, `409` Conflict (duplicate email/bookmark/enrollment/rating), `422` Unprocessable Entity (`BusinessRuleException` e.g. circular prerequisite, invalid dates, missing engagement), `500` Internal Server Error.

### Q8. Explain Layered Architecture, Dependency Injection (IoC), and SOLID Principles in OpenPath.
- **Layered Architecture:** `Controller` (HTTP/validation) -> `Service` (`@Transactional` business rules) -> `Repository` (Spring Data JPA / SQL) -> `MySQL`.
- **IoC & Constructor Injection:** Every controller and service uses constructor injection (`public ResourceController(ResourceService ..., CurrentUserService ...)`) so dependencies are immutable (`final`) and easy to unit/integration test.
- **SOLID Highlights:**
  - *Single Responsibility:* `AuthService`, `ResourceService`, `LearningPathService`, `StudyPlannerService`, `AiCompanionService`, `CommunityService`, `RatingAndModerationService`, and `AnalyticsReportService` each focus on one cohesive domain.
  - *Open/Closed:* `AiCompanionService` connects to any OpenAI-compatible HTTP endpoint (`AI_API_URL`, `AI_MODEL`) via `.env` without modifying Java code.
  - *Dependency Inversion:* Services depend on Spring Data `Repository` interfaces (`JpaRepository`) rather than concrete SQL drivers.

---

## 5. Database Design, Normalization, ACID, Flyway & MySQL Stability

### Q9. How is the 21-table MySQL schema structured, indexed, and migrated?
- **Normalization & Relationships:** Core 8 entities (`users`, `learning_resources`, `accessibility_reviews`, `learning_paths`, `path_items`, `enrollments`, `progress_records`, `bookmarks`) plus supporting tables (`study_goals`, `study_tasks`, `study_sessions`, `learner_preferences`, `notifications`, `resource_views`, `resource_ratings`, `learning_experiences`, `helpful_votes`, `experience_bookmarks`, `resource_reports`, `personal_notes`, `flyway_schema_history`) are normalized in **3NF** with explicit foreign keys.
- **Indexes & Unique Constraints:** Unique constraints prevent duplicates even under concurrent clicks: `uk_users_email`, `uk_bookmarks_learner_resource`, `uk_enrollments_learner_path`, `uk_progress_enrollment_item`, `uk_ratings_learner_resource`, `uk_tasks_recurrence_date`, `uk_helpful_user_exp`, `uk_exp_bookmark_user_exp`. Composite indexes like `idx_resources_status_published` and `idx_tasks_learner_date` keep queries fast.
- **Transactions & ACID:** Multi-step mutations (`reviewResource`, `updateStepProgress`, `adoptStudyPlan`, `deleteGoal`) use `@Transactional` so partial failures roll back atomically.
- **Flyway (`V1`, `V2`, `V3`):** Non-destructive SQL migrations combined with `spring.jpa.hibernate.ddl-auto: validate` verify entity/schema parity on every boot.

### Q10. Why did local MySQL `ERROR 1045` happen previously and how did we permanently fix it?
- Startup scripts (`start-local-mysql.sh`, `start-backend.sh`) do **not** alter passwords. Earlier manual/automated rotation updated MySQL `openpath_user` without matching a reverted `.env` and Workbench Keychain entry, plus macOS `localhost` resolves TCP to IPv6 `::1`. We permanently synchronized one stable 24-char password across `.env` and `'openpath_user'@'127.0.0.1'`, `'openpath_user'@'localhost'`, and `'openpath_user'@'::1'`, keeping cloud secrets completely separate in `.env.railway.local`.

---

## 6. Innovations (Study Planner, AI Companion & Community)

### Q11. How do Learning Paths and Study Planner stay separate yet connected?
- `LearningPath` defines **what** to learn and in what order (`stepOrder`, `prerequisiteItem`).
- `StudyGoal`, `StudyTask`, and `StudySession` define **when and how long** to study (`plannedMinutes` vs actual logged `durationMinutes` in `study_sessions`). A `StudyGoal` can optionally link to a `learningPathId`, and tasks can link to `resourceId` / `pathItemId`.
- Recurring tasks require `recurrenceEndDate` (`<= 90` days), enforce `uk_tasks_recurrence_date`, and block rescheduling past `recurrenceEndDate`.

### Q12. How does the Context-Aware AI Companion stay private, copyright-safe, and honest?
- `PdfReaderWithAi.jsx` extracts only the **current page's text** via PDF.js (`page.getTextContent()`) and optional highlighted `selectedText`, plus up to the last 6 conversation turns (`history`).
- `AI_API_KEY` stays strictly in Spring Boot (`AiCompanionService.java`). If unset or unreachable, `liveAi = false` and an explicit `"Offline Study Helper"` badge & disclaimer are displayed so mock/local guidance is never disguised as a live LLM.

---

## 7. Deployment Architecture & Live Code Modification Questions

### Q13. Explain the Git, GitHub, and Railway deployment architecture.
- **Git & GitHub:** `.gitignore` excludes `.env`, `.env.*.local`, `node_modules/`, `backend/target/`, and `database/backups/`. Clean incremental commits preserve full project history without force-pushing.
- **Railway 3-Service Cloud Architecture:**
  1. **Railway Website (`frontend/`):** Static CDN serving Vite `dist/` with `Fallback File: index.html` (prevents 404s on React Router page refresh) and `VITE_API_BASE_URL` pointing to the backend URL.
  2. **Railway Docker Service (`backend/Dockerfile`):** Java 17 multi-stage build binding `${PORT}` (`server.port: ${PORT:${SERVER_PORT:8080}}`) with `/api/health` healthcheck and strict `CORS_ALLOWED_ORIGINS`.
  3. **Railway MySQL:** Persistent cloud DB connected over **private internal networking** (`${{MySQL.MYSQLHOST}}`) using dedicated least-privilege user `openpath_app` (`database/04_railway_dedicated_user.sql`).

### Q14. Likely Live Code Modification Questions Evaluators May Ask
1. **"Add a new filter (e.g., max 15-minute duration quick chip) on Explore Resources."**
   - Update `ExploreResourcesPage.jsx` filter state (`maxDuration: '15'`) and call `loadCatalog()` — `ResourceController` & `LearningResourceRepository.searchApprovedResources` already support `maxDuration`!
2. **"Change the default study reminder time from `19:00` to `20:00`."**
   - Update `"19:00"` in `StudyPlannerService.java`, `LearnerPreferenceService.java`, and `TaskManagerPage.jsx` / `PreferencesPage.jsx`.
3. **"Add a new quick AI button (e.g., '5-word keywords')."**
   - Add an entry to `QUICK_ACTIONS` in `PdfReaderWithAi.jsx` and add a matching `case` inside `AiCompanionService.buildTransparentOfflineHelperResponse()`.
4. **"Block resources over 50 MB on submission."**
   - Check `@Max` validation on `ResourceRequest.fileSizeKb()` (51200 KB) and `AddResourcePage.jsx`.
