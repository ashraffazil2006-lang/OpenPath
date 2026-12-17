package com.openpath.dto;

import com.openpath.enums.DifficultyLevel;
import com.openpath.enums.ResourceFormat;
import com.openpath.enums.ResourceStatus;

import java.time.LocalDateTime;

/**
 * Full resource view returned by the API.
 * Contributor-reported accessibility booleans and reviewer feedback are kept distinct.
 */
public record ResourceResponse(
        Long id,
        String title,
        String description,
        String topic,
        String language,
        DifficultyLevel difficultyLevel,
        ResourceFormat format,
        Integer estimatedDurationMinutes,
        String resourceUrl,
        Integer fileSizeKb,
        boolean lowBandwidthFriendly,
        boolean hasCaptions,
        boolean hasTranscript,
        boolean keyboardNavigable,
        boolean altTextProvided,
        boolean readableContrast,
        boolean accessibleFormat,
        String accessibilityNotes,
        String contentLicense,
        ResourceStatus status,
        boolean published,
        String contributorName,
        Long contributorId,
        String reviewerName,
        String reviewerFeedback,
        LocalDateTime reviewedAt,
        double averageRating,
        int ratingCount,
        boolean bookmarked,
        long viewCount,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
