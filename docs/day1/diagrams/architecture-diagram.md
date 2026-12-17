# System Architecture Diagram (Day 1)

This diagram illustrates the three-tier architecture implemented on Day 1: React SPA (`:5173`), Spring Boot REST API (`:8080`), and MySQL (`openpath_db`).

```mermaid
flowchart TB
    subgraph Client["Frontend - React 19 + Vite (localhost:5173)"]
        Pages["Pages: Landing, Register, Login, Dashboards"]
        AuthCtx["AuthContext (localStorage JWT + user)"]
        Guard["ProtectedRoute (Role Check)"]
        Axios["axiosClient (Adds Authorization: Bearer JWT)"]
        Pages --> AuthCtx
        Pages --> Guard
        Pages --> Axios
    end

    subgraph Backend["Backend - Spring Boot 3.5 (localhost:8080)"]
        CORS["CORS Filter (allows localhost:5173)"]
        JwtFilter["JwtAuthenticationFilter (OncePerRequestFilter)"]
        SecConfig["SecurityConfig (Stateless + @EnableMethodSecurity)"]
        Controllers["Controllers: AuthController, RoleTestController, HealthController"]
        ExHandler["GlobalExceptionHandler (Consistent ApiError JSON)"]
        Service["AuthService + JwtService + BCryptPasswordEncoder"]
        Repo["UserRepository (Spring Data JPA)"]

        CORS --> JwtFilter
        JwtFilter --> SecConfig
        SecConfig --> Controllers
        Controllers --> Service
        Controllers -. errors .-> ExHandler
        Service --> Repo
    end

    subgraph Database["Database - MySQL 8+ (openpath_db)"]
        UsersTbl["users table (id, name, email, password_hash, role, preferred_language, timestamps)"]
    end

    Axios -- "HTTP JSON + Bearer JWT" --> CORS
    Repo -- "JDBC / Hibernate" --> UsersTbl
```

## Key Architectural Choices

1. **Stateless Security:** `SessionCreationPolicy.STATELESS` means Spring Boot stores no server-side HTTP session; every protected request carries its signed JWT.
2. **Layered Backend:** `Controller -> Service -> Repository -> MySQL` keeps HTTP handling, business rules, and database queries cleanly separated.
3. **Environment-Driven Secrets:** `application.yml` reads `DB_PASSWORD`, `JWT_SECRET`, and demo staff credentials from `.env` instead of hardcoding secrets in source code.
