# Learning Guide 1: Backend & MySQL Connectivity Explained Simply

This guide explains every backend file in `backend/src/main/java/com/openpath/` in simple English, written for third-year B.Tech CSE students.

---

## 1. How Spring Boot Follows a 4-Layer Structure

When a request arrives from React or Postman, it moves through clean layers:

```text
HTTP Request -> Controller -> Service -> Repository -> MySQL Database
```

1. **Controller (`controller/`)**: Receives HTTP requests (`GET`, `POST`), validates input, and sends back JSON responses.
2. **Service (`service/`)**: Contains business rules (e.g., checking duplicate email, hashing password, generating JWT).
3. **Repository (`repository/`)**: Talks to the database using Spring Data JPA without writing boilerplate SQL.
4. **Entity (`entity/`)**: A Java class whose fields map directly to columns in a MySQL table.

---

## 2. Entry Point: `OpenPathApplication.java`

- Annotated with `@SpringBootApplication`.
- This single annotation combines:
  - `@Configuration` (marks it as a configuration source)
  - `@EnableAutoConfiguration` (automatically sets up Tomcat web server, Spring Data JPA, Jackson JSON, and Security based on `pom.xml`)
  - `@ComponentScan` (finds all `@RestController`, `@Service`, `@Component`, and `@Repository` classes inside `com.openpath`)
- `SpringApplication.run(OpenPathApplication.class, args)` starts the embedded Tomcat server on port `8080`.

---

## 3. MySQL Connectivity (`application.yml` & `pom.xml`)

In `backend/pom.xml`:
- `spring-boot-starter-data-jpa` provides Hibernate (ORM) + HikariCP (connection pool).
- `mysql-connector-j` is the official MySQL JDBC driver.

In `backend/src/main/resources/application.yml`:
- `spring.datasource.url`:
  `jdbc:mysql://${DB_HOST:127.0.0.1}:${DB_PORT:3306}/${DB_NAME:openpath_db}?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`
  - Notice `${ENV_VAR:defaultValue}` reads values from `.env` (loaded into shell environment variables by `scripts/start-backend.sh`).
  - `createDatabaseIfNotExist=true` tells MySQL to create `openpath_db` automatically if it does not exist yet.
- `spring.jpa.hibernate.ddl-auto: update`: Hibernate automatically creates or updates the `users` table in MySQL based on `User.java`.
- `spring.jpa.open-in-view: false`: Best practice that avoids holding database connections open while rendering JSON.

### How `HealthController.java` Proves Database Connectivity

- Annotated with `@RestController` and `@RequestMapping("/api/health")`.
- Injects `JdbcTemplate`.
- Inside `health()`, it runs `jdbcTemplate.queryForObject("SELECT 1", Integer.class)`.
- If MySQL answers, it returns `200 OK` with `"database": "UP"`. If MySQL is down, it catches `DataAccessException` and returns `503 Service Unavailable` with `"database": "DOWN"`.

---

## 4. Database Entity, Enum & Repository

### `enums/Role.java`
Defines the three allowed roles: `LEARNER`, `CONTRIBUTOR`, `REVIEWER`.

### `entity/User.java`
Maps to the `users` table in MySQL:
- `@Entity`: Marks the class as a JPA database entity.
- `@Table(name = "users", uniqueConstraints = @UniqueConstraint(name = "uk_users_email", columnNames = "email"), indexes = @Index(name = "idx_users_role", columnList = "role"))`: Sets table name, unique email constraint, and an index on `role`.
- `@Id` + `@GeneratedValue(strategy = GenerationType.IDENTITY)`: Uses MySQL `AUTO_INCREMENT` for the `id` column.
- `@Column(nullable = false, ...)`: Configures column constraints (`name`, `email`, `password_hash`, `preferred_language`, `created_at`, `updated_at`).
- `@Enumerated(EnumType.STRING)`: Stores `"LEARNER"`, `"CONTRIBUTOR"`, or `"REVIEWER"` as readable strings instead of numbers `0, 1, 2`.
- `@PrePersist` (`onCreate()`) and `@PreUpdate` (`onUpdate()`): Lifecycle hooks that automatically set `createdAt` and `updatedAt` timestamps before SQL `INSERT` and `UPDATE`.

