package com.openpath.service;

import com.openpath.dto.AccessibilityReportResponse;
import com.openpath.dto.AccessibilityReportResponse.LabelCount;
import com.openpath.entity.LearningResource;
import com.openpath.enums.EnrollmentStatus;
import com.openpath.enums.ResourceStatus;
import com.openpath.repository.AccessibilityReviewRepository;
import com.openpath.repository.EnrollmentRepository;
import com.openpath.repository.LearningResourceRepository;
import com.openpath.repository.ProgressRepository;
import com.openpath.repository.ResourceViewRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Generates Reviewer analytics and SDG 4 / SDG 10 accessibility reports
 * strictly from recorded database rows.
 */
@Service
public class AnalyticsReportService {

    private final LearningResourceRepository resourceRepository;
    private final AccessibilityReviewRepository reviewRepository;
    private final ResourceViewRepository viewRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final ProgressRepository progressRepository;

    public AnalyticsReportService(
            LearningResourceRepository resourceRepository,
            AccessibilityReviewRepository reviewRepository,
            ResourceViewRepository viewRepository,
            EnrollmentRepository enrollmentRepository,
            ProgressRepository progressRepository
    ) {
        this.resourceRepository = resourceRepository;
        this.reviewRepository = reviewRepository;
        this.viewRepository = viewRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.progressRepository = progressRepository;
    }

    @Transactional(readOnly = true)
    public AccessibilityReportResponse getAccessibilityReport(
            LocalDate startDate,
            LocalDate endDate,
            ResourceStatus statusFilter,
            String topicFilter
    ) {
        List<LearningResource> allResources = resourceRepository.findAll();
        List<LearningResource> filtered = new ArrayList<>();

        LocalDateTime startDateTime = startDate != null ? startDate.atStartOfDay() : null;
        LocalDateTime endDateTime = endDate != null ? endDate.atTime(LocalTime.MAX) : null;

        for (LearningResource r : allResources) {
            if (statusFilter != null && r.getStatus() != statusFilter) {
                continue;
            }
            if (topicFilter != null && !topicFilter.isBlank()
                    && !r.getTopic().equalsIgnoreCase(topicFilter.trim())) {
                continue;
            }
            if (startDateTime != null && r.getCreatedAt().isBefore(startDateTime)) {
                continue;
            }
            if (endDateTime != null && r.getCreatedAt().isAfter(endDateTime)) {
                continue;
            }
            filtered.add(r);
        }

        long pending = 0;
        long changesRequested = 0;
        long rejected = 0;
        long approvedPublished = 0;
        long lowBandwidth = 0;
        long captions = 0;
        long transcripts = 0;
        long keyboardNav = 0;
        long altText = 0;
        long contrast = 0;
        long accessibleFormat = 0;

        Map<String, Long> byLanguage = new LinkedHashMap<>();
        Map<String, Long> byFormat = new LinkedHashMap<>();
        Map<String, Long> byStatus = new LinkedHashMap<>();
        Map<String, Long> byTopic = new LinkedHashMap<>();

        for (LearningResource r : filtered) {
            if (r.getStatus() == ResourceStatus.PENDING_REVIEW) {
                pending++;
            } else if (r.getStatus() == ResourceStatus.CHANGES_REQUESTED) {
                changesRequested++;
            } else if (r.getStatus() == ResourceStatus.REJECTED) {
                rejected++;
            } else if (r.getStatus() == ResourceStatus.APPROVED && r.isPublished()) {
                approvedPublished++;
            }

            if (r.isPublished()) {
                if (r.isLowBandwidthFriendly()) lowBandwidth++;
                if (r.isHasCaptions()) captions++;
                if (r.isHasTranscript()) transcripts++;
                if (r.isKeyboardNavigable()) keyboardNav++;
                if (r.isAltTextProvided()) altText++;
                if (r.isReadableContrast()) contrast++;
                if (r.isAccessibleFormat()) accessibleFormat++;
            }

            increment(byLanguage, r.getLanguage());
            increment(byFormat, r.getFormat().name());
            increment(byStatus, r.getStatus().name());
            increment(byTopic, r.getTopic());
        }

        long reviewedCount = (startDateTime != null && endDateTime != null)
                ? reviewRepository.findByReviewedAtBetweenOrderByReviewedAtDesc(startDateTime, endDateTime).size()
                : reviewRepository.count();

        long totalViews = (startDateTime != null && endDateTime != null)
                ? viewRepository.countByViewedAtBetween(startDateTime, endDateTime)
                : viewRepository.count();

        long totalEnrollments = enrollmentRepository.count();
        long pathsStarted = enrollmentRepository.countByProgressPercentageGreaterThan(0);
        long stepsCompleted = progressRepository.countByCompletedTrue();
        long pathsCompleted = enrollmentRepository.countByStatus(EnrollmentStatus.COMPLETED);

        return new AccessibilityReportResponse(
                filtered.size(),
                pending,
                changesRequested,
                rejected,
                reviewedCount,
                approvedPublished,
                lowBandwidth,
                captions,
                transcripts,
                keyboardNav,
                altText,
                contrast,
                accessibleFormat,
                totalViews,
                totalEnrollments,
                pathsStarted,
                stepsCompleted,
                pathsCompleted,
                toLabelCounts(byLanguage),
                toLabelCounts(byFormat),
                toLabelCounts(byStatus),
                toLabelCounts(byTopic),
                "SDG 4 & SDG 10 metrics reflect recorded catalog coverage and platform activity only; educational outcomes require longitudinal evaluation."
        );
    }

