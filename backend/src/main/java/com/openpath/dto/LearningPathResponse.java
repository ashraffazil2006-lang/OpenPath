package com.openpath.dto;

import com.openpath.enums.DifficultyLevel;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Complete LearningPath view with ordered steps and optional learner enrollment summary.
 */
public record LearningPathResponse(
        Long id,
        String title,
        String description,
        String topic,
        String language,
        DifficultyLevel difficultyLevel,
        boolean published,
        Long creatorId,
        String creatorName,
        int totalSteps,
        int totalDurationMinutes,
        Long enrollmentId,
        Integer progressPercentage,
        List<PathItemResponse> items,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
