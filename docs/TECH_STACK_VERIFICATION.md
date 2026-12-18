# OpenPath – Tech Stack Verification (Code Evidence)

Legend: **Present** = found in code/config. **Missing** = not found. “Used for” is based on actual files.

| Technology (requested) | Present? | Where used (exact file/s) | Notes |
|---|---|---|---|
| Java 17+ | Present | `backend/pom.xml` (`<java.version>17</java.version>`); runtime observed Java 25.0.1 | Project targets Java 17. |
| Spring Boot 3.x | Present | `backend/pom.xml` (spring-boot-starter-parent 3.5.16) | Spring Boot 3.5.x. |
| Spring Web | Present | `backend/pom.xml` (`spring-boot-starter-web`); controllers under `backend/src/main/java/com/openpath/controller/*` | REST APIs. |
| Spring Data JPA | Present | `backend/pom.xml` (`spring-boot-starter-data-jpa`); repositories `backend/src/main/java/com/openpath/repository/*` | JpaRepository interfaces. |
| Hibernate | Present | JPA/Hibernate via Spring Data JPA; `backend/src/main/resources/application.yml` (`spring.jpa.hibernate.ddl-auto: validate`, properties) | Hibernate is JPA provider. |
| Spring Security | Present | `backend/pom.xml` (`spring-boot-starter-security`); `backend/src/main/java/com/openpath/config/SecurityConfig.java`; `security/*` | Stateless JWT security. |
| JWT | Present | `backend/pom.xml` (jjwt-api/impl/jackson); `backend/src/main/java/com/openpath/security/JwtService.java`; `JwtAuthenticationFilter.java` | HS256 JWT. |
| Bean Validation | Present | `backend/pom.xml` (`spring-boot-starter-validation`); DTOs e.g. `dto/RegisterRequest.java`, `dto/ResourceRequest.java`; controllers use `@Valid` | Request validation. |
| DTOs | Present | `backend/src/main/java/com/openpath/dto/*` (request/response records) | Controllers/services use DTOs. |
| Service layer | Present | `backend/src/main/java/com/openpath/service/*` (AuthService, ResourceService, LearningPathService, etc.) | Business logic in services. |
| Global exception handling | Present | `backend/src/main/java/com/openpath/exception/GlobalExceptionHandler.java` | Maps validation/auth/conflict/business errors to JSON. |
| Transaction management | Present | `@Transactional` in services e.g. `service/ResourceService.java`, `service/LearningPathService.java`, `service/AuthService.java` (and others) | Read/write transaction boundaries. |
| MySQL | Present | `backend/pom.xml` (`mysql-connector-j`); `application.yml` MySQL datasource; Flyway MySQL migrations | Local MySQL on 3307 in .env. |
| React functional components and Hooks | Present | `frontend/src/App.jsx`, pages/components use `useState/useEffect/useContext` e.g. `context/AuthContext.jsx`, `pages/LoginPage.jsx` | Functional components only. |
| React Router | Present | `frontend/package.json` (`react-router-dom`); `frontend/src/App.jsx` (`BrowserRouter`, `Routes`, `Route`) | Route protection via `ProtectedRoute`. |
| Axios | Present | `frontend/package.json` (`axios`); `frontend/src/api/axiosClient.js`; API modules `api/*Api.js` | JWT interceptor attached. |
| Bootstrap or Material UI | Present (Bootstrap) | `frontend/package.json` (`bootstrap`, `bootstrap-icons`); `frontend/src/main.jsx` imports bootstrap CSS/icons; custom styles in `styles/theme.css` | No Material UI. |
| Recharts or Chart.js | Present (Recharts) | `frontend/package.json` (`recharts`); `frontend/src/pages/LearnerDashboard.jsx`, `frontend/src/pages/reviewer/ReviewerAnalyticsPage.jsx` | No Chart.js. |
| Swagger/OpenAPI | Present | `backend/pom.xml` (`springdoc-openapi-starter-webmvc-ui`); `config/OpenApiConfig.java`; `application.yml` springdoc paths | `/v3/api-docs`, `/swagger-ui.html`. |
| Postman | Present | `postman/OpenPath-Day1.postman_collection.json`, `postman/OpenPath-Full-API.postman_collection.json`, `postman/README.md` | Collections/environments in repo. |
| Git branches and pull requests | Present (Git) / MISSING evidence (PRs) | `.git` exists; local history on `main` with remote `origin/main`. No merge commits/PR metadata visible locally. | Git used; PR evidence not proven locally and not fabricated. |
| Environment-based configuration | Present | `.env.example`, `backend/src/main/resources/application.yml` (`${DB_*}`, `${JWT_*}`, etc.); `frontend/.env.example` (`VITE_API_BASE_URL`) | Secrets loaded from env; `.env` gitignored. |
| Structured logging | Partial | `GlobalExceptionHandler.java` uses SLF4J `Logger`; Spring logging config in `application.yml` (level) | Basic structured logger usage exists; no full JSON/logback pipeline observed. |
| Responsive and accessible forms | Present (smoke-tested) | `frontend/src/styles/theme.css` (focus-visible, responsive CSS); labels/required/keyboard focus checked on Login/Register; responsive screenshots at 375/768/1024/1440 for public+dashboard pages; no major horizontal overflow. | Full screen-reader/contrast audit still recommended. |

## Missing / partial items (requested)
- **Frontend automated tests:** basic Vitest/RTL tests added and passing (4 tests). No Cypress/Playwright CI suite.
- **Git PR evidence:** not visible locally (only main branch). Could exist on GitHub but not proven by local git history.
- **Chart.js:** not used (Recharts used instead, which satisfies “Recharts or Chart.js”).
- **Material UI:** not used (Bootstrap used instead, which satisfies “Bootstrap or Material UI”).
- **Full structured logging stack:** partial (SLF4J present; no dedicated JSON log appender config file found).
- **File upload security:** no file-upload feature found (resources use external URL + metadata).
