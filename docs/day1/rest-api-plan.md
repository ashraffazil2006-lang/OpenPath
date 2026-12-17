# Initial REST API Plan

Base URL (local development): `http://localhost:8080`
Interactive Swagger UI: `http://localhost:8080/swagger-ui.html`
OpenAPI JSON: `http://localhost:8080/v3/api-docs`

All error responses use a consistent JSON format from `GlobalExceptionHandler` (`ApiError`):

```json
{
  "timestamp": "2026-12-17T13:25:00",
  "status": 400,
  "error": "Validation failed",
  "message": "Please correct the highlighted fields.",
  "fieldErrors": {
    "email": "Please enter a valid email address."
  }
}
```

---

## Part A: Implemented on Day 1 (Live & Tested)

### 1. Health Endpoint (`HealthController`)

| Method | Endpoint | Auth | Description | Responses |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Executes `SELECT 1` on MySQL and reports API + DB status. | `200 OK` (`UP`), `503 Service Unavailable` (`DOWN`) |

Example `200 OK` response:

```json
{
  "status": "UP",
  "service": "OpenPath API",
  "database": "UP",
  "timestamp": "2026-12-17T13:25:55.654316"
}
```

---

### 2. Authentication Endpoints (`AuthController`)

| Method | Endpoint | Auth | Description | Responses |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Registers a new user. Always assigns `LEARNER` role on the server and hashes password with BCrypt. | `201 Created`, `400 Bad Request`, `409 Conflict` |
| `POST` | `/api/auth/login` | Public | Authenticates email + password and returns a signed HS256 JWT + user profile. | `200 OK`, `400 Bad Request`, `401 Unauthorized` |
| `GET` | `/api/auth/me` | Bearer JWT | Returns the authenticated user's profile (`UserResponse`, no password hash). | `200 OK`, `401 Unauthorized` |

#### `POST /api/auth/register` Request Body (`RegisterRequest`)

```json
{
  "name": "Asha Rao",
  "email": "asha@example.com",
  "password": "StrongPass123",
  "preferredLanguage": "Telugu"
}
```

Validation rules:
- `name`: required, 2–100 characters
- `email`: required, valid email, max 150 characters (stored trimmed & lowercase)
- `password`: required, 8–72 characters
- `preferredLanguage`: optional, max 50 characters (defaults to `"English"` if blank/null)

#### `POST /api/auth/login` Request Body (`LoginRequest`)

```json
{
  "email": "asha@example.com",
  "password": "StrongPass123"
}
```

#### `POST /api/auth/login` Response Body (`AuthResponse`)

```json
{
  "token": "<jwt-header>.<jwt-payload>.<jwt-signature>",
  "tokenType": "Bearer",
  "expiresInMs": 86400000,
  "user": {
    "id": 1,
    "name": "Asha Rao",
    "email": "asha@example.com",
    "role": "LEARNER",
    "preferredLanguage": "Telugu",
    "createdAt": "2026-12-17T12:58:48.898034"
  }
}
```

---

### 3. Role-Based Authorization Test Endpoints (`RoleTestController`)

| Method | Endpoint | Required Role | Responses |
| --- | --- | --- | --- |
| `GET` | `/api/test/authenticated` | Any valid JWT | `200 OK`, `401 Unauthorized` |
| `GET` | `/api/test/learner` | `ROLE_LEARNER` | `200 OK`, `401`, `403 Forbidden` |
| `GET` | `/api/test/contributor` | `ROLE_CONTRIBUTOR` | `200 OK`, `401`, `403 Forbidden` |
| `GET` | `/api/test/reviewer` | `ROLE_REVIEWER` | `200 OK`, `401`, `403 Forbidden` |

---

## Part B: Planned REST API Endpoints (Day 2 Roadmap — Not Yet Implemented)

> The endpoints below are part of the Day 1 architectural plan for Day 2 implementation.

### 4. Resource Submission & Review Workflow (Day 2)

| Method | Endpoint | Role | Planned Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/resources` | `CONTRIBUTOR` | Submit a new resource with language, level, format, duration, file size, URL, and accessibility metadata (`PENDING_REVIEW`). |
| `GET` | `/api/resources/mine` | `CONTRIBUTOR` | List resources submitted by the current contributor and view reviewer feedback. |
| `PUT` | `/api/resources/{id}` | `CONTRIBUTOR` | Update a resource after corrections are requested. |
| `GET` | `/api/reviews/pending` | `REVIEWER` | View the queue of pending resources waiting for accessibility verification. |
| `POST` | `/api/reviews/{resourceId}/decision` | `REVIEWER` | Submit accessibility checklist results and either `APPROVE` or `REQUEST_CORRECTIONS`. |

### 5. Learner Discovery, Bookmarks & Learning Paths (Day 2)

| Method | Endpoint | Role | Planned Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/resources` | `LEARNER` (or Authenticated) | Search & filter approved/published resources by topic, language, level, format, captions, and low-bandwidth flag. |
| `POST` | `/api/bookmarks/{resourceId}` | `LEARNER` | Bookmark a resource for later study. |
| `DELETE` | `/api/bookmarks/{resourceId}` | `LEARNER` | Remove a bookmark. |
| `GET` | `/api/bookmarks` | `LEARNER` | List the learner's bookmarked resources. |
| `POST` | `/api/paths` | `CONTRIBUTOR` | Create an ordered learning path from approved resources (validating no circular prerequisites). |
| `GET` | `/api/paths` | Authenticated | Browse available learning paths. |
| `POST` | `/api/paths/{pathId}/enroll` | `LEARNER` | Enroll in a learning path. |
| `POST` | `/api/paths/{pathId}/steps/{stepId}/complete` | `LEARNER` | Mark a learning step as completed and update progress percentage. |
| `GET` | `/api/analytics/access` | `REVIEWER` | View accessibility coverage and completion analytics (separating views from completions). |
