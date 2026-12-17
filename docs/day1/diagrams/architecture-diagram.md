# System Architecture Diagram (OpenPath — Complete Platform)

```mermaid
flowchart TB
    subgraph Client["Frontend — React 19 + Vite (localhost:5173)"]
        Pages["Pages: Landing, Auth, Learner (12 views), Contributor (6 views), Reviewer (6 views)"]
        Reader["PdfReaderWithAi (PDF.js Canvas + Page Text + AI Sidebar)"]
        Charts["Recharts Dashboards (7 Learner Graphs + Reviewer SDG Charts)"]
        AuthCtx["AuthContext (JWT + User in localStorage)"]
        Axios["axiosClient (Attaches Authorization: Bearer JWT)"]
        Pages --> Reader
        Pages --> Charts
        Pages --> AuthCtx
        Pages --> Axios
    end

    subgraph Backend["Backend — Spring Boot 3.5 + Java 17+ (localhost:8080)"]
        CORS["CORS Filter (CORS_ALLOWED_ORIGINS)"]
        JwtFilter["JwtAuthenticationFilter (OncePerRequestFilter)"]
        SecConfig["SecurityConfig (Stateless + @EnableMethodSecurity + BCrypt)"]
        Controllers["Controllers: Auth, Health, Resource, ReviewQueue, LearningPath, Enrollment, Bookmark, PreferenceAndNotification, StudyPlanner, RatingAndModeration, Community, AiCompanion, Report"]
        Services["Services: AuthService, ResourceService, LearningPathService, StudyPlannerService, AnalyticsReportService, RatingAndModerationService, CommunityService, AiCompanionService, NotificationService"]
        ExHandler["GlobalExceptionHandler (400 / 401 / 403 / 404 / 409 / 422 / 500 JSON)"]
        Repos["Spring Data JPA Repositories (20 repositories)"]

        CORS --> JwtFilter --> SecConfig --> Controllers --> Services --> Repos
        Controllers -. errors .-> ExHandler
    end

    subgraph ExternalAI["Optional AI Provider (Backend Only)"]
        LLM["AI_API_URL (uses AI_API_KEY from .env; falls back cleanly to transparent Offline Study Helper when blank)"]
    end

    subgraph Database["Database — MySQL 8+ (127.0.0.1:3307 / openpath_db, Flyway V1-V3)"]
        Tables["20 Domain Tables + flyway_schema_history\n(users, learning_resources, accessibility_reviews, learning_paths, path_items,\nenrollments, progress_records, bookmarks, learner_preferences, notifications,\nresource_views, study_goals, study_tasks, study_sessions, resource_ratings,\nlearning_experiences, helpful_votes, experience_bookmarks, resource_reports, personal_notes)"]
    end

    Axios -- "HTTP JSON + Bearer JWT" --> CORS
    Services -- "HTTPS (only if AI_API_KEY set)" --> LLM
    Repos -- "JDBC / Hibernate (ddl-auto: validate)" --> Tables
```
