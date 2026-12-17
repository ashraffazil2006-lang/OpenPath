package com.openpath.dto;

import com.openpath.enums.EnrollmentStatus;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Enrollment and step-by-step progress details for a Learner.
 */
public record EnrollmentResponse(
        Long id,
        Long learningPathId,
        String learningPathTitle,
        String topic,
        String language,
        EnrollmentStatus status,
        int progressPercentage,
        int completedSteps,
        int totalSteps,
        LocalDateTime enrolledAt,
        LocalDateTime completedAt,
        List<ProgressItemResponse> items
) {
}
