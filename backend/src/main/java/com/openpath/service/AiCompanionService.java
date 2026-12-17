package com.openpath.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.openpath.dto.AiCompanionRequest;
import com.openpath.dto.AiCompanionResponse;
import com.openpath.dto.PersonalNoteRequest;
import com.openpath.dto.PersonalNoteResponse;
import com.openpath.entity.LearningResource;
import com.openpath.entity.PersonalNote;
import com.openpath.entity.StudyTask;
import com.openpath.entity.User;
import com.openpath.exception.ForbiddenOperationException;
import com.openpath.exception.ResourceNotFoundException;
import com.openpath.repository.LearningResourceRepository;
import com.openpath.repository.PersonalNoteRepository;
import com.openpath.repository.StudyTaskRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Context-aware AI Companion and Personal Notes service.
 * - Keeps any external AI API key strictly on the backend (AI_API_KEY).
 * - If no API key is configured, transparently labels its response as a context-aware
 *   offline study helper (never pretending predefined/local text is a live LLM).
 */
@Service
public class AiCompanionService {

    private static final Logger log = LoggerFactory.getLogger(AiCompanionService.class);

    private final PersonalNoteRepository noteRepository;
    private final LearningResourceRepository resourceRepository;
    private final StudyTaskRepository taskRepository;
    private final ObjectMapper objectMapper;
    private final String aiApiKey;
    private final String aiApiUrl;
    private final String aiModel;

    public AiCompanionService(
            PersonalNoteRepository noteRepository,
            LearningResourceRepository resourceRepository,
            StudyTaskRepository taskRepository,
            ObjectMapper objectMapper,
            @Value("${app.ai.api-key:}") String aiApiKey,
            @Value("${app.ai.api-url:https://api.openai.com/v1/chat/completions}") String aiApiUrl,
            @Value("${app.ai.model:gpt-4o-mini}") String aiModel
    ) {
        this.noteRepository = noteRepository;
        this.resourceRepository = resourceRepository;
        this.taskRepository = taskRepository;
        this.objectMapper = objectMapper;
        this.aiApiKey = aiApiKey != null ? aiApiKey.trim() : "";
        this.aiApiUrl = aiApiUrl;
        this.aiModel = aiModel;
    }

    public AiCompanionResponse askCompanion(AiCompanionRequest request, User learner) {
        String language = request.preferredLanguage() != null && !request.preferredLanguage().isBlank()
                ? request.preferredLanguage().trim()
                : (learner.getPreferredLanguage() != null ? learner.getPreferredLanguage() : "English");

        String action = request.actionType() != null && !request.actionType().isBlank()
                ? request.actionType().trim().toUpperCase(Locale.ROOT)
                : "EXPLAIN_PAGE";

        String resourceTitle = "Current Learning Material";
        String licenseInfo = "Educational reference";
        if (request.resourceId() != null) {
            LearningResource res = resourceRepository.findById(request.resourceId()).orElse(null);
            if (res != null) {
                resourceTitle = res.getTitle() + " (" + res.getTopic() + ")";
                if (res.getContentLicense() != null) {
                    licenseInfo = res.getContentLicense();
                }
            }
        }

        String contextSnippet = buildContextSnippet(request);

        String fallbackLabel = "Offline Study Helper (No AI_API_KEY configured)";
        String fallbackDisclaimer = "Mock/Local Study Helper active because no external AI_API_KEY is configured on the backend. This uses your current page text directly rather than a live LLM.";

        if (!aiApiKey.isBlank()) {
            try {
                String liveAnswer = callExternalAiProvider(resourceTitle, licenseInfo, request, language, action, contextSnippet);
                return new AiCompanionResponse(
                        liveAnswer,
                        language,
                        action,
                        true,
                        "Live AI Companion (" + aiModel + ")",
                        "AI-generated private study assistance based on the current page context. Not an officially reviewed OpenPath resource."
                );
            } catch (Exception ex) {
                log.warn("Live AI request failed, falling back to transparent offline helper: {}", ex.getMessage());
                fallbackLabel = "Offline Study Helper (Live AI temporarily unavailable)";
                fallbackDisclaimer = "The configured live AI provider could not respond right now, so OpenPath fell back to the local page study helper.";
            }
        }

        // Transparent local context-aware study helper when AI_API_KEY is not configured or temporarily unreachable.
        String offlineAnswer = buildTransparentOfflineHelperResponse(resourceTitle, licenseInfo, request, language, action, contextSnippet);
        return new AiCompanionResponse(
                offlineAnswer,
                language,
                action,
                false,
                fallbackLabel,
                fallbackDisclaimer
        );
    }

