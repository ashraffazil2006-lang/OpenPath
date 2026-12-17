# Learning Guide 2: BCrypt, JWT & Spring Security Explained Simply

This guide explains how authentication and role-based authorization work in OpenPath without confusing jargon.

---

## 1. Password Hashing with BCrypt

Why don't we store plain passwords in MySQL? If someone reads the database, plain passwords would be leaked immediately.

In `SecurityConfig.java`:
```java
@Bean
public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}
```
- **What BCrypt does:** When a user registers (`AuthService.register`), `passwordEncoder.encode(rawPassword)` turns `"StrongPass123"` into a salted one-way hash like `$2a$10$...`.
- **Random salt:** Even if two users choose the same password, their stored `password_hash` values look completely different.
- **Verification during login:** You cannot "decrypt" a BCrypt hash. Instead, Spring Security hashes the password entered during login with the stored salt and checks if the two hashes match (`matches()`).

---

## 2. What is a JWT (JSON Web Token)?

Because REST APIs are **stateless** (the server does not keep a session table in memory), the client needs a tamper-proof pass to send with each request. That pass is a **JWT**.

A JWT has three Base64URL parts separated by dots (`.`):

```text
header.payload.signature
```

1. **Header:** Algorithm used (`HS256` = HMAC-SHA256).
2. **Payload (Claims):** Data inside the token. In `JwtService.generateToken(User user)`:
   - `sub` (subject): `user.getEmail()`
   - `role`: `"LEARNER"`, `"CONTRIBUTOR"`, or `"REVIEWER"`
   - `userId`: `user.getId()`
   - `iat` (issued at) and `exp` (expiration time, 24 hours by default via `JWT_EXPIRATION_MS=86400000`)
3. **Signature:** Computed using our server-only secret key (`JWT_SECRET`, at least 32 characters). If anyone edits even 1 character of the payload (e.g., tries to change `LEARNER` to `REVIEWER`), the signature check fails immediately!

---

## 3. How `SecurityConfig.java` Protects Routes

Key annotations on `SecurityConfig`:
- `@Configuration`: Marks the class as a source of Spring `@Bean` definitions.
- `@EnableWebSecurity`: Activates Spring Security's web filter chain.
- `@EnableMethodSecurity`: Enables `@PreAuthorize(...)` annotations on controller methods.

Inside `securityFilterChain(HttpSecurity http)`:
1. `csrf(AbstractHttpConfigurer::disable)`: Disabled because we use `Authorization: Bearer <token>` headers, not browser cookies.
2. `cors(Customizer.withDefaults())`: Applies `corsConfigurationSource()`, allowing `http://localhost:5173` (React) to call `http://localhost:8080` (Spring Boot).
3. `sessionManagement(...STATELESS)`: Tells Spring Security never to create HTTP sessions (`JSESSIONID`).
4. `exceptionHandling(...)`:
   - `RestAuthenticationEntryPoint`: Returns clean JSON `401 Unauthorized` if no valid JWT is provided.
   - `RestAccessDeniedHandler`: Returns clean JSON `403 Forbidden` if a logged-in user lacks the required role.
5. `authorizeHttpRequests(...)`:
   - Public (`permitAll()`): `/api/auth/register`, `/api/auth/login`, `/api/health`, `/v3/api-docs/**`, `/swagger-ui/**`, `/swagger-ui.html`, and preflight `OPTIONS /**`.
   - Everything else (`anyRequest().authenticated()`): Requires a valid JWT.
6. `.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)`: Runs our JWT filter before Spring's default filter.

---

## 4. Step-by-Step Request Lifecycle

### A. Login Flow (`POST /api/auth/login`)
1. `AuthController.login()` passes email & password to `AuthService.login()`.
2. `authenticationManager.authenticate(...)` triggers `CustomUserDetailsService.loadUserByUsername(email)`.
3. `CustomUserDetailsService` loads `User` from `UserRepository`, builds a Spring `UserDetails` object, and calls `.roles(user.getRole().name())` (which adds the `ROLE_` prefix, e.g. `ROLE_LEARNER`).
4. `DaoAuthenticationProvider` checks the BCrypt password. If wrong -> throws `BadCredentialsException` -> `GlobalExceptionHandler` returns `401`.
5. If valid -> `JwtService.generateToken(user)` builds the signed JWT -> returned in `AuthResponse`.

### B. Authenticated Request Flow (e.g. `GET /api/test/reviewer`)
1. React sends `Authorization: Bearer <token>`.
2. `JwtAuthenticationFilter.doFilterInternal()` reads the `Authorization` header.
3. Calls `jwtService.extractEmail(token)` (also verifies signature & expiry).
4. Loads `UserDetails` via `CustomUserDetailsService` and verifies `jwtService.isTokenValid(token, userDetails)`.
5. Creates `UsernamePasswordAuthenticationToken` with `userDetails.getAuthorities()` (e.g., `ROLE_LEARNER`) and stores it in `SecurityContextHolder`.
6. Spring reaches `RoleTestController.reviewerOnly()` which has `@PreAuthorize("hasRole('REVIEWER')")`.
7. If the user has `ROLE_REVIEWER` -> method runs (`200 OK`).
8. If the user has `ROLE_LEARNER` -> Spring throws `AccessDeniedException` -> `403 Forbidden`.
9. If the token was missing or tampered -> `SecurityContextHolder` stays empty -> `RestAuthenticationEntryPoint` returns `401 Unauthorized`.

---

## 5. Common Mistake Avoided: `401` vs `403`

- **401 Unauthorized:** *"Who are you?"* — Missing, expired, or invalid JWT, or wrong login credentials.
- **403 Forbidden:** *"I know who you are, but you don't have permission."* — Valid JWT, wrong role (e.g., a Learner calling `/api/test/reviewer`).
