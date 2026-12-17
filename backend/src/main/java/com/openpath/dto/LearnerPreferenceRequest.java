package com.openpath.dto;

import com.openpath.enums.DifficultyLevel;
import com.openpath.enums.ResourceFormat;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LearnerPreferenceRequest(
        @NotBlank(message = "Preferred language is required.")
        @Size(max = 50, message = "Preferred language must be at most 50 characters.")
        String preferredLanguage,

        DifficultyLevel preferredDifficulty,
        ResourceFormat preferredFormat,
        boolean lowBandwidthOnly,
        boolean requireCaptions,
        boolean requireTranscripts,
        boolean requireKeyboardNav,
        boolean remindersEnabled,

        @Size(max = 10, message = "Reminder time must be at most 10 characters.")
        String reminderTime
) {
}
