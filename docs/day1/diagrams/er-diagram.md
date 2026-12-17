# Entity-Relationship (ER) Diagram

## Day 1 Implemented Schema (`openpath_db`)

On Day 1, the database contains the `users` table mapped by `com.openpath.entity.User`.

```mermaid
erDiagram
    USERS {
        BIGINT id PK "AUTO_INCREMENT"
        VARCHAR name "NOT NULL, length 100"
        VARCHAR email UK "NOT NULL, length 150, lowercase"
        VARCHAR password_hash "NOT NULL, BCrypt length 255"
        ENUM role "NOT NULL: LEARNER | CONTRIBUTOR | REVIEWER"
        VARCHAR preferred_language "NOT NULL, length 50"
        DATETIME created_at "NOT NULL, @PrePersist"
        DATETIME updated_at "NOT NULL, @PreUpdate"
    }
```

### Day 1 Constraints & Indexes (`User.java`)

- **Primary Key:** `id` (`GenerationType.IDENTITY`)
- **Unique Constraint:** `uk_users_email` on `email`
- **Index:** `idx_users_role` on `role`

---

## Planned Day 2 Schema Expansion (Roadmap Only — Not Created on Day 1)

On Day 2, `users` will connect to resources, accessibility reviews, learning paths, enrollments, and progress records:

```mermaid
erDiagram
    USERS ||--o{ RESOURCES : "submits (CONTRIBUTOR)"
    USERS ||--o{ RESOURCE_REVIEWS : "audits (REVIEWER)"
    RESOURCES ||--o{ RESOURCE_REVIEWS : "receives"
    USERS ||--o{ LEARNING_PATHS : "creates (CONTRIBUTOR)"
    LEARNING_PATHS ||--|{ PATH_STEPS : "contains"
    RESOURCES ||--o{ PATH_STEPS : "referenced by"
    USERS ||--o{ ENROLLMENTS : "enrolls (LEARNER)"
    LEARNING_PATHS ||--o{ ENROLLMENTS : "has"
    USERS ||--o{ BOOKMARKS : "saves (LEARNER)"
    RESOURCES ||--o{ BOOKMARKS : "bookmarked in"

    USERS {
        BIGINT id PK
        VARCHAR name
        VARCHAR email UK
        ENUM role
        VARCHAR preferred_language
    }

    RESOURCES {
        BIGINT id PK
        BIGINT contributor_id FK
        VARCHAR title
        VARCHAR topic
        VARCHAR language
        VARCHAR level
        VARCHAR format
        BOOLEAN low_bandwidth_friendly
        BOOLEAN has_captions
        BOOLEAN has_transcript
        VARCHAR status
    }

    RESOURCE_REVIEWS {
        BIGINT id PK
        BIGINT resource_id FK
        BIGINT reviewer_id FK
        VARCHAR decision
        TEXT feedback
    }

    LEARNING_PATHS {
        BIGINT id PK
        BIGINT contributor_id FK
        VARCHAR title
        VARCHAR language
        VARCHAR level
    }

    PATH_STEPS {
        BIGINT id PK
        BIGINT path_id FK
        BIGINT resource_id FK
        INT step_order
    }

    ENROLLMENTS {
        BIGINT id PK
        BIGINT learner_id FK
        BIGINT path_id FK
    }

    BOOKMARKS {
        BIGINT id PK
        BIGINT learner_id FK
        BIGINT resource_id FK
    }
```