    @Transactional
    public PersonalNoteResponse saveNote(PersonalNoteRequest request, User learner) {
        LearningResource resource = null;
        if (request.resourceId() != null) {
            resource = resourceRepository.findById(request.resourceId())
                    .orElseThrow(() -> new ResourceNotFoundException("Resource not found."));
        }
        StudyTask task = null;
        if (request.studyTaskId() != null) {
            task = taskRepository.findById(request.studyTaskId())
                    .orElseThrow(() -> new ResourceNotFoundException("Study task not found."));
            if (!task.getLearner().getId().equals(learner.getId())) {
                throw new ForbiddenOperationException("You can only attach notes to your own tasks.");
            }
        }

        PersonalNote note = new PersonalNote();
        note.setLearner(learner);
        note.setResource(resource);
        note.setStudyTask(task);
        note.setPageNumber(request.pageNumber());
        note.setTitle(request.title().trim());
        note.setContent(request.content().trim());
        note.setAiGenerated(request.aiGenerated());

        PersonalNote saved = noteRepository.save(note);
        return toNoteResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<PersonalNoteResponse> getMyNotes(Long resourceId, User learner) {
        List<PersonalNote> notes = resourceId != null
                ? noteRepository.findByLearnerIdAndResourceIdOrderByUpdatedAtDesc(learner.getId(), resourceId)
                : noteRepository.findByLearnerIdOrderByUpdatedAtDesc(learner.getId());
        List<PersonalNoteResponse> responses = new ArrayList<>();
        for (PersonalNote n : notes) {
            responses.add(toNoteResponse(n));
        }
        return responses;
    }

    @Transactional
    public void deleteNote(Long noteId, User learner) {
        PersonalNote note = noteRepository.findById(noteId)
                .orElseThrow(() -> new ResourceNotFoundException("Note not found."));
        if (!note.getLearner().getId().equals(learner.getId())) {
            throw new ForbiddenOperationException("You can only delete your own notes.");
        }
        noteRepository.delete(note);
    }

    private String callExternalAiProvider(
            String resourceTitle,
            String licenseInfo,
            AiCompanionRequest req,
            String language,
            String action,
            String contextSnippet
    ) throws Exception {
        String systemPrompt = """
                You are OpenPath AI Companion, an inclusive educational tutor.
                Explain concepts clearly for college/beginner learners in the requested language (%s).
                Base your answers on the current textbook page excerpt, selected text, and earlier turns in this conversation.
                Respect copyright: never reproduce an entire copyrighted book; provide focused explanations, summaries, examples, or short page-level translations only where permitted (license: %s).
                If the extracted text is empty (e.g. a scanned image PDF), explicitly state that text could not be extracted from the page.
                """.formatted(language, licenseInfo);

        String userPrompt = """
                Resource: %s
                Page Number: %s
                Action: %s
                Target Language: %s
                Selected Text: %s
                Page Text Excerpt: %s
                Learner Question: %s
                """.formatted(
                resourceTitle,
                req.pageNumber() != null ? req.pageNumber() : "N/A",
                action,
                language,
                req.selectedText() != null ? req.selectedText() : "(none)",
                contextSnippet,
                req.question()
        );

        // Keep system instructions first, followed by up to the last 6 conversation turns, then the current prompt.
        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", systemPrompt));
        if (req.history() != null && !req.history().isEmpty()) {
            int startIndex = Math.max(0, req.history().size() - 6);
            for (int i = startIndex; i < req.history().size(); i++) {
                AiCompanionRequest.ConversationTurn turn = req.history().get(i);
                if (turn == null || turn.content() == null || turn.content().isBlank()) {
                    continue;
                }
                String normalizedRole = "assistant".equalsIgnoreCase(turn.role()) ? "assistant" : "user";
                messages.add(Map.of("role", normalizedRole, "content", turn.content().trim()));
            }
        }
        messages.add(Map.of("role", "user", "content", userPrompt));

        Map<String, Object> payload = Map.of(
                "model", aiModel,
                "messages", messages,
                "temperature", 0.4
        );

        HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
        HttpRequest httpRequest = HttpRequest.newBuilder()
                .uri(URI.create(aiApiUrl))
                .timeout(Duration.ofSeconds(30))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + aiApiKey)
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                .build();

        HttpResponse<String> response = client.send(httpRequest, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IllegalStateException("AI provider returned status " + response.statusCode());
        }

        JsonNode root = objectMapper.readTree(response.body());
        JsonNode choices = root.path("choices");
        if (!choices.isArray() || choices.isEmpty()) {
            throw new IllegalStateException("AI provider returned no choices");
        }
        String answer = choices.get(0).path("message").path("content").asText("").trim();
        if (answer.isEmpty()) {
            throw new IllegalStateException("AI provider returned an empty message");
        }
        return answer;
    }

