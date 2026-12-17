# OpenPath — Complete Test Execution Report

**Verification Timestamp:** 2026-12-17  
**Environment:** Local MacBook (`MySQL 127.0.0.1:3307/openpath_db`, Spring Boot `:8080`, React + Vite `:5173`, Google Chrome `159.0` headless CDP, Maven `H2` test profile)

---

## 1. Execution Summary

| Test Suite | Command Executed | Scope | Passed | Failed / Skipped |
| --- | --- | --- | --- | --- |
| Backend Automated Integration Tests | `cd backend && mvn test` | Auth/RBAC (`17`), Day 2 Core Workflows (`2`), Day 3 Innovations (`2`) against H2 `test` profile | **21** | 0 failed, 0 skipped |
| Day 1 Live HTTP Smoke Tests | `./scripts/day1-api-smoke.sh` | Health, Learner register, login, JWT, RBAC 401/403, OpenAPI against real MySQL | **35** | 0 failed |
| Complete E2E Live API Workflow | `python3 .../scratch/e2e_verify.py` | 22-step official demo + RBAC + cycles + planner + offline AI + ratings + community + SDG CSV | **43** | 0 failed |
| Real Chrome Browser & Responsive Suite | `node .../scratch/browser_verify.mjs` | Login UI, reload, all 24 role routes, PDF.js canvas, AI panel, viewports `320px`–`1920px`, JS/HTTP 5xx errors | **43** | 0 failed |
| Frontend Production Build | `cd frontend && npm run build` | Vite bundle + TypeScript/JS modules + `theme.css` (`736` modules) | **Succeeded** | 0 errors |
| Live MySQL Stability & Persistence | Stop/start MySQL & Spring Boot + `mysql` | 21 tables, existing rows (`26` users, `11` resources, `4` paths), unchanged `password_last_changed` | **Verified** | 0 failures |

> **Honest AI Scope Note:** Because `AI_API_KEY` is currently unset in local `.env`, all AI Companion tests verified the **transparent Offline Study Helper** (`liveAi = false`, `modeLabel` contains `"Offline Study Helper"`) and multi-turn `history` JSON handling. Live external LLM calls (`liveAi = true`) remain **BLOCKED** pending an API key in `.env`.

---

## 2. Detailed Feature & Category Test Cases

