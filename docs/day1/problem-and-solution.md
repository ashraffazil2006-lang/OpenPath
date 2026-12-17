# Problem Definition and Proposed Solution

## 1. Project Overview

**OpenPath** (*"Your Goals. Your Pace. Your Path."*) is an Inclusive Learning Access Platform designed to help learners discover educational resources that fit their language, internet bandwidth, prior knowledge level, and accessibility needs, and then follow structured learning paths at their own pace.

---

## 2. Problem Definition

Educational content is widely available online, yet access remains unequal. Many motivated learners stop learning not because they lack ability, but because existing platforms fail to match real-world constraints:

1. **Language Barriers**
   - Most technical and foundational learning materials are published only in English or without clear language tags.
   - Learners who study better in regional languages (such as Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, etc.) struggle to filter and discover suitable content.

2. **Poor or Limited Connectivity**
   - Heavy video streams and media-rich portals consume large amounts of data and fail on slow, unstable, or low-bandwidth connections.
   - Platforms rarely indicate file size, duration, or whether a resource works well on low bandwidth before the learner clicks it.

3. **Different Starting Knowledge Levels**
   - Learners enter with different backgrounds (beginner, intermediate, advanced), yet many portals present unorganized links without prerequisites or a step-by-step path.

4. **Accessibility Gaps & Missing Metadata**
   - Captions, transcripts, screen-reader-friendly documents, and readable formats are often missing or unverified.
   - Without a quality review gate, learners waste time opening broken or inaccessible links.

### Alignment with UN Sustainable Development Goals (SDGs)

- **SDG 4 — Quality Education:** Making quality learning materials discoverable by language, level, and bandwidth.
- **SDG 10 — Reduced Inequalities:** Requiring explicit accessibility metadata and verification so learners with diverse abilities, languages, and connectivity are included.

> **Honest Day 1 Note:** Day 1 builds the secure identity, database, and role-based foundation. Impact metrics will only be measured after Day 2 resource and progress features collect real usage data.

---

## 3. Proposed Solution

OpenPath solves these problems by combining **verified accessibility metadata**, **structured learning paths**, and **role-based separation of responsibilities**:

1. **Role-Driven Ecosystem (3 Primary Roles)**
   - **Learner:** Registers publicly, sets a preferred language, discovers accessible resources (Day 2), enrolls in learning paths (Day 2), and tracks step-by-step progress (Day 2).
   - **Content Contributor:** Submits educational resources with full metadata (language, level, format, duration, file size, low-bandwidth flag, accessibility flags), builds ordered learning paths (Day 2), and fixes resources when reviewers request corrections.
   - **Content Reviewer:** Audits submitted resources using an accessibility verification checklist before publishing (Day 2), approves or requests corrections, and views learning-access analytics (Day 2).

2. **Quality-Gated Content Workflow (Planned for Day 2)**
   - Resources are **not** shown directly to learners upon submission.
   - Every resource passes through a reviewer accessibility check first so learners can trust what they discover.

3. **Day 1 Foundation (Implemented & Verified Today)**
   - **Backend (`Spring Boot 3.5` + `MySQL` + `JWT`):**
     - `users` table in MySQL (`openpath_db`) with BCrypt password hashing and unique normalized email.
     - Public learner registration (`POST /api/auth/register`) that always forces `Role.LEARNER` on the server.
     - Stateless JWT login (`POST /api/auth/login`) and profile verification (`GET /api/auth/me`).
     - Method-level role-based access control (`@PreAuthorize`) verified via `/api/test/learner`, `/api/test/contributor`, `/api/test/reviewer`, and `/api/test/authenticated`.
     - Health check (`GET /api/health`) verifying both API and MySQL (`SELECT 1`), plus OpenAPI / Swagger UI (`/swagger-ui.html`).
   - **Frontend (`React 19` + `Vite` + `Bootstrap 5` + `theme.css`):**
     - Responsive, accessible landing page explaining the problem, solution, roles, workflow, and SDG alignment.
     - Registration and Login pages with client-side + server-side field validation, password visibility toggle, and ARIA error feedback.
     - Protected role-specific dashboards (`/dashboard/learner`, `/dashboard/contributor`, `/dashboard/reviewer`) showing real Day 1 user profile data, live `RoleAccessCheck` endpoint verification, and clearly labeled Day 2 placeholder cards (no fake data).
