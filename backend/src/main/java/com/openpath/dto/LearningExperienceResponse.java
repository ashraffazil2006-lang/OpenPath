package com.openpath.dto;

import com.openpath.enums.DifficultyLevel;

import java.time.LocalDateTime;

public record LearningExperienceResponse(
        Long id,
        Long authorId,
        String authorName,
        String topic,
        String title,
        DifficultyLevel initialLevel,
        int studyDurationDays,
        double dailyStudyHours,
        String dailyScheduleSummary,
        int tutorialMinutes,
        int practiceMinutes,
        int projectMinutes,
        int revisionMinutes,
        String whatLearned,
        String resourcesUsed,
        String learningTechniques,
        String tipsAndTricks,
        String commonMistakes,
        String practiceStrategies,
        String projectExperience,
        String selfReportedAchievement,
        boolean selfReported,
        int helpfulCount,
        boolean votedHelpfulByMe,
        boolean bookmarkedByMe,
        LocalDateTime createdAt
) {
}
