# Business Workflow & Authentication Sequence Diagrams

## 1. OpenPath End-to-End Business Workflow

This workflow shows how resources move from **Contributor** to **Reviewer** to **Learner** (designed on Day 1, content modules planned for Day 2).

```mermaid
flowchart LR
    S1["1. Contributor Submits Resource\n(Language, level, format, size, accessibility)"]
    S2["2. Reviewer Audits\n(Metadata + accessibility checklist)"]
    D{"Accessible &\nComplete?"}
    S2b["Request Corrections\n(Contributor updates resource)"]
    S3["3. Reviewer Approves\n(Resource becomes published)"]
    S4["4. Learner Discovers\n(Filters by language, level, low-bandwidth)"]
    S5["5. Learner Progresses\n(Enrolls in path & completes steps)"]

    S1 --> S2 --> D
    D -- "No" --> S2b --> S2
    D -- "Yes" --> S3 --> S4 --> S5
```

---

## 2. Day 1 Implemented Authentication & RBAC Flow

This sequence diagram shows the **live Day 1 flow** between React, Spring Boot, and MySQL.

```mermaid
sequenceDiagram
    actor U as User (Browser)
    participant R as React + Axios
    participant F as JwtAuthenticationFilter
    participant C as AuthController / RoleTestController
    participant S as AuthService / JwtService
    participant DB as MySQL (users)

    U->>R: Submit Registration Form
    R->>C: POST /api/auth/register
    C->>S: AuthService.register()
    S->>DB: existsByEmail() & save(LEARNER + BCrypt hash)
    DB-->>S: Saved User
    S-->>C: 201 Created (UserResponse, no passwordHash)
    C-->>R: Redirect to /login

    U->>R: Submit Login Form
    R->>C: POST /api/auth/login
    C->>S: AuthenticationManager + JwtService.generateToken()
    S->>DB: findByEmail() & verify BCrypt hash
    DB-->>S: User + Role
    S-->>R: 200 OK (JWT + UserResponse)
    R->>R: Save token in localStorage & redirect to role dashboard

    U->>R: Click "Check access" on Dashboard
    R->>F: GET /api/test/reviewer (Authorization: Bearer JWT)
    F->>S: Validate JWT signature & load UserDetails
    F->>C: SecurityContext populated with ROLE_*
    alt Role matches @PreAuthorize
        C-->>R: 200 OK (Allowed)
    else Role does not match
        C-->>R: 403 Forbidden (Denied)
    end
```
