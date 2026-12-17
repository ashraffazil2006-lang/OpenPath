package com.openpath.dto;

import com.openpath.enums.DifficultyLevel;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record LearningExperienceRequest(
        @NotBlank(message = "Topic is required.")
        @Size(max = 100)
        String topic,

        @NotBlank(message = "Title is required.")
        @Size(max = 180)
        String title,

        @NotNull(message = "Initial knowledge level is required.")
        DifficultyLevel initialLevel,

        @Min(1) @Max(365)
        int studyDurationDays,

        @DecimalMin("0.5") @DecimalMax("16.0")
        double dailyStudyHours,

        @NotBlank(message = "Daily schedule summary is required.")
        @Size(max = 500)
        String dailyScheduleSummary,

        @Min(0) int tutorialMinutes,
        @Min(0) int practiceMinutes,
        @Min(0) int projectMinutes,
        @Min(0) int revisionMinutes,

        @NotBlank(message = "Please describe what you learned.")
        @Size(max = 3000)
        String whatLearned,

        @NotBlank(message = "Resources used is required.")
        @Size(max = 600)
        String resourcesUsed,

        @NotBlank(message = "Learning techniques are required.")
        @Size(max = 600)
        String learningTechniques,

        @Size(max = 600) String tipsAndTricks,
        @Size(max = 600) String commonMistakes,
        @Size(max = 600) String practiceStrategies,
        @Size(max = 600) String projectExperience,
        @Size(max = 300) String selfReportedAchievement
) {
}
