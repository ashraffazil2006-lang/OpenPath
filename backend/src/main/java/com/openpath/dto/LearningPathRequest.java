package com.openpath.dto;

import com.openpath.enums.DifficultyLevel;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Request payload to create a structured LearningPath.
 */
public record LearningPathRequest(
        @NotBlank(message = "Path title is required.")
        @Size(min = 3, max = 180, message = "Title must be between 3 and 180 characters.")
        String title,

        @NotBlank(message = "Path description is required.")
        @Size(min = 10, max = 2500, message = "Description must be between 10 and 2500 characters.")
        String description,

        @NotBlank(message = "Topic is required.")
        @Size(max = 100, message = "Topic must be at most 100 characters.")
        String topic,

        @NotBlank(message = "Language is required.")
        @Size(max = 50, message = "Language must be at most 50 characters.")
        String language,

        @NotNull(message = "Difficulty level is required.")
        DifficultyLevel difficultyLevel
) {
}
