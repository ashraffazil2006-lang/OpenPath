package com.openpath;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.openpath.entity.ReviewerInvitationCode;
import com.openpath.entity.User;
import com.openpath.enums.Role;
import com.openpath.repository.ReviewerInvitationCodeRepository;
import com.openpath.repository.UserRepository;
import com.openpath.service.ReviewerInvitationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDateTime;
import java.util.Locale;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Day 1 integration tests.
 * Each test sends a real HTTP request through MockMvc to our controllers,
 * services, security filter and (H2) database.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthAndSecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ReviewerInvitationCodeRepository invitationRepository;

    @Autowired
    private ReviewerInvitationService invitationService;

    @BeforeEach
    void clearUsers() {
        invitationRepository.deleteAll();
        userRepository.deleteAll();
    }

    // ---------- Health ----------

    @Test
    void healthEndpointIsPublicAndDatabaseIsUp() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.database").value("UP"));
    }

    // ---------- Registration ----------

    @Test
    void registerCreatesLearnerAndHashesPassword() throws Exception {
        String body = """
                {
                  "name": "Asha Rao",
                  "email": "Asha.Rao@Example.com",
                  "password": "StrongPass123",
                  "preferredLanguage": "Telugu"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.message").value("Account created successfully. Welcome to OpenPath!"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresInMs").isNumber())
                .andExpect(jsonPath("$.user.email").value("asha.rao@example.com"))
                .andExpect(jsonPath("$.user.role").value("LEARNER"))
                .andExpect(jsonPath("$.user.preferredLanguage").value("Telugu"))
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.user.password").doesNotExist());

        User saved = userRepository.findByEmail("asha.rao@example.com").orElseThrow();
        assertEquals(Role.LEARNER, saved.getRole());
        assertNotEquals("StrongPass123", saved.getPasswordHash());
        assertTrue(saved.getPasswordHash().startsWith("$2"));
        assertNotNull(saved.getCreatedAt());
        assertNotNull(saved.getUpdatedAt());
    }

    @Test
    void registerDefaultsPreferredLanguageToEnglish() throws Exception {
        String body = """
                {
                  "name": "Ravi Kumar",
                  "email": "ravi@example.com",
                  "password": "StrongPass123"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.preferredLanguage").value("English"));
    }

    @Test
    void registerCreatesContributorWhenRoleSelected() throws Exception {
        String body = """
                {
                  "name": "Casey Contributor",
                  "email": "casey@example.com",
                  "password": "StrongPass123",
                  "role": "CONTRIBUTOR"
                }
                """;

        MvcResult contribResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value("CONTRIBUTOR"))
                .andReturn();

        String contribToken = objectMapper.readTree(contribResult.getResponse().getContentAsString())
                .get("token").asText();
        mockMvc.perform(get("/api/test/contributor")
                        .header("Authorization", "Bearer " + contribToken))
                .andExpect(status().isOk());

        User saved = userRepository.findByEmail("casey@example.com").orElseThrow();
        assertEquals(Role.CONTRIBUTOR, saved.getRole());
    }

    @Test
    void registerRejectsUnknownRole() throws Exception {
        String body = """
                {
                  "name": "Tricky User",
                  "email": "tricky@example.com",
                  "password": "StrongPass123",
                  "role": "ADMIN"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.role").exists());

        assertTrue(userRepository.findByEmail("tricky@example.com").isEmpty());
    }

    @Test
    void registerRejectsReviewerWithoutInvitationCode() throws Exception {
        String body = """
                {
                  "name": "Riya Reviewer",
                  "email": "riya@example.com",
                  "password": "StrongPass123",
                  "role": "REVIEWER"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.message").value("A reviewer invitation code is required."));

        assertTrue(userRepository.findByEmail("riya@example.com").isEmpty());
    }

    @Test
    void registerRejectsReviewerWithInvalidInvitationCode() throws Exception {
        String body = """
                {
                  "name": "Riya Reviewer",
                  "email": "riya@example.com",
                  "password": "StrongPass123",
                  "role": "REVIEWER",
                  "invitationCode": "not-a-real-code"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.message").value("Invalid or expired reviewer invitation code."));

        assertTrue(userRepository.findByEmail("riya@example.com").isEmpty());
    }

    @Test
    void registerCreatesReviewerWithValidSingleUseInvitationCode() throws Exception {
        createInvitation("review-code-once", LocalDateTime.now().plusHours(1));
        String body = """
                {
                  "name": "Riya Reviewer",
                  "email": "riya@example.com",
                  "password": "StrongPass123",
                  "role": "REVIEWER",
                  "invitationCode": "review-code-once"
                }
                """;

        MvcResult reviewerResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value("REVIEWER"))
                .andReturn();

        String reviewerToken = objectMapper.readTree(reviewerResult.getResponse().getContentAsString())
                .get("token").asText();
        mockMvc.perform(get("/api/test/reviewer")
                        .header("Authorization", "Bearer " + reviewerToken))
                .andExpect(status().isOk());

        User saved = userRepository.findByEmail("riya@example.com").orElseThrow();
        assertEquals(Role.REVIEWER, saved.getRole());

        ReviewerInvitationCode invitation = invitationRepository.findAll().get(0);
        assertNotNull(invitation.getUsedAt());
        assertEquals(saved.getId(), invitation.getUsedBy().getId());

        // The same code must not work for a second account.
        String second = """
                {
                  "name": "Second Reviewer",
                  "email": "second.reviewer@example.com",
                  "password": "StrongPass123",
                  "role": "REVIEWER",
                  "invitationCode": "review-code-once"
                }
                """;
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(second))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.message").value("This reviewer invitation code has already been used."));

        assertTrue(userRepository.findByEmail("second.reviewer@example.com").isEmpty());
    }

    @Test
    void registerRejectsExpiredInvitationCode() throws Exception {
        createInvitation("expired-review-code", LocalDateTime.now().minusMinutes(1));
        String body = """
                {
                  "name": "Late Reviewer",
                  "email": "late@example.com",
                  "password": "StrongPass123",
                  "role": "REVIEWER",
                  "invitationCode": "expired-review-code"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.message").value("This reviewer invitation code has expired."));

        assertTrue(userRepository.findByEmail("late@example.com").isEmpty());
    }

    private ReviewerInvitationCode createInvitation(String plainCode, LocalDateTime expiresAt) {
        ReviewerInvitationCode invitation = new ReviewerInvitationCode();
        invitation.setCodeHash(invitationService.hashInvitationCode(plainCode));
        invitation.setExpiresAt(expiresAt);
        return invitationRepository.save(invitation);
    }

    @Test
    void registerRejectsDuplicateEmail() throws Exception {
        String body = """
                {
                  "name": "Asha Rao",
                  "email": "asha@example.com",
                  "password": "StrongPass123"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("An account with this email already exists."));

        assertEquals(1, userRepository.count());
    }

    @Test
    void registerRejectsInvalidInput() throws Exception {
        String body = """
                {
                  "name": "",
                  "email": "not-an-email",
                  "password": "short"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists())
                .andExpect(jsonPath("$.fieldErrors.password").exists());
    }

    // ---------- Login ----------

    @Test
    void loginReturnsJwtForValidCredentials() throws Exception {
        registerLearner("Asha Rao", "asha@example.com", "StrongPass123");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "ASHA@example.com", "password": "StrongPass123"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.tokenType").value("Bearer"))
                .andExpect(jsonPath("$.expiresInMs").value(3600000))
                .andExpect(jsonPath("$.user.email").value("asha@example.com"))
                .andExpect(jsonPath("$.user.role").value("LEARNER"));
    }

    @Test
    void loginRejectsWrongPassword() throws Exception {
        registerLearner("Asha Rao", "asha@example.com", "StrongPass123");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "asha@example.com", "password": "WrongPass123"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password."));
    }

    @Test
    void loginRejectsUnknownEmail() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email": "nobody@example.com", "password": "StrongPass123"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password."));
    }

    // ---------- JWT authentication ----------

    @Test
    void meRequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Authentication is required to access this resource."));
    }

    @Test
    void meReturnsProfileWithValidToken() throws Exception {
        registerLearner("Asha Rao", "asha@example.com", "StrongPass123");
        String token = loginAndGetToken("asha@example.com", "StrongPass123");

        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("asha@example.com"))
                .andExpect(jsonPath("$.role").value("LEARNER"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void meRejectsInvalidToken() throws Exception {
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer invalid.token.value"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void meRejectsTokenSignedWithAnotherSecret() throws Exception {
        // Header and payload look like a JWT, but the signature is wrong.
        String fakeToken = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhc2hhQGV4YW1wbGUuY29tIn0.wrongsignature";
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + fakeToken))
                .andExpect(status().isUnauthorized());
    }

    // ---------- Role-based authorization ----------

    @Test
    void learnerCanOnlyAccessLearnerTestEndpoint() throws Exception {
        registerLearner("Asha Rao", "asha@example.com", "StrongPass123");
        String token = loginAndGetToken("asha@example.com", "StrongPass123");

        mockMvc.perform(get("/api/test/authenticated").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/test/learner").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Learner access granted to asha@example.com."));

        mockMvc.perform(get("/api/test/contributor").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/test/reviewer").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void contributorCanOnlyAccessContributorTestEndpoint() throws Exception {
        createUserWithRole("Cody Contributor", "cody@example.com", "StrongPass123", Role.CONTRIBUTOR);
        String token = loginAndGetToken("cody@example.com", "StrongPass123");

        mockMvc.perform(get("/api/test/contributor").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Contributor access granted to cody@example.com."));

        mockMvc.perform(get("/api/test/learner").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/test/reviewer").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void reviewerCanOnlyAccessReviewerTestEndpoint() throws Exception {
        createUserWithRole("Riya Reviewer", "riya@example.com", "StrongPass123", Role.REVIEWER);
        String token = loginAndGetToken("riya@example.com", "StrongPass123");

        mockMvc.perform(get("/api/test/reviewer").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Reviewer access granted to riya@example.com."));

        mockMvc.perform(get("/api/test/learner").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/test/contributor").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void protectedRoleEndpointRejectsAnonymousRequest() throws Exception {
        mockMvc.perform(get("/api/test/reviewer"))
                .andExpect(status().isUnauthorized());
    }

    // ---------- Helper methods ----------

    private void registerLearner(String name, String email, String password) throws Exception {
        String body = """
                {"name": "%s", "email": "%s", "password": "%s"}
                """.formatted(name, email, password);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated());
    }

    private void createUserWithRole(String name, String email, String password, Role role) {
        User user = new User();
        user.setName(name);
        user.setEmail(email.toLowerCase(Locale.ROOT));
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(role);
        user.setPreferredLanguage("English");
        userRepository.save(user);
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        String body = """
                {"email": "%s", "password": "%s"}
                """.formatted(email, password);

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        String token = json.get("token").asText();
        assertFalse(token.isBlank());
        return token;
    }
}
