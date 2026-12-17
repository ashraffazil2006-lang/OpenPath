package com.openpath.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public record ResourceRatingRequest(
        @Min(1) @Max(5) int overallRating,
        @Min(1) @Max(5) int clarityRating,
        @Min(1) @Max(5) int beginnerFriendliness,
        @Min(1) @Max(5) int practicalUsefulness,
        @Min(1) @Max(5) int accessibilityExperience,
        @Size(max = 2000) String writtenFeedback
) {
}
