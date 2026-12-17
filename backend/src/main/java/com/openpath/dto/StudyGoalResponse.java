package com.openpath.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record StudyGoalResponse(
        Long id,
        String subject,
        String goalTitle,
        Long learningPathId,
        String learningPathTitle,
        LocalDate startDate,
        LocalDate endDate,
        LocalDate targetDate,
        int dailyMinutes,
        int tutorialMinutes,
        int practiceMinutes,
        int projectMinutes,
        int revisionMinutes,
        String preferredDays,
        boolean active,
        LocalDateTime createdAt
) {
}