| Category | Test Case | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| **A. Auth** | Public registration (`POST /api/auth/register`) | `201`, role forced to `LEARNER`, BCrypt hash hidden | `201`, `user.role = LEARNER`, `passwordHash` absent | `IMPLEMENTED AND TESTED` |
| **A. Auth** | Duplicate email & invalid payload | `409` duplicate email, `400` fieldErrors | Verified `409` and `400` with field error count `3` | `IMPLEMENTED AND TESTED` |
| **A. Auth** | Wrong password & unknown email | `401` with generic message `"Invalid email or password."` | Verified `401` generic response | `IMPLEMENTED AND TESTED` |
| **A. Auth** | Missing/invalid JWT & page reload on `/dashboard/learner` | `401` on `/api/auth/me`, reload retains session via `AuthContext` | Verified `401` & clean reload (`Welcome back, Browser.`) | `IMPLEMENTED AND TESTED` |
| **B. RBAC** | Learner/Contributor/Reviewer endpoint isolation | `403` across wrong roles and cross-user ownership | Verified `403` on resources, progress, goals, tasks, reports | `IMPLEMENTED AND TESTED` |
| **C. Resources** | Submit -> Reviewer corrections -> Notification -> Resubmit -> Approve | Unpublished until `APPROVED`, self-approval `403`, contributor notified | Verified full workflow in real MySQL | `IMPLEMENTED AND TESTED` |
| **D. Discovery** | Public/auth `GET /api/resources?language=te&lowBandwidth=true&page=0` | Normalizes `te`->`Telugu`, filters low bandwidth, returns `200` | Verified both public and authenticated discovery + recommendations | `IMPLEMENTED AND TESTED` |
| **E. Paths** | Create path, ordered items, reject cycle (`422`), reject duplicate enroll (`409`), prereq enforcement (`422`), 100% completion | Blocks cycle & out-of-order steps, enforces owner `403` | Verified `422` cycle, `422` out-of-order, `409` duplicate, `50%`->`100%` | `IMPLEMENTED AND TESTED` |
| **F. Planner** | Create/Edit/Delete Goal (`30`-day), bounded recurring tasks (`<=` end date), reschedule block past end date (`422`), actual session logging, dashboard KPIs | Tasks never exceed end date; goal edits/deletes safely unlink tasks; actual minutes separate | Verified `POST`/`PUT`/`DELETE` goals, `422` reschedule guard, `30`-day heatmap | `IMPLEMENTED AND TESTED` |
| **G. PDF & AI** | PDF.js renders page `<canvas>` (`795x1029`), extracts text, AI Companion explains in Telugu & accepts `history`, scanned PDF banner | Canvas renders, offline helper clearly labelled (`liveAi=false`), zero screen capture | Verified PDF.js canvas + Telugu offline AI UI + multi-turn DTO | `IMPLEMENTED AND TESTED` |
| **G. Live AI** | Real external LLM (`liveAi = true`) | Calls configured provider via `AI_API_KEY` | Currently `BLOCKED` by missing `AI_API_KEY` in `.env` | `BLOCKED` |
| **H. Community** | Engagement-gated rating (`422` without view), duplicate bookmark (`409`), self-reported experience, Adopt Plan | Only engaged learners rate; adopted plan creates goal & daily tasks | Verified `422` guard, `201` rating, `201` experience & adopted goal | `IMPLEMENTED AND TESTED` |
| **I. Analytics** | Reviewer SDG 4/10 report, view vs completion separation, metric definitions table, CSV export | Separate counts + valid CSV download | Verified JSON counts, Metric Definitions table in UI, CSV export `200` | `IMPLEMENTED AND TESTED` |
| **J. Database** | 21 tables, Flyway `V1`–`V3`, persistence & stable password across MySQL + Spring Boot restarts | All 21 tables & rows survive restarts; `password_last_changed` unchanged | Verified `21` tables, `26` users, `11` resources, unchanged timestamp | `IMPLEMENTED AND TESTED` |
| **K. Responsive** | `320px`, `375px`, `390px`, `768px`, `1024px`, `1440px`, `1920px` + all 24 role routes in headless Chrome | `scrollWidth <= innerWidth`, zero JS runtime errors, zero HTTP `5xx` | Verified `overflow=0` across all 7 widths, `0` JS errors, `0` `5xx` responses | `IMPLEMENTED AND TESTED` |

---

## 3. Bugs Discovered & Fixed During Audit and Testing

1. **MySQL `ERROR 1045` & macOS IPv6 `::1` host resolution:** Synchronized a single stable 24-character `DB_PASSWORD` across `.env` and `'openpath_user'@'127.0.0.1'`, `'openpath_user'@'localhost'`, and `'openpath_user'@'::1'`, and verified persistence across stopping and restarting both MySQL and Spring Boot.
2. **Official Discovery Endpoint `GET /api/resources?language=te&lowBandwidth=true&page=0`:** Allowed public `GET /api/resources`, added `lowBandwidth` query alias alongside `lowBandwidthOnly`, and normalized ISO codes (`te`, `hi`, `en`, etc.).
3. **Missing Study Goal Edit & Delete (`PUT`/`DELETE /api/study-planner/goals/{id}`):** Added owner-protected update/delete endpoints (safely unlinking tasks before goal deletion) and Edit/Delete controls in `StudyGoalsPage.jsx`.
4. **Scanned PDF Visibility (`PdfReaderWithAi.jsx`):** Added an explicit visible notice when a PDF page yields empty selectable text.
5. **Reviewer Dashboard Metric Definitions & Offline Catalogue (Sections 11 & 18):** Added the Metric Definitions table in `ReviewerAnalyticsPage.jsx` and Download Offline Catalogue (CSV) button in `ExploreResourcesPage.jsx`.
