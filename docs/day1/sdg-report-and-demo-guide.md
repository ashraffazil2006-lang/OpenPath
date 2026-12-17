# SDG 4 & SDG 10 Report and Final Demonstration Guide

## 1. SDG Alignment Report (Grounded in Actual Code)

OpenPath aligns with two United Nations Sustainable Development Goals:

- **SDG 4 — Quality Education:** Helping learners discover quality educational materials tailored to their language, prior knowledge level, and available bandwidth, and guiding them through structured learning paths (`LearningPath`, `PathItem`, `Enrollment`, `Progress`) plus personal study schedules (`StudyGoal`, `StudyTask`, `StudySession`).
- **SDG 10 — Reduced Inequalities:** Requiring explicit accessibility metadata (`hasCaptions`, `hasTranscript`, `keyboardNavigable`, `altTextProvided`, `readableContrast`, `accessibleFormat`, `lowBandwidthFriendly`) and independent Content Reviewer verification (`AccessibilityReview` with `YES` / `NO` / `NOT_APPLICABLE` / `UNKNOWN`) before any resource can be published (`published = true`).

### Honest Measurement Safeguard
In `AnalyticsReportService.java` and `ReviewerAnalyticsPage.jsx`:
- **Resource Views (`resource_views`)** are tracked and reported **separately** from **Learning-Path Enrollments (`enrollments`)**, **Learning-Path Starts (`progressPercentage > 0`)**, **Completed Learning Steps (`progress_records`)**, and **Completed Learning Paths (`status = COMPLETED`)**.
- As stated directly in `AccessibilityReportResponse.sdgNote`, OpenPath never claims improved educational outcomes or reduced real-world inequality solely from software usage; those require longitudinal evaluation.

---

## 2. Final Hackathon Demonstration Script (6–8 Minutes)

### Step 1: Health & Architecture Overview (30 sec)
- Open `http://localhost:8080/api/health` -> shows `"status":"UP","database":"UP"` (runs `SELECT 1` on MySQL `openpath_db`).
- Show `http://localhost:8080/swagger-ui.html` -> all REST APIs documented with Bearer JWT authorization.

### Step 2: Content Contributor Flow (90 sec)
1. Sign in as Demo Contributor (`contributor@openpath.local`).
2. Open **Add Resource** -> submit a new resource -> point out `status = PENDING_REVIEW` and `published = false` in **My Submissions**.
3. Open **Learning-Path Builder** -> show the Java roadmap and demonstrate that circular prerequisites are blocked (`422 BusinessRuleException`).

### Step 3: Content Reviewer Flow (90 sec)
1. Sign out and sign in as Demo Reviewer (`reviewer@openpath.local`).
2. Open **Pending Review Queue** -> open the newly submitted resource -> point out **Contributor-Reported Information** vs **Reviewer-Checked Verification** (6-item accessibility checklist).
3. Approve & Publish (or Request Corrections -> show Contributor notification).
4. Open **Analytics & SDG Reports** -> filter by status/topic, show Recharts breakdowns and separate Views vs Completions, and click **Export CSV Report**.
5. Open **Moderation Queue** -> show how reported ratings/experiences are reviewed.

### Step 4: Learner Journey — Discover → Plan → Learn → Practise → Track → Achieve → Share (3 min)
1. Register a new Learner on `/register` (e.g., preferred language `Telugu`), then sign in.
2. **Discover:** Open **Explore Resources** -> show personalized recommendations with explicit match reasons (`Matches your preferred language (Telugu)`), filter by low-bandwidth/format.
3. **Learn + AI Companion:** Open *OpenPath Java Fundamentals Handbook (PDF)* -> show **PDF.js** rendering pages on the left and **Context-Aware AI Companion** on the right (select text / click **Explain page** / **Practice questions** / **Save to Personal Notes**). Mention that `AI_API_KEY` lives strictly on the backend and transparent fallback labeling is shown when no external key is set.
4. **Plan & Practise:** Open **Study Goals** -> create "Learn Java in 30 days" (3h/day split across Tutorial, Practice, Project) -> open **Task Manager** & **Calendar & Heatmap** -> complete a task and log an actual study session.
5. **Track & Achieve:** Open **Learning Paths** -> enroll -> open **My Progress** -> complete steps (show prerequisite enforcement!) -> return to **Learner Dashboard** to show all 7 real-data Recharts graphs + 30-day heatmap updating live.
6. **Share:** Open **Community Plans** -> share an experience (labeled self-reported) and demonstrate **"Use This Study Plan"** adopting a peer's schedule into the personal Study Planner.
