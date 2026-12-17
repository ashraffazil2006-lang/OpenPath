package com.openpath.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record StudyGoalRequest(
        @NotBlank(message = "Subject is required.")
        @Size(max = 150)
        String subject,

        @NotBlank(message = "Goal title is required.")
        @Size(max = 180)
        String goalTitle,

        Long learningPathId,

        @NotNull(message = "Start date is required.")
        LocalDate startDate,

        @NotNull(message = "End date is required.")
        LocalDate endDate,

        @NotNull(message = "Target date is required.")
        LocalDate targetDate,

        @Min(value = 15, message = "Daily study time must be at least 15 minutes.")
        @Max(value = 960, message = "Daily study time must be at most 960 minutes.")
        int dailyMinutes,

        @Min(0) int tutorialMinutes,
        @Min(0) int practiceMinutes,
        @Min(0) int projectMinutes,
        @Min(0) int revisionMinutes,

        @NotBlank(message = "Preferred study days are required.")
        @Size(max = 60)
        String preferredDays,

        boolean generateTasks
) {
}
