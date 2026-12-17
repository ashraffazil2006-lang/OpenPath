package com.openpath.dto;

import com.openpath.enums.DifficultyLevel;
import com.openpath.enums.ResourceFormat;

import java.time.LocalDateTime;

public record LearnerPreferenceResponse(
        String preferredLanguage,
        DifficultyLevel preferredDifficulty,
        ResourceFormat preferredFormat,
        boolean lowBandwidthOnly,
        boolean requireCaptions,
        boolean requireTranscripts,
        boolean requireKeyboardNav,
        boolean remindersEnabled,
        String reminderTime,
        LocalDateTime updatedAt
) {
}
