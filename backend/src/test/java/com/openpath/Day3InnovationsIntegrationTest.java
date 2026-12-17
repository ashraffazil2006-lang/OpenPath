package com.openpath;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.openpath.entity.User;
import com.openpath.enums.Role;
import com.openpath.repository.UserRepository;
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
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Locale;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Day 3 Innovations Integration Tests:
 * - Study Planner goals, recurring task end-date bounds, rescheduling, actual sessions, and dashboard analytics
 * - Ratings & Reviews (engagement guard, upsert/edit, moderation reports)
 * - Community Learning Experiences & "Use This Study Plan"
 * - Context-aware AI Companion transparent fallback & Personal Notes
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class Day3InnovationsIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String learnerToken;
    private String otherLearnerToken;
    private String contributorToken;
    private String reviewerToken;

    @BeforeEach
    void setupUsers() throws Exception {
        createUser("Asha Learner", "asha.d3@openpath.local", "StrongPass123", Role.LEARNER, "Telugu");
        createUser("Ravi Learner", "ravi.d3@openpath.local", "StrongPass123", Role.LEARNER, "English");
        createUser("Cody Contributor", "cody.d3@openpath.local", "StrongPass123", Role.CONTRIBUTOR, "English");
        createUser("Riya Reviewer", "riya.d3@openpath.local", "StrongPass123", Role.REVIEWER, "English");

        learnerToken = login("asha.d3@openpath.local", "StrongPass123");
        otherLearnerToken = login("ravi.d3@openpath.local", "StrongPass123");
        contributorToken = login("cody.d3@openpath.local", "StrongPass123");
        reviewerToken = login("riya.d3@openpath.local", "StrongPass123");
    }

    @Test
    void studyPlannerGoalsRecurringTasksSessionsAndAnalytics() throws Exception {
        LocalDate today = LocalDate.now();
        LocalDate end = today.plusDays(4);

        // 1. Create study goal (daily 180 mins = 60 tutorial + 60 practice + 60 project), then test edit + cross-learner 403 + delete
        MvcResult goalRes = mockMvc.perform(post("/api/study-planner/goals")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "subject": "Java",
                                  "goalTitle": "Learn Java in 30 days",
                                  "startDate": "%s",
                                  "endDate": "%s",
                                  "targetDate": "%s",
                                  "dailyMinutes": 180,
                                  "tutorialMinutes": 60,
                                  "practiceMinutes": 60,
                                  "projectMinutes": 60,
                                  "revisionMinutes": 0,
                                  "preferredDays": "MON,TUE,WED,THU,FRI,SAT,SUN",
                                  "generateTasks": true
                                }
                                """.formatted(today, end, end)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.subject").value("Java"))
                .andReturn();
        long goalId = objectMapper.readTree(goalRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(put("/api/study-planner/goals/" + goalId)
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "subject": "Core Java",
                                  "goalTitle": "Learn Core Java in 30 days",
                                  "startDate": "%s",
                                  "endDate": "%s",
                                  "targetDate": "%s",
                                  "dailyMinutes": 180,
                                  "tutorialMinutes": 60,
                                  "practiceMinutes": 60,
                                  "projectMinutes": 45,
                                  "revisionMinutes": 15,
                                  "preferredDays": "MON,TUE,WED,THU,FRI",
                                  "generateTasks": false
                                }
                                """.formatted(today, end, end)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.subject").value("Core Java"));

        mockMvc.perform(delete("/api/study-planner/goals/" + goalId)
                        .header("Authorization", "Bearer " + otherLearnerToken))
                .andExpect(status().isForbidden());

        // 2. Create a daily recurring task with explicit end date (today + 2) -> must produce exactly 3 tasks
        MvcResult recResult = mockMvc.perform(post("/api/study-planner/tasks")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "Daily Java Flashcards",
                                  "category": "REVISION",
                                  "plannedMinutes": 20,
                                  "scheduledDate": "%s",
                                  "recurrenceType": "DAILY",
                                  "recurrenceStartDate": "%s",
                                  "recurrenceEndDate": "%s",
                                  "reminderEnabled": true,
                                  "reminderTime": "20:00"
                                }
                                """.formatted(today, today, today.plusDays(2))))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode createdTasks = objectMapper.readTree(recResult.getResponse().getContentAsString());
        assertEquals(3, createdTasks.size());
        long firstTaskId = createdTasks.get(0).get("id").asLong();

        // 3. Cannot reschedule recurring task past its recurrenceEndDate (422)
        mockMvc.perform(patch("/api/study-planner/tasks/" + firstTaskId + "/reschedule")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"scheduledDate\": \"" + today.plusDays(10) + "\"}"))
                .andExpect(status().isUnprocessableEntity());

        // 4. Other learner cannot modify Asha's task (403)
        mockMvc.perform(patch("/api/study-planner/tasks/" + firstTaskId + "/status")
                        .header("Authorization", "Bearer " + otherLearnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"COMPLETED\"}"))
                .andExpect(status().isForbidden());

        // 5. Complete task & record actual study session (kept separate from planned minutes)
        mockMvc.perform(patch("/api/study-planner/tasks/" + firstTaskId + "/status")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\": \"COMPLETED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        mockMvc.perform(post("/api/study-planner/sessions")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "studyTaskId": %d,
                                  "category": "REVISION",
                                  "studyDate": "%s",
                                  "durationMinutes": 35,
                                  "notes": "Completed flashcards cleanly"
                                }
                                """.formatted(firstTaskId, today)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.durationMinutes").value(35));

        // 6. Verify dashboard analytics reflects actual DB values
        mockMvc.perform(get("/api/study-planner/analytics")
                        .header("Authorization", "Bearer " + learnerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.todayCompletedTasks").value(1))
                .andExpect(jsonPath("$.learningStreakDays").value(1))
                .andExpect(jsonPath("$.totalActualHours").value(0.6));

        mockMvc.perform(delete("/api/study-planner/goals/" + goalId)
                        .header("Authorization", "Bearer " + learnerToken))
                .andExpect(status().isOk());
    }

    @Test
    void ratingsModerationCommunityAdoptPlanAndAiCompanion() throws Exception {
        long resId = createAndApproveResource("Java Streams PDF");

        // 1. Rating without engagement is blocked (422)
        String ratingBody = """
                {
                  "overallRating": 5,
                  "clarityRating": 5,
                  "beginnerFriendliness": 4,
                  "practicalUsefulness": 5,
                  "accessibilityExperience": 5,
                  "writtenFeedback": "Very easy to read on mobile."
                }
                """;
        mockMvc.perform(post("/api/resources/" + resId + "/ratings")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(ratingBody))
                .andExpect(status().isUnprocessableEntity());

        // 2. View resource -> now engagement exists -> rate & edit rating
        mockMvc.perform(get("/api/resources/" + resId)
                        .header("Authorization", "Bearer " + learnerToken))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/resources/" + resId + "/ratings")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(ratingBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.overallRating").value(5));

        // Contributor can read learner ratings on their resources
        mockMvc.perform(get("/api/contributor/ratings")
                        .header("Authorization", "Bearer " + contributorToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].writtenFeedback").value("Very easy to read on mobile."));

        // 3. Share community experience, vote helpful, adopt study plan, report & moderate
        MvcResult expRes = mockMvc.perform(post("/api/community/experiences")
                        .header("Authorization", "Bearer " + otherLearnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "topic": "Java",
                                  "title": "How I Learned Java in 30 Days",
                                  "initialLevel": "BEGINNER",
                                  "studyDurationDays": 30,
                                  "dailyStudyHours": 3.0,
                                  "dailyScheduleSummary": "1h tutorial, 1h practice, 1h mini-project",
                                  "tutorialMinutes": 60,
                                  "practiceMinutes": 60,
                                  "projectMinutes": 60,
                                  "revisionMinutes": 0,
                                  "whatLearned": "Core Java, OOP, Collections, and simple JDBC.",
                                  "resourcesUsed": "OpenPath Java Handbook",
                                  "learningTechniques": "Code every concept immediately after reading.",
                                  "selfReportedAchievement": "Built a console library app"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.selfReported").value(true))
                .andReturn();
        long expId = objectMapper.readTree(expRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/community/experiences/" + expId + "/helpful")
                        .header("Authorization", "Bearer " + learnerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.helpfulCount").value(1));

        mockMvc.perform(post("/api/community/experiences/" + expId + "/adopt")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "startDate": "%s",
                                  "durationDays": 7,
                                  "dailyMinutes": 120,
                                  "preferredDays": "MON,TUE,WED,THU,FRI"
                                }
                                """.formatted(LocalDate.now())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.dailyMinutes").value(120));

        // Report experience and Reviewer hides it
        MvcResult repRes = mockMvc.perform(post("/api/reports")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "targetType": "EXPERIENCE",
                                  "targetId": %d,
                                  "reason": "Test moderation check"
                                }
                                """.formatted(expId)))
                .andExpect(status().isCreated())
                .andReturn();
        long reportId = objectMapper.readTree(repRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/moderation/reports/" + reportId)
                        .header("Authorization", "Bearer " + reviewerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "status": "ACTION_TAKEN",
                                  "hideTargetContent": true,
                                  "resolutionNote": "Hidden during moderation test"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTION_TAKEN"));

        // 4. Context-aware AI Companion (transparent offline fallback in test env) + multi-turn history + Personal Note
        MvcResult aiRes = mockMvc.perform(post("/api/ai/ask")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "resourceId": %d,
                                  "pageNumber": 2,
                                  "pageText": "A class is a blueprint for creating objects in Java.",
                                  "question": "Explain this in simple terms",
                                  "actionType": "EXPLAIN_PAGE",
                                  "preferredLanguage": "Telugu"
                                }
                                """.formatted(resId)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode aiJson = objectMapper.readTree(aiRes.getResponse().getContentAsString());
        assertFalse(aiJson.get("liveAi").asBoolean());
        assertTrue(aiJson.get("modeLabel").asText().contains("Offline Study Helper"));

        MvcResult followUpRes = mockMvc.perform(post("/api/ai/ask")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "resourceId": %d,
                                  "pageNumber": 2,
                                  "pageText": "A class is a blueprint for creating objects in Java.",
                                  "question": "Give a simple real-world example of that.",
                                  "actionType": "REAL_WORLD_EXAMPLE",
                                  "preferredLanguage": "English",
                                  "history": [
                                    { "role": "user", "content": "Explain this in simple terms" },
                                    { "role": "assistant", "content": "A class is like a house plan, and an object is a real house." }
                                  ]
                                }
                                """.formatted(resId)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode followUpJson = objectMapper.readTree(followUpRes.getResponse().getContentAsString());
        assertFalse(followUpJson.get("liveAi").asBoolean());
        assertEquals("English", followUpJson.get("targetLanguage").asText());

        MvcResult noteRes = mockMvc.perform(post("/api/notes")
                        .header("Authorization", "Bearer " + learnerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "resourceId": %d,
                                  "pageNumber": 2,
                                  "title": "Class vs Object Note",
                                  "content": "Class is a blueprint; object is an instance.",
                                  "aiGenerated": true
                                }
                                """.formatted(resId)))
                .andExpect(status().isCreated())
                .andReturn();
        long noteId = objectMapper.readTree(noteRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(delete("/api/notes/" + noteId)
                        .header("Authorization", "Bearer " + learnerToken))
                .andExpect(status().isOk());
    }

    private long createAndApproveResource(String title) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/resources")
                        .header("Authorization", "Bearer " + contributorToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "title": "%s",
                                  "description": "Approved educational resource for Day 3 tests.",
                                  "topic": "Java",
                                  "language": "English",
                                  "difficultyLevel": "BEGINNER",
                                  "format": "PDF",
                                  "estimatedDurationMinutes": 25,
                                  "resourceUrl": "/samples/openpath-java-basics-sample.pdf",
                                  "fileSizeKb": 180,
                                  "lowBandwidthFriendly": true,
                                  "hasCaptions": false,
                                  "hasTranscript": true,
                                  "keyboardNavigable": true,
                                  "altTextProvided": true,
                                  "readableContrast": true,
                                  "accessibleFormat": true
                                }
                                """.formatted(title)))
                .andExpect(status().isCreated())
                .andReturn();
        long id = objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/resources/" + id + "/review")
                        .header("Authorization", "Bearer " + reviewerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "metadataComplete": true,
                                  "captionsStatus": "NOT_APPLICABLE",
                                  "transcriptsStatus": "YES",
                                  "keyboardNavigationStatus": "YES",
                                  "altTextStatus": "YES",
                                  "colorContrastStatus": "YES",
                                  "accessibleFormatStatus": "YES",
                                  "decision": "APPROVED",
                                  "feedback": "Approved"
                                }
                                """))
                .andExpect(status().isOk());
        return id;
    }

    private void createUser(String name, String email, String password, Role role, String language) {
        User u = new User();
        u.setName(name);
        u.setEmail(email.toLowerCase(Locale.ROOT));
        u.setPasswordHash(passwordEncoder.encode(password));
        u.setRole(role);
        u.setPreferredLanguage(language);
        userRepository.save(u);
    }

    private String login(String email, String password) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("token").asText();
    }
}