### `repository/UserRepository.java`
```java
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
}
```
- Extending `JpaRepository<User, Long>` automatically gives us `save()`, `findById()`, `count()`, `deleteAll()`, etc.
- Spring Data JPA reads method names (`findByEmail`, `existsByEmail`) and generates the SQL `SELECT` queries automatically.

---

## 5. DTOs (Data Transfer Objects)

Instead of exposing `User.java` (which has `passwordHash`) directly in API requests/responses, we use Java `record` DTOs in `com.openpath.dto`:

- `RegisterRequest`: Validates `name`, `email`, `password`, and `preferredLanguage` using Jakarta Validation annotations (`@NotBlank`, `@Email`, `@Size`). Notice it has **no `role` field**.
- `LoginRequest`: Validates `email` and `password`.
- `UserResponse`: Safe user data (`id`, `name`, `email`, `role`, `preferredLanguage`, `createdAt`) — **never includes `passwordHash`**.
- `RegisterResponse`: `{ message, user }`.
- `AuthResponse`: `{ token, tokenType, expiresInMs, user }`.
- `HealthResponse`, `MessageResponse`, `ApiError`: Structured response records.

---

## 6. Controllers, Service & Global Exception Handling

### `controller/AuthController.java`
- `@RestController` + `@RequestMapping("/api/auth")`: Base path for auth endpoints.
- `@PostMapping("/register")` with `@ResponseStatus(HttpStatus.CREATED)`: Calls `authService.register(request)`. `@Valid` triggers automatic validation of `RegisterRequest`.
- `@PostMapping("/login")`: Calls `authService.login(request)` and returns `AuthResponse` (`200 OK`).
- `@GetMapping("/me")`: Uses `@AuthenticationPrincipal UserDetails userDetails`, which Spring Security automatically fills from the validated JWT, and calls `authService.getCurrentUser(userDetails.getUsername())`.

### `service/AuthService.java`
- `@Service`: Marks this class as a Spring service bean.
- `@Transactional` on `register()`: Ensures the database insert commits cleanly or rolls back if an error occurs.
- `normalizeEmail()`: Trims whitespace and converts email to lowercase (`Locale.ROOT`) so `Asha@Example.com` and `asha@example.com` are treated as the same user.
- Forces `user.setRole(Role.LEARNER)` on every public registration.
- Defaults `preferredLanguage` to `"English"` if blank or omitted.

### `controller/RoleTestController.java`
- `@RequestMapping("/api/test")`.
- Uses `@PreAuthorize("hasRole('LEARNER')")`, `@PreAuthorize("hasRole('CONTRIBUTOR')")`, and `@PreAuthorize("hasRole('REVIEWER')")` to prove role-based authorization works on real endpoints.

### `exception/GlobalExceptionHandler.java`
- Annotated with `@RestControllerAdvice`.
- Intercepts exceptions thrown anywhere in controllers/services and converts them into a uniform `ApiError` JSON body:
  - `MethodArgumentNotValidException` -> `400 Bad Request` with `fieldErrors` map
  - `EmailAlreadyExistsException` -> `409 Conflict`
  - `BadCredentialsException` -> `401 Unauthorized` with `"Invalid email or password."`
  - `AccessDeniedException` -> `403 Forbidden`
  - `Exception` -> `500 Internal Server Error` (logs stack trace on server, hides internal details from client)

### `config/DemoAccountInitializer.java`
- Implements `CommandLineRunner`, so `run()` executes once right after Spring Boot starts.
- Reads `DEMO_CONTRIBUTOR_*` and `DEMO_REVIEWER_*` from environment variables.
- Creates those demo accounts only if configured and not already in MySQL, hashing their passwords with BCrypt.