    @Transactional(readOnly = true)
    public String exportAccessibilityCsv(
            LocalDate startDate,
            LocalDate endDate,
            ResourceStatus statusFilter,
            String topicFilter
    ) {
        AccessibilityReportResponse report = getAccessibilityReport(startDate, endDate, statusFilter, topicFilter);
        StringBuilder csv = new StringBuilder();
        csv.append("Metric,Value\n");
        csv.append("Total Submitted Resources (Filtered),").append(report.totalSubmittedResources()).append("\n");
        csv.append("Pending Review Resources,").append(report.pendingReviewResources()).append("\n");
        csv.append("Changes Requested Resources,").append(report.changesRequestedResources()).append("\n");
        csv.append("Rejected Resources,").append(report.rejectedResources()).append("\n");
        csv.append("Total Accessibility Reviews Logged,").append(report.totalReviewedResources()).append("\n");
        csv.append("Approved and Published Resources,").append(report.approvedAndPublishedResources()).append("\n");
        csv.append("Low-Bandwidth Published Resources,").append(report.lowBandwidthApprovedResources()).append("\n");
        csv.append("Captions Covered (Published),").append(report.captionsCoveredResources()).append("\n");
        csv.append("Transcripts Covered (Published),").append(report.transcriptsCoveredResources()).append("\n");
        csv.append("Keyboard Navigable (Published),").append(report.keyboardNavigableResources()).append("\n");
        csv.append("Alt Text Provided (Published),").append(report.altTextCoveredResources()).append("\n");
        csv.append("Readable Contrast (Published),").append(report.readableContrastResources()).append("\n");
        csv.append("Accessible Format (Published),").append(report.accessibleFormatResources()).append("\n");
        csv.append("Total Resource Views (Separate from Completion),").append(report.totalResourceViews()).append("\n");
        csv.append("Total Learning-Path Enrollments,").append(report.totalLearningPathEnrollments()).append("\n");
        csv.append("Learning Paths Started (>0% progress),").append(report.learningPathsStarted()).append("\n");
        csv.append("Learning Steps Completed,").append(report.totalLearningStepsCompleted()).append("\n");
        csv.append("Learning Paths Completed (100%),").append(report.learningPathsCompleted()).append("\n");

        csv.append("\nBreakdown,Category,Count\n");
        appendBreakdown(csv, "Language", report.resourcesByLanguage());
        appendBreakdown(csv, "Format", report.resourcesByFormat());
        appendBreakdown(csv, "Status", report.resourcesByStatus());
        appendBreakdown(csv, "Topic", report.resourcesByTopic());
        return csv.toString();
    }

    private void appendBreakdown(StringBuilder csv, String group, List<LabelCount> items) {
        for (LabelCount item : items) {
            csv.append(group).append(",").append(escapeCsv(item.label())).append(",").append(item.count()).append("\n");
        }
    }

    private String escapeCsv(String value) {
        if (value == null) {
            return "";
        }
        String escaped = value.replace("\"", "\"\"");
        if (escaped.contains(",") || escaped.contains("\"") || escaped.contains("\n")) {
            return "\"" + escaped + "\"";
        }
        return escaped;
    }

    private void increment(Map<String, Long> map, String key) {
        map.put(key, map.getOrDefault(key, 0L) + 1L);
    }

    private List<LabelCount> toLabelCounts(Map<String, Long> map) {
        List<LabelCount> list = new ArrayList<>();
        for (Map.Entry<String, Long> entry : map.entrySet()) {
            list.add(new LabelCount(entry.getKey(), entry.getValue()));
        }
        return list;
    }
}
