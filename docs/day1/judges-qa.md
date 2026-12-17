# Likely Judges' Questions and Answers (Day 1)

Every answer below is grounded directly in the actual OpenPath Day 1 codebase.

---

### Q1. What problem does OpenPath solve, and how is it different from a regular e-learning site?
**Answer:** Most platforms assume fast internet, English fluency, and uniform prior knowledge. OpenPath focuses on **inclusive learning access**: learners will filter resources by language, knowledge level, format, low-bandwidth friendliness, and verified accessibility support (captions, transcripts, readable formats), and every resource passes through a **Content Reviewer** accessibility check before learners see it. On Day 1, we built the complete authentication, database, and 3-role foundation (`LEARNER`, `CONTRIBUTOR`, `REVIEWER`).

---

### Q2. What exactly is working live today on Day 1 versus planned for Day 2?
**Answer:**
- **Live on Day 1:**
  - MySQL `openpath_db` with the `users` table (`User.java`).
  - Spring Boot REST API with `GET /api/health` (runs `SELECT 1`), `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, and four RBAC test endpoints (`/api/test/authenticated`, `/api/test/learner`, `/api/test/contributor`, `/api/test/reviewer`).
  - React frontend with Landing page, Register page, Login page, and three protected role dashboards (`/dashboard/learner`, `/dashboard/contributor`, `/dashboard/reviewer`) with a live `RoleAccessCheck` widget.
  - 17 automated JUnit integration tests (`mvn test`) and 35 live HTTP smoke checks (`day1-api-smoke.sh`).
- **Planned for Day 2 (honestly labeled on dashboards, no fake data):** Resource submission, accessibility checklist review workflow, search/filters, learning paths, bookmarks, and progress tracking.

---

### Q3. Why can't users select `CONTRIBUTOR` or `REVIEWER` on the registration form? Isn't that a security risk if someone sends `"role": "REVIEWER"` in JSON?
**Answer:** We explicitly prevented privilege escalation on both sides:
1. On the frontend (`RegisterPage.jsx`), there is no role dropdown.
2. On the backend, `RegisterRequest` does **not** even have a `role` field, and `AuthService.register()` hardcodes `user.setRole(Role.LEARNER)` on the server. Even if an attacker sends `"role": "REVIEWER"` in a `curl` or Postman request (which we actively test in `AuthAndSecurityIntegrationTest.registerIgnoresRoleSentByClient` and `day1-api-smoke.sh`), the created user is always `LEARNER`.
Contributor and Reviewer demo accounts are provisioned securely from `.env` at startup by `DemoAccountInitializer`.

---

### Q4. How are passwords protected in MySQL?
**Answer:** Passwords are never stored in plain text. `SecurityConfig` configures `BCryptPasswordEncoder`, which adds a random salt and performs one-way adaptive hashing before `AuthService.register()` saves `passwordHash` in MySQL. Furthermore, `UserResponse` is a Java `record` containing only `id`, `name`, `email`, `role`, `preferredLanguage`, and `createdAt` — it never exposes `passwordHash` in any API response.

---

### Q5. How does JWT authentication work end-to-end between React and Spring Boot?
**Answer:**
1. User submits email and password on `LoginPage.jsx` -> `authApi.loginUser()` sends `POST /api/auth/login`.
2. `AuthService.login()` calls Spring Security's `AuthenticationManager`, which invokes `CustomUserDetailsService` and verifies the BCrypt password.
3. `JwtService.generateToken(user)` creates an HS256-signed JWT with subject = email, claims `role` and `userId`, and an expiration timestamp (`86400000` ms = 24 hours).
4. React stores the token in `localStorage` (`openpath_token`) via `AuthContext.saveSession()`.
5. `axiosClient.js` uses a request interceptor to automatically attach `Authorization: Bearer <token>` on every subsequent request.
6. On the backend, `JwtAuthenticationFilter` (`OncePerRequestFilter`) reads that header, validates the signature and expiry using `JwtService`, loads `UserDetails`, and sets `SecurityContextHolder`. Because `SecurityConfig` sets `SessionCreationPolicy.STATELESS`, Spring Boot stores no HTTP session on the server.

---

### Q6. Why did you disable CSRF in `SecurityConfig.java`? Isn't disabling CSRF insecure?
**Answer:** CSRF attacks exploit **cookie-based** browser sessions where the browser automatically attaches session cookies to cross-site requests. OpenPath uses **stateless JWTs** sent explicitly in the `Authorization: Bearer <token>` HTTP header (never in cookies), with `SessionCreationPolicy.STATELESS` and `allowCredentials(false)` in CORS. Therefore, CSRF protection is not needed and disabling it (`csrf(AbstractHttpConfigurer::disable)`) is standard practice for stateless REST APIs.

---

### Q7. How do you enforce Role-Based Access Control (RBAC) in both backend and frontend?
**Answer:**
- **Backend (authoritative security):** `SecurityConfig` enables `@EnableMethodSecurity`, and `RoleTestController` annotates endpoints with `@PreAuthorize("hasRole('LEARNER')")`, `@PreAuthorize("hasRole('CONTRIBUTOR')")`, and `@PreAuthorize("hasRole('REVIEWER')")`. Unauthenticated calls trigger `RestAuthenticationEntryPoint` (`401 JSON`), while wrong-role calls trigger `RestAccessDeniedHandler` / `GlobalExceptionHandler` (`403 JSON`).
- **Frontend (UX guard):** `ProtectedRoute.jsx` checks `initializing`, `isAuthenticated`, and `allowedRole`. Guests are redirected to `/login`, and signed-in users visiting another role's dashboard are redirected to their own `getRoleHome(user.role)`. Even if someone bypasses React routing, the Spring Boot API rejects unauthorized requests with `401` or `403`.

---

### Q8. What happens if someone sends a wrong password versus an unknown email during login?
**Answer:** Both return `401 Unauthorized` with the same generic message: `"Invalid email or password."` (`GlobalExceptionHandler.handleBadCredentials`). We do not reveal whether the email exists in the database, preventing account enumeration attacks.

---

### Q9. How do you handle duplicate emails and case sensitivity?
**Answer:** In `AuthService.normalizeEmail()`, all emails are trimmed and converted to lowercase (`Locale.ROOT`) before checking `existsByEmail(email)` or saving. The `users` table also has a database-level unique constraint (`uk_users_email` on `email`). If a duplicate email is submitted, `EmailAlreadyExistsException` is thrown and `GlobalExceptionHandler` returns `409 Conflict`.

---

### Q10. What happens when the React app refreshes the page? How do you know the saved JWT is still valid?
**Answer:** In `AuthContext.jsx`, on initial mount (`useEffect`), if `openpath_token` exists in `localStorage`, `AuthProvider` sets `initializing = true` and calls `GET /api/auth/me`. While waiting, `ProtectedRoute` renders `FullPageLoader`. If the backend confirms the JWT is valid, the fresh `UserResponse` updates state; if the backend returns `401` (expired/tampered token or deleted user), `clearSession()` clears `localStorage` and sends the user back to `/login`.

---

### Q11. Why does `.env` use port `3307` locally while `.env.example` shows `3306`?
**Answer:** In `application.yml`, `DB_PORT` defaults to `3306` (`${DB_PORT:3306}`), which is standard for most MySQL setups. On our local MacBook, another system MySQL instance was already occupying port `3306`, so we started an isolated Homebrew MySQL instance on port `3307` via `scripts/start-local-mysql.sh` without interfering with the existing server. Anyone running the project on a fresh machine can simply use `3306` in `.env`.

---

### Q12. Why did you keep `ddl-auto: update` on Day 1, and what will change in Day 2?
**Answer:** On Day 1 we only have one entity (`User` -> `users`), so Hibernate's `ddl-auto: update` cleanly creates the table and constraints while we also document the exact DDL in `database/02_schema_day1.sql`. For Day 2, when we add multiple related tables (resources, reviews, learning paths, steps, enrollments, bookmarks), we plan to move to versioned SQL migrations (such as Flyway) and `ddl-auto: validate` for production safety.

---

### Q13. How did you verify the UI is accessible and responsive?
**Answer:**
- Semantic HTML landmarks (`<header>`, `<nav>`, `<main id="main-content">`, `<footer>`), a keyboard-accessible skip link (`.op-skip-link`), `aria-label`, `aria-expanded`, `aria-controls`, `aria-invalid`, `aria-describedby`, `role="alert"`, `role="status"`, and `aria-live="polite"` on dynamic badges.
- Visible `:focus-visible` outlines in `theme.css` and `@media (prefers-reduced-motion: reduce)` support.
- Responsive CSS Grid and Flexbox breakpoints in `theme.css` (`1199.98px`, `991.98px`, `767.98px`, `575.98px`) with a collapsible mobile navigation menu in `Navbar.jsx`.
- Consistent brand palette: White `#FFFFFF` primary background, Cream `#FFFEE8` soft sections, and Deep Teal `#0E4F4A` accents and typography.
