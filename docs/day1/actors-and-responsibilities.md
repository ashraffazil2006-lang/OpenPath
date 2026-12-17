# Actors and Responsibilities

OpenPath has **three primary roles** defined in `backend/src/main/java/com/openpath/enums/Role.java`:

```java
public enum Role {
    LEARNER,
    CONTRIBUTOR,
    REVIEWER
}
```

Each role has a dedicated dashboard route in the React frontend and strict server-side authorization (`@PreAuthorize`) in Spring Boot.

---

## 1. Learner (`LEARNER`)

**Goal:** Find accessible educational resources matching their language, bandwidth, and level, and progress through structured learning paths at their own pace.

- **How Account is Created:**
  - Self-registration via the public `/register` page (`POST /api/auth/register`).
  - `AuthService.register()` ignores any role field in the request and always sets `Role.LEARNER` on the server.
- **Implemented Capabilities:**
  - Register with name, email, password, and `preferredLanguage` (defaults to `English` if omitted), sign in (`POST /api/auth/login`), and manage learning/accessibility/reminder preferences (`/api/preferences`).
  - Discover verified resources via search, filters (`language=te`, `lowBandwidth=true`, difficulty, format, duration, size, accessibility flags), personalized recommendations (`matchReasons`), and offline CSV metadata download.
  - Read PDFs in PDF.js, ask the context-aware AI Companion in English/Telugu/Hindi/etc., save personal study notes, and bookmark resources (`uk_bookmarks_learner_resource`).
  - Enroll in learning paths, complete ordered steps (respecting prerequisites), create/edit/delete study goals, manage recurring tasks & calendar, log actual study sessions, view 7 real-data graphs, rate resources, and share/adopt community plans.

---

## 2. Content Contributor (`CONTRIBUTOR`)

**Goal:** Submit high-quality educational resources with complete accessibility metadata and organize approved resources into ordered learning paths.

- **How Account is Created:**
  - Cannot be created via public sign-up.
  - Provisioned securely at startup by `DemoAccountInitializer` from environment variables (`DEMO_CONTRIBUTOR_EMAIL`, `DEMO_CONTRIBUTOR_PASSWORD`).
- **Implemented Capabilities:**
  - Submit resources (`POST /api/resources`) with format, topic, language, level, duration, file size, low-bandwidth flag, license, and contributor-reported accessibility metadata.
  - Track submission statuses (`PENDING_REVIEW`, `CHANGES_REQUESTED`, `APPROVED`, `REJECTED`), receive reviewer feedback notifications, and edit/resubmit (`PUT /api/resources/{id}`).
  - Build ordered learning paths (`POST /api/learning-paths`, `/items`, `/prerequisite`) with cycle detection, and inspect learner ratings on owned resources (`/api/contributor/ratings`).

---

## 3. Content Reviewer (`REVIEWER`)

**Goal:** Protect content quality and accessibility by auditing every submitted resource before learners can discover it.

- **How Account is Created:**
  - Cannot be created via public sign-up.
  - Provisioned securely at startup by `DemoAccountInitializer` from environment variables (`DEMO_REVIEWER_EMAIL`, `DEMO_REVIEWER_PASSWORD`).
- **Implemented Capabilities:**
  - Inspect pending and filtered queues (`/api/reviews/pending`, `/api/reviews/queue`) for metadata completeness.
  - Complete the 6-item accessibility checklist (`YES`, `NO`, `NOT_APPLICABLE`, `UNKNOWN`) and approve (`published = true`), request corrections, or reject (`PATCH /api/resources/{id}/review`). Self-review is blocked (`403`).
  - Access SDG 4 & SDG 10 analytics (`/api/reports/accessibility`, `/export` CSV) with date/status/topic filters and moderate reported ratings/experiences (`/api/moderation/reports`).

---

## Role Access Matrix (Verified)

| Endpoint / Route | Anonymous | `LEARNER` | `CONTRIBUTOR` | `REVIEWER` |
| --- | --- | --- | --- | --- |
| `GET /api/health` | `200 OK` | `200 OK` | `200 OK` | `200 OK` |
| `POST /api/auth/register` | `201 Created` | `201 Created` | `201 Created` | `201 Created` |
| `POST /api/auth/login` | `200 OK` | `200 OK` | `200 OK` | `200 OK` |
| `GET /api/auth/me` | `401` | `200 OK` | `200 OK` | `200 OK` |
| `GET /api/test/authenticated` | `401` | `200 OK` | `200 OK` | `200 OK` |
| `GET /api/test/learner` | `401` | `200 OK` | `403 Forbidden` | `403 Forbidden` |
| `GET /api/test/contributor` | `401` | `403 Forbidden` | `200 OK` | `403 Forbidden` |
| `GET /api/test/reviewer` | `401` | `403 Forbidden` | `403 Forbidden` | `200 OK` |
| `/dashboard/learner` (React) | Redirect `/login` | Allowed | Redirect own dashboard | Redirect own dashboard |
| `/dashboard/contributor` (React) | Redirect `/login` | Redirect own dashboard | Allowed | Redirect own dashboard |
| `/dashboard/reviewer` (React) | Redirect `/login` | Redirect own dashboard | Redirect own dashboard | Allowed |
