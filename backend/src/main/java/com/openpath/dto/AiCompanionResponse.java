package com.openpath.dto;

/**
 * AI Companion response with transparent labeling:
 * liveAi=true when returned by an external AI provider via backend AI_API_KEY,
 * liveAi=false when running in transparent local context-aware fallback mode.
 */
public record AiCompanionResponse(
        String answer,
        String targetLanguage,
        String actionType,
        boolean liveAi,
        String modeLabel,
        String disclaimer
) {
}