    private String buildTransparentOfflineHelperResponse(
            String resourceTitle,
            String licenseInfo,
            AiCompanionRequest req,
            String language,
            String action,
            String contextSnippet
    ) {
        String pageLabel = req.pageNumber() != null ? "Page " + req.pageNumber() : "Current section";
        String focusText = req.selectedText() != null && !req.selectedText().isBlank()
                ? req.selectedText().trim()
                : contextSnippet;

        if (focusText.isBlank()) {
            return "[Offline Study Helper — No AI_API_KEY configured]\n\n"
                    + "Resource: " + resourceTitle + " (" + pageLabel + ")\n"
                    + "Notice: No extractable text was found on this page (it may be a scanned PDF or diagram-only page, or no text was selected).\n"
                    + "Tip: Select a paragraph or paste code/notes into the question box, or configure AI_API_KEY in the backend .env for live multilingual AI answers.";
        }

        String preview = focusText.length() > 360 ? focusText.substring(0, 360) + "..." : focusText;

        return switch (action) {
            case "PRACTICE_QUESTIONS" -> """
                    [Offline Study Helper — No AI_API_KEY configured]
                    Resource: %s (%s) · Target Language: %s

                    Practice Questions derived from your current page excerpt:
                    1. In your own words, what is the main concept introduced in: "%s"?
                    2. Identify one key rule, keyword, or formula mentioned on this page and write a 3-line example.
                    3. What common mistake could occur if you skip a step described here?

                    (Configure AI_API_KEY on the backend to generate adaptive live AI quizzes in %s.)
                    """.formatted(resourceTitle, pageLabel, language, preview, language);
            case "REAL_WORLD_EXAMPLE" -> """
                    [Offline Study Helper — No AI_API_KEY configured]
                    Resource: %s (%s) · Target Language: %s

                    Context Excerpt: "%s"

                    How to connect this to a real-world analogy:
                    - Break the excerpt into Input -> Processing Rule -> Output.
                    - Compare it to an everyday workflow (such as checking an ID card before entering a library, or following a numbered recipe).
                    - Try rewriting one sentence from this page using a small Java or daily-life example.
                    """.formatted(resourceTitle, pageLabel, language, preview);
            case "EXPLAIN_CODE" -> """
                    [Offline Study Helper — No AI_API_KEY configured]
                    Resource: %s (%s)

                    Code / Excerpt Detected:
                    "%s"

                    Step-by-step code reading guide:
                    1. Check inputs/variables declared first.
                    2. Trace any conditions (`if`/`else`) or loops (`for`/`while`) line by line.
                    3. Note what value is returned or printed at the end.
                    """.formatted(resourceTitle, pageLabel, preview);
            case "TRANSLATE_PAGE" -> """
                    [Offline Study Helper — No AI_API_KEY configured]
                    Resource: %s (%s) · License: %s · Requested Language: %s

                    Page-level translation is enabled only for permitted open-licensed pages when live AI_API_KEY is configured on the backend.
                    Current excerpt captured safely for your notes:
                    "%s"
                    """.formatted(resourceTitle, pageLabel, licenseInfo, language, preview);
            default -> """
                    [Offline Study Helper — No AI_API_KEY configured]
                    Resource: %s (%s) · Target Language: %s
                    Your Question: %s

                    Key Excerpt from Current Page:
                    "%s"

                    Structured Study Breakdown:
                    1. Core Idea: Focus on the main definition or rule in the highlighted lines above.
                    2. Step-by-Step Reading: Read one sentence at a time and test any example mentally.
                    3. Note Saving: You can save this breakdown to your Personal Notes below.

                    (Set AI_API_KEY in .env to enable live multilingual AI explanations in %s.)
                    """.formatted(resourceTitle, pageLabel, language, req.question(), preview, language);
        };
    }

    private String buildContextSnippet(AiCompanionRequest req) {
        if (req.pageText() != null && !req.pageText().isBlank()) {
            String trimmed = req.pageText().trim();
            return trimmed.length() > 2000 ? trimmed.substring(0, 2000) : trimmed;
        }
        return "";
    }

    private PersonalNoteResponse toNoteResponse(PersonalNote n) {
        return new PersonalNoteResponse(
                n.getId(),
                n.getResource() != null ? n.getResource().getId() : null,
                n.getResource() != null ? n.getResource().getTitle() : null,
                n.getStudyTask() != null ? n.getStudyTask().getId() : null,
                n.getPageNumber(),
                n.getTitle(),
                n.getContent(),
                n.isAiGenerated(),
                n.getCreatedAt(),
                n.getUpdatedAt()
        );
    }
}
