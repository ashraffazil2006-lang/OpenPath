package com.openpath.dto;

import java.util.List;

/**
 * Detailed view of one resource, separating contributor metadata from latest reviewer audit,
 * plus alternative approved resources on the same topic.
 */
public record ResourceDetailResponse(
        ResourceResponse resource,
        AccessibilityReviewResponse latestReview,
        List<ResourceResponse> alternativeResources
) {
}
