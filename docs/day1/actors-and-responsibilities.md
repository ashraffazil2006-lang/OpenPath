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
- **Day 1 Implemented Capabilities:**
  - Register with name, email, password, and `preferredLanguage` (defaults to `English` if omitted).
  - Sign in (`POST /api/auth/login`) and receive a signed JWT.
  - View verified profile (`GET /api/auth/me`) and access `/dashboard/learner`.
  - Test live RBAC via `GET /api/test/learner` (`200 OK`) and confirm `403 Forbidden` on `/api/test/contributor` and `/api/test/reviewer`.
- **Planned Day 2 Capabilities:**
  - Search and filter published resources by topic, language, knowledge level, format, and low-bandwidth friendliness.
  - Bookmark resources and enroll in structured learning paths.
  - Mark completed steps and track personal learning progress.

---

## 2. Content Contributor (`CONTRIBUTOR`)

**Goal:** Submit high-quality educational resources with complete accessibility metadata and organize approved resources into ordered learning paths.

- **How Account is Created:**
  - Cannot be created via public sign-up.
  - Provisioned securely at startup by `DemoAccountInitializer` from environment variables (`DEMO_CONTRIBUTOR_EMAIL`, `DEMO_CONTRIBUTOR_PASSWORD`) for Day 1 demonstrations.
- **Day 1 Implemented Capabilities:**
  - Sign in (`POST /api/auth/login`) and receive a JWT with `role = CONTRIBUTOR`.
  - Access `/dashboard/contributor` (blocked for Learner and Reviewer accounts).
  - Test live RBAC via `GET /api/test/contributor` (`200 OK`) and confirm `403 Forbidden` on `/api/test/learner` and `/api/test/reviewer`.
- **Planned Day 2 Capabilities:**
  - Submit resources with title, topic, language, level, format, duration, file size, URL, low-bandwidth flag, and accessibility notes (captions/transcripts/screen-reader support).
  - Build ordered learning paths with prerequisites (preventing circular dependencies).
  - View reviewer feedback and revise resources marked for correction.

---

## 3. Content Reviewer (`REVIEWER`)

**Goal:** Protect content quality and accessibility by auditing every submitted resource before learners can discover it.

- **How Account is Created:**
  - Cannot be created via public sign-up.
  - Provisioned securely at startup by `DemoAccountInitializer` from environment variables (`DEMO_REVIEWER_EMAIL`, `DEMO_REVIEWER_PASSWORD`) for Day 1 demonstrations.
- **Day 1 Implemented Capabilities:**
  - Sign in (`POST /api/auth/login`) and receive a JWT with `role = REVIEWER`.
  - Access `/dashboard/reviewer` (blocked for Learner and Contributor accounts).
  - Test live RBAC via `GET /api/test/reviewer` (`200 OK`) and confirm `403 Forbidden` on `/api/test/learner` and `/api/test/contributor`.
- **Planned Day 2 Capabilities:**
  - Inspect pending submissions in the review queue for metadata completeness.
  - Complete a structured accessibility verification checklist.
  - Approve resources for publishing or request corrections with clear feedback.
  - View learning-access analytics (separating resource views from actual step completions).

---

## Role Access Matrix (Day 1 Verified)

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
