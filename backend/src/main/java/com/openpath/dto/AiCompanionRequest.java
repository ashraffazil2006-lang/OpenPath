package com.openpath.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record AiCompanionRequest(
        Long resourceId,
        Integer pageNumber,

        @Size(max = 6000)
        String pageText,

        @Size(max = 2000)
        String selectedText,

        @NotBlank(message = "Please choose an action or ask a question.")
        @Size(max = 1200)
        String question,

        @Size(max = 50)
        String actionType,

        @Size(max = 50)
        String preferredLanguage,

        @Size(max = 12)
        List<@Valid ConversationTurn> history
) {
    public record ConversationTurn(
            @Size(max = 20)
            String role,

            @Size(max = 2500)
            String content
    ) {
    }
}
