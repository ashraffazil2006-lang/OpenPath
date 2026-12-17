# Learning Guide 3: React Frontend & API Integration Explained Simply

This guide explains how the React 19 frontend in `frontend/src/` works and how it connects to the Spring Boot backend.

---

## 1. Entry Files: `index.html`, `main.jsx`, `App.jsx`

- `frontend/index.html`: Contains `<div id="root"></div>` where React mounts, plus page title and meta description.
- `frontend/src/main.jsx`:
  - Imports bundled fonts (`@fontsource-variable/manrope` and `@fontsource-variable/fraunces`) so typography works even offline.
  - Imports `bootstrap/dist/css/bootstrap.min.css`, `bootstrap-icons/font/bootstrap-icons.css`, and our custom `styles/theme.css`.
  - Mounts `<App />` inside `<React.StrictMode>`.
- `frontend/src/App.jsx`:
  - Wraps the app in `<BrowserRouter>` (client-side routing) and `<AuthProvider>` (global login state).
  - Includes `<ScrollManager />` for smooth `#hash` scrolling on the landing page.
  - Includes an accessibility skip link (`<a className="op-skip-link" href="#main-content">Skip to main content</a>`) and `<main id="main-content">`.
  - Defines public routes (`/`, `/login`, `/register`), protected role routes (`/dashboard/learner`, `/dashboard/contributor`, `/dashboard/reviewer`), and a fallback `*` route (`NotFoundPage`).

---

## 2. Talking to Spring Boot: `axiosClient.js` & `authApi.js`

### `src/api/axiosClient.js`
Creates one shared Axios instance:
- `baseURL`: Uses `import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'`.
- **Request Interceptor:** Before every HTTP request leaves React, it checks `localStorage.getItem('openpath_token')`. If a JWT exists, it automatically adds:
  ```js
  config.headers.Authorization = `Bearer ${token}`;
  ```
  This means individual pages never have to manually copy-paste token headers.

### `src/api/authApi.js`
Provides three simple functions:
- `registerUser(requestBody)` -> `POST /api/auth/register`
- `loginUser(requestBody)` -> `POST /api/auth/login`
- `getCurrentUser()` -> `GET /api/auth/me`

### `src/utils/apiError.js`
Reads Spring Boot's `ApiError` JSON cleanly:
- `getApiErrorMessage(error, fallback)` extracts `error.response.data.message`, or shows friendly offline/timeout messages for `ERR_NETWORK` and `ECONNABORTED`.
- `getApiFieldErrors(error)` extracts `error.response.data.fieldErrors` so backend validation errors highlight the exact form input.

---

## 3. Global Auth State: `src/context/AuthContext.jsx`

Why use React Context (`createContext` + `useAuth()`)?
Because multiple components (`Navbar`, `ProtectedRoute`, `LoginPage`, `DashboardLayout`) all need to know:
- Who is currently logged in (`user`)
- The JWT string (`token`)
- `isAuthenticated` (`Boolean(token && user)`)
- Whether the app is still verifying an existing token on page refresh (`initializing`)

How session persistence works:
1. On login, `saveSession(newToken, newUser)` saves `openpath_token` and `openpath_user` in `localStorage` and updates React state.
2. On page reload, `useEffect` in `AuthProvider` sees the saved token and calls `GET /api/auth/me`.
   - If the backend confirms it is valid -> updates `user` with fresh data from MySQL.
   - If the backend returns `401` (expired or invalid token) -> `clearSession()` removes the stale token.
3. On clicking **Sign out** in `Navbar.jsx`, `logout()` calls `clearSession()` and redirects to `/login`.

---

## 4. Route Protection: `src/components/ProtectedRoute.jsx`

Wraps each dashboard route in `App.jsx`:
1. If `initializing` is `true` -> shows `<FullPageLoader />` while `/api/auth/me` completes.
2. If not logged in (`!isAuthenticated`) -> `<Navigate to="/login" replace />`.
3. If `allowedRole && user.role !== allowedRole` -> redirects the user to their own dashboard using `getRoleHome(user.role)` (from `src/utils/roles.js`).

---

## 5. Pages & Components

- `LandingPage.jsx`: Presents the hero banner, problem statement (4 cards), solution features (3 cards), 3 user roles, 5-step business workflow, SDG 4 & SDG 10 alignment, and CTA buttons.
- `RegisterPage.jsx`: Validates name, email, preferred language, password (8–72 chars), and confirm password; submits `POST /api/auth/register`; handles `400` field errors and `409` duplicate email; redirects to `/login` with a success banner.
- `LoginPage.jsx`: Validates email and password, toggles password visibility (`aria-pressed`), calls `POST /api/auth/login`, saves session via `saveSession()`, and redirects to `/dashboard/learner`, `/dashboard/contributor`, or `/dashboard/reviewer`.
- `DashboardLayout.jsx` + `LearnerDashboard.jsx` / `ContributorDashboard.jsx` / `ReviewerDashboard.jsx`:
  - Displays real Day 1 user profile details (`name`, `email`, `role`, `preferredLanguage`, `createdAt`).
  - Displays `PlannedCard.jsx` placeholders honestly labeled **"Planned for Day 2"** (zero fake data).
  - Embeds `RoleAccessCheck.jsx`, which lets anyone click **Check access** on `/api/test/learner`, `/api/test/contributor`, and `/api/test/reviewer` to see live `200 Allowed` vs `403 Denied` responses from Spring Boot.

---

## 6. Design System: `src/styles/theme.css`

- **Colors:** Primary White `#FFFFFF`, Cream `#FFFEE8`, Deep Teal `#0E4F4A`, dark text `#172B29`, muted text `#64748B`, subtle border `#E2E8E5`.
- **Accessibility:** `.op-skip-link`, `:focus-visible` outlines, high-contrast badges, and `@media (prefers-reduced-motion: reduce)`.
- **Responsiveness:** Media queries at `1199.98px`, `991.98px`, `767.98px`, and `575.98px` adapt grids to single-column cards and switch the desktop navbar to a mobile drawer menu.
