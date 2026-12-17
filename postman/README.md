# OpenPath Postman Collections

## Files

- `OpenPath-Day1.postman_collection.json` — Day 1 Health, Auth, and RBAC test endpoints.
- `OpenPath-Full-API.postman_collection.json` — Complete Day 1–3 API collection (Resources, Accessibility Review, Learning Paths, Enrollments, Progress, Bookmarks, Study Planner, AI Companion, Community, and SDG Reports).
- `OpenPath-Day1.postman_environment.json` — Shared local environment (`base_url`, demo accounts, and auto-saved token variables).

## How to Use

1. Import `OpenPath-Day1.postman_environment.json` and either collection into Postman.
2. Select the **OpenPath Day 1 Local** environment in the top-right dropdown.
3. Update `contributor_password` and `reviewer_password` in Postman to match your local `.env`.
4. Run the login requests first to populate `learner_token`, `contributor_token`, and `reviewer_token`.
