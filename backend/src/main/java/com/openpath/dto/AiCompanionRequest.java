package com.openpath.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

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
        String preferredLanguage
) {
}
