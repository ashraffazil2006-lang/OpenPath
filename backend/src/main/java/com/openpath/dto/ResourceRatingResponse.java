package com.openpath.dto;

import java.time.LocalDateTime;

public record ResourceRatingResponse(
        Long id,
        Long resourceId,
        String resourceTitle,
        Long learnerId,
        String learnerName,
        int overallRating,
        int clarityRating,
        int beginnerFriendliness,
        int practicalUsefulness,
        int accessibilityExperience,
        String writtenFeedback,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
