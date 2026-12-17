# Learning Guide 6: Study Planner, Graphs, PDF.js AI Companion & Community

This guide explains the Day 3 innovations in simple English based on the actual OpenPath code.

---

## 1. Study Planner & Task Manager (`StudyPlannerService.java`, `StudyPlannerController.java`)

### Separating Learning Paths vs Study Schedules
- **Learning Paths (`learning_paths`, `path_items`)** define *what* to learn and in what order.
- **Study Goals & Tasks (`study_goals`, `study_tasks`, `study_sessions`)** define *when* and *how long* the learner plans to study, and log actual minutes separately.

### How Recurring Tasks Work Safely
1. In `StudyPlannerService.createTask(...)`:
   - If `recurrenceType` is `DAILY` or `CUSTOM_DAYS`, `recurrenceEndDate` is mandatory (`422` if missing or before `recurrenceStartDate`).
   - A `while (!current.isAfter(recEnd))` loop iterates day by day up to `recEnd`, matching `DayOfWeek` against `preferredDays`.
   - Each series shares a `recurrenceGroupId` (UUID), and MySQL enforces `UNIQUE (learner_id, recurrence_group_id, scheduled_date)` (`uk_tasks_recurrence_date`) so duplicate occurrences can never be inserted.
2. In `getTasks(...)` and `getLearnerDashboardAnalytics(...)`:
   - `refreshMissedTasks()` marks past-due `PENDING` tasks as `MISSED`.
   - Tasks past `recurrenceEndDate` are never returned.
   - `rescheduleTask()` blocks moving a recurring task past its `recurrenceEndDate`.

---

## 2. Real-Database Dashboard Graphs (`LearnerDashboard.jsx` & `AnalyticsReportService.java`)

`StudyPlannerService.getLearnerDashboardAnalytics()` calculates all 7 chart datasets from real MySQL rows:
1. **Daily learning activity (14 days):** Actual `StudySession` minutes per day (`LineChart`).
2. **Weekly planned vs actual study time:** Compares `StudyTask.plannedMinutes` vs `StudySession.durationMinutes` (`BarChart`).
3. **Monthly task completion:** Stacked counts of `COMPLETED`, `PENDING`, `MISSED` tasks across 4 weeks (`BarChart`).
4. **Category distribution:** Minutes split across `TUTORIAL`, `PRACTICE`, `PROJECT`, `REVISION` (`PieChart`).
5. **Learning consistency:** Completed tasks per day (`BarChart`).
6. **Learning-path progress:** `Enrollment.progressPercentage` per enrolled path (`BarChart`).
7. **30-day calendar heatmap:** CSS grid (`.op-heatmap-grid`) shading each day by intensity (`0..4`).

---

## 3. Context-Aware AI Companion & PDF.js (`PdfReaderWithAi.jsx`, `AiCompanionService.java`)

### How It Works Without Exposing API Keys
1. **PDF.js on the Left (`PdfReaderWithAi.jsx`):**
   - Loads the PDF using `pdfjs-dist` with local worker `/pdf.worker.min.mjs`.
   - Renders the current page onto `<canvas>` and extracts that page's text using `page.getTextContent()`.
   - Captures any text highlighted by the learner (`window.getSelection()`) and keeps the recent conversation turns in `chatHistory` (sent as `history` in `AiCompanionRequest`).
2. **Spring Boot Backend (`AiCompanionService.java`, `AiCompanionRequest.java`):**
   - Reads `AI_API_KEY`, `AI_API_URL`, and `AI_MODEL` from `.env` via `application.yml` (`app.ai.*`) on the server — React **never** sees `AI_API_KEY`.
   - Supports any **OpenAI-compatible Chat Completions endpoint** (such as Google Gemini at `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions` with `gemini-2.5-flash`, or OpenAI at `https://api.openai.com/v1/chat/completions` with `gpt-4o-mini`).
   - When `AI_API_KEY` is configured, `callExternalAiProvider()` uses Java's built-in `HttpClient` to `POST` a JSON payload containing the `system` prompt, up to the last 6 `history` turns, and the current page context + question. It returns `liveAi = true`.
   - If `AI_API_KEY` is empty (or the external provider is temporarily unreachable), it transparently falls back to `buildTransparentOfflineHelperResponse()` with `liveAi = false` and an explicit `Offline Study Helper` label so users are never misled.
3. **Private Notes (`PersonalNote.java`):** Learners can click **Save to Personal Notes** to persist explanations in `personal_notes`.

---

## 4. Ratings, Community Experiences & "Use This Study Plan"

- **Ratings (`RatingAndModerationService.java`):** Requires recorded engagement (`ResourceView`, `Bookmark`, `Progress`, or `StudySession`) before rating (`422` otherwise). Unique constraint `uk_ratings_learner_resource` prevents duplicates while allowing edits.
- **Community (`CommunityService.java`):** Learners share structured study schedules (`LearningExperience`) with a mandatory `selfReported = true` flag. Clicking **Use This Study Plan** (`POST /api/community/experiences/{id}/adopt`) scales the shared `tutorialMinutes`/`practiceMinutes`/`projectMinutes`/`revisionMinutes` proportions to the learner's chosen `dailyMinutes` and creates a `StudyGoal` + daily tasks.

---

## 5. Possible Live Code Modification Questions

- **Q: "Change the default reminder time from 19:00 to 20:00."**
  - Update `"19:00"` in `StudyPlannerService.java`, `LearnerPreferenceService.java`, and `TaskManagerPage.jsx` / `PreferencesPage.jsx`.
- **Q: "Change the AI fallback message or add a new quick AI button."**
  - Add an entry to `QUICK_ACTIONS` in `PdfReaderWithAi.jsx` and handle its `actionType` switch branch in `AiCompanionService.buildTransparentOfflineHelperResponse()`.
