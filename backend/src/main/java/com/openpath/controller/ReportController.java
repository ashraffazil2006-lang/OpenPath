package com.openpath.controller;

import com.openpath.dto.AccessibilityReportResponse;
import com.openpath.enums.ResourceStatus;
import com.openpath.service.AnalyticsReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

/**
 * Reviewer analytics and CSV export endpoints (SDG 4 & SDG 10).
 */
@RestController
@RequestMapping("/api/reports")
@PreAuthorize("hasRole('REVIEWER')")
@Tag(name = "Accessibility Reports", description = "Reviewer analytics, SDG 4/10 coverage metrics, and CSV export")
public class ReportController {

    private final AnalyticsReportService analyticsReportService;

    public ReportController(AnalyticsReportService analyticsReportService) {
        this.analyticsReportService = analyticsReportService;
    }

    @GetMapping("/accessibility")
    @Operation(summary = "Get accessibility coverage, catalog breakdowns, and learning analytics (Reviewer only)")
    public AccessibilityReportResponse getAccessibilityReport(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) ResourceStatus status,
            @RequestParam(required = false) String topic
    ) {
        return analyticsReportService.getAccessibilityReport(startDate, endDate, status, topic);
    }

    @GetMapping("/accessibility/export")
    @Operation(summary = "Download accessibility and learning-access report as CSV (Reviewer only)")
    public ResponseEntity<String> exportCsv(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) ResourceStatus status,
            @RequestParam(required = false) String topic
    ) {
        String csv = analyticsReportService.exportAccessibilityCsv(startDate, endDate, status, topic);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=openpath-accessibility-report.csv")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv);
    }
}
