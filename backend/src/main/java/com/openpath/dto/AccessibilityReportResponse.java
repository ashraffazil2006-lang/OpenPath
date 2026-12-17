package com.openpath.dto;

import java.util.List;

/**
 * Reviewer analytics and SDG 4 / SDG 10 accessibility report.
 * Resource views are strictly separated from learning-path enrollments, starts, and completions.
 */
public record AccessibilityReportResponse(
        long totalSubmittedResources,
        long pendingReviewResources,
        long changesRequestedResources,
        long rejectedResources,
        long totalReviewedResources,
        long approvedAndPublishedResources,
        long lowBandwidthApprovedResources,
        long captionsCoveredResources,
        long transcriptsCoveredResources,
        long keyboardNavigableResources,
        long altTextCoveredResources,
        long readableContrastResources,
        long accessibleFormatResources,
        long totalResourceViews,
        long totalLearningPathEnrollments,
        long learningPathsStarted,
        long totalLearningStepsCompleted,
        long learningPathsCompleted,
        List<LabelCount> resourcesByLanguage,
        List<LabelCount> resourcesByFormat,
        List<LabelCount> resourcesByStatus,
        List<LabelCount> resourcesByTopic,
        String sdgNote
) {
    public record LabelCount(String label, long count) {
    }
}
