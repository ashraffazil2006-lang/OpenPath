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

> **Honest Impact Note:** OpenPath tracks platform usage metrics separately from learning completion (`AnalyticsReportService.java`) and never claims improved educational achievement or reduced societal inequality solely from software access.

---

## 3. Proposed Solution (Implemented Across Day 1, Day 2 & Day 3)

OpenPath combines **verified accessibility metadata**, **structured learning paths**, **personalized study schedules**, and **multilingual study support**:

1. **Role-Driven Ecosystem (3 Primary Roles)**
   - **Learner:** Registers publicly (`POST /api/auth/register`), configures language/accessibility/reminder preferences, discovers verified resources, bookmarks materials, enrolls in learning paths, tracks step-by-step progress, manages 30-day study goals and recurring tasks, uses the context-aware PDF.js AI Companion, rates resources, and shares or adopts community study plans.
   - **Content Contributor:** Submits resources with full metadata (format, language, level, duration, file size, low-bandwidth flag, accessibility flags), edits/resubmits when reviewers request corrections, builds ordered learning paths with cycle-checked prerequisites, and views learner ratings.
   - **Content Reviewer:** Audits submissions via the 6-item accessibility checklist before publishing (`published = true`), approves or requests corrections, views SDG 4 & SDG 10 analytics with CSV export, and moderates reported content.

2. **Quality-Gated Content Workflow**
   - Submissions start as `PENDING_REVIEW` (`published = false`) and never appear to learners until an independent Reviewer verifies metadata and accessibility (`Contributor` self-approval is blocked with `403 Forbidden`).

3. **Full-Stack Architecture (`Spring Boot 3.5` + `MySQL` + `Flyway` + `React 19` + `Vite`)**
   - **Backend & Database:** 20 domain tables + `flyway_schema_history` (`21` MySQL tables managed by Flyway `V1`–`V3`), BCrypt password hashing, stateless HS256 JWT authentication, strict CORS allowlist, Jakarta Bean Validation, `GlobalExceptionHandler`, Swagger UI (`/swagger-ui.html`), and Docker/Railway deployment configuration.
   - **Frontend (`theme.css`):** Responsive White (`#FFFFFF`), Cream (`#FFFEE8`), and Deep Teal (`#0E4F4A`) interface tested across `320px`–`1920px`, featuring Recharts dashboards, PDF.js reader + AI Companion sidebar/collapsible mobile panel, and accessible forms/navigation.
