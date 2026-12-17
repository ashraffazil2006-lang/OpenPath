package com.openpath.dto;

import java.util.List;

/**
 * Rule-based personalized resource recommendation with explicit match explanations.
 */
public record RecommendedResourceResponse(
        ResourceResponse resource,
        int matchScore,
        List<String> matchReasons
) {
}
