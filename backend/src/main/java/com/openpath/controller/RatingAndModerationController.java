package com.openpath.controller;

import com.openpath.dto.ResolveReportRequest;
import com.openpath.dto.ResourceRatingRequest;
import com.openpath.dto.ResourceRatingResponse;
import com.openpath.dto.ResourceReportRequest;
import com.openpath.dto.ResourceReportResponse;
import com.openpath.entity.User;
import com.openpath.enums.ReportStatus;
import com.openpath.service.CurrentUserService;
import com.openpath.service.RatingAndModerationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Resource Ratings & Reviews plus Community/Content Moderation Reports.
 */
@RestController
@RequestMapping("/api")
@Tag(name = "Ratings & Moderation", description = "Multi-criteria resource ratings and reviewer content moderation")
public class RatingAndModerationController {

    private final RatingAndModerationService service;
    private final CurrentUserService currentUserService;

    public RatingAndModerationController(RatingAndModerationService service, CurrentUserService currentUserService) {
        this.service = service;
        this.currentUserService = currentUserService;
    }

    @PostMapping("/resources/{id}/ratings")
    @PreAuthorize("hasRole('LEARNER')")
    @Operation(summary = "Create or edit a Learner rating on an approved resource after engagement")
    public ResourceRatingResponse rateResource(
            @PathVariable Long id,
            @Valid @RequestBody ResourceRatingRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return service.rateResource(id, request, learner);
    }

    @GetMapping("/resources/{id}/ratings")
    @Operation(summary = "List learner ratings and written reviews for a resource")
    public List<ResourceRatingResponse> getResourceRatings(@PathVariable Long id) {
        return service.getRatingsForResource(id);
    }

    @GetMapping("/contributor/ratings")
    @PreAuthorize("hasRole('CONTRIBUTOR')")
    @Operation(summary = "View learner ratings and feedback on resources submitted by the signed-in Contributor")
    public List<ResourceRatingResponse> getContributorFeedback(@AuthenticationPrincipal UserDetails userDetails) {
        User contributor = currentUserService.getByEmail(userDetails.getUsername());
        return service.getRatingsForContributor(contributor);
    }

    @PostMapping("/reports")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Report inappropriate rating, community experience, or resource")
    public ResourceReportResponse submitReport(
            @Valid @RequestBody ResourceReportRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User reporter = currentUserService.getByEmail(userDetails.getUsername());
        return service.submitReport(request, reporter);
    }

    @GetMapping("/moderation/reports")
    @PreAuthorize("hasRole('REVIEWER')")
    @Operation(summary = "List content reports for moderation (Reviewer only)")
    public List<ResourceReportResponse> listReports(@RequestParam(required = false) ReportStatus status) {
        return service.listReports(status);
    }

    @PatchMapping("/moderation/reports/{id}")
    @PreAuthorize("hasRole('REVIEWER')")
    @Operation(summary = "Dismiss or take action on a reported item (Reviewer only)")
    public ResourceReportResponse resolveReport(
            @PathVariable Long id,
            @Valid @RequestBody ResolveReportRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User moderator = currentUserService.getByEmail(userDetails.getUsername());
        return service.resolveReport(id, request, moderator);
    }
}
