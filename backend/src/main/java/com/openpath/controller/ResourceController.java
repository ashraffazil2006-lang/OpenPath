package com.openpath.controller;

import com.openpath.dto.AccessibilityReviewRequest;
import com.openpath.dto.AccessibilityReviewResponse;
import com.openpath.dto.BookmarkResponse;
import com.openpath.dto.MessageResponse;
import com.openpath.dto.PagedResponse;
import com.openpath.dto.RecommendedResourceResponse;
import com.openpath.dto.ResourceDetailResponse;
import com.openpath.dto.ResourceRequest;
import com.openpath.dto.ResourceResponse;
import com.openpath.entity.User;
import com.openpath.enums.DifficultyLevel;
import com.openpath.enums.ResourceFormat;
import com.openpath.service.CurrentUserService;
import com.openpath.service.ResourceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * REST API endpoints for resource submission, review, discovery, recommendations, and bookmarks.
 */
@RestController
@RequestMapping("/api/resources")
@Tag(name = "Resources", description = "Educational resource catalog, review workflow, discovery, and bookmarks")
public class ResourceController {

    private final ResourceService resourceService;
    private final CurrentUserService currentUserService;

    public ResourceController(ResourceService resourceService, CurrentUserService currentUserService) {
        this.resourceService = resourceService;
        this.currentUserService = currentUserService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CONTRIBUTOR')")
    @Operation(summary = "Submit a new educational resource (Contributor only)")
    public ResourceResponse submitResource(
            @Valid @RequestBody ResourceRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User contributor = currentUserService.getByEmail(userDetails.getUsername());
        return resourceService.submitResource(request, contributor);
    }

    @GetMapping
    @Operation(summary = "Search, filter, sort, and paginate approved educational resources")
    public PagedResponse<ResourceResponse> listApprovedResources(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String topic,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) DifficultyLevel difficulty,
            @RequestParam(required = false) ResourceFormat format,
            @RequestParam(required = false) Integer maxDuration,
            @RequestParam(required = false) Integer maxFileSizeKb,
            @RequestParam(defaultValue = "false") boolean lowBandwidthOnly,
            @RequestParam(required = false) Boolean lowBandwidth,
            @RequestParam(defaultValue = "false") boolean requireCaptions,
            @RequestParam(defaultValue = "false") boolean requireTranscripts,
            @RequestParam(defaultValue = "false") boolean requireKeyboardNav,
            @RequestParam(required = false) Double minRating,
            @RequestParam(defaultValue = "newest") String sortBy,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User user = userDetails != null ? currentUserService.getByEmail(userDetails.getUsername()) : null;
        boolean effectiveLowBandwidth = lowBandwidthOnly || Boolean.TRUE.equals(lowBandwidth);
        return resourceService.searchApprovedResources(
                q, topic, language, difficulty, format, maxDuration, maxFileSizeKb,
                effectiveLowBandwidth, requireCaptions, requireTranscripts, requireKeyboardNav,
                minRating, sortBy, page, size, user
        );
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('CONTRIBUTOR')")
    @Operation(summary = "List resources submitted by the signed-in Contributor")
    public List<ResourceResponse> getMySubmissions(@AuthenticationPrincipal UserDetails userDetails) {
        User contributor = currentUserService.getByEmail(userDetails.getUsername());
        return resourceService.getMySubmissions(contributor);
    }

    @GetMapping("/recommendations")
    @PreAuthorize("hasRole('LEARNER')")
    @Operation(summary = "Get rule-based personalized resource recommendations with match reasons")
    public List<RecommendedResourceResponse> getRecommendations(@AuthenticationPrincipal UserDetails userDetails) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return resourceService.getRecommendations(learner);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get resource details, latest reviewer audit, and alternative resources")
    public ResourceDetailResponse getResourceDetail(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User user = currentUserService.getByEmail(userDetails.getUsername());
        return resourceService.getResourceDetail(id, user);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('CONTRIBUTOR')")
    @Operation(summary = "Edit and resubmit an owned resource (resets status to PENDING_REVIEW)")
    public ResourceResponse updateAndResubmit(
            @PathVariable Long id,
            @Valid @RequestBody ResourceRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User contributor = currentUserService.getByEmail(userDetails.getUsername());
        return resourceService.updateAndResubmit(id, request, contributor);
    }

    @PatchMapping("/{id}/review")
    @PreAuthorize("hasRole('REVIEWER')")
    @Operation(summary = "Submit accessibility checklist and review decision (Reviewer only)")
    public AccessibilityReviewResponse reviewResource(
            @PathVariable Long id,
            @Valid @RequestBody AccessibilityReviewRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User reviewer = currentUserService.getByEmail(userDetails.getUsername());
        return resourceService.reviewResource(id, request, reviewer);
    }

    @GetMapping("/{id}/reviews")
    @Operation(summary = "View accessibility review history for a resource")
    public List<AccessibilityReviewResponse> getReviewHistory(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User user = currentUserService.getByEmail(userDetails.getUsername());
        return resourceService.getReviewHistoryForResource(id, user);
    }

    @PostMapping("/{id}/bookmarks")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('LEARNER')")
    @Operation(summary = "Bookmark an approved resource (Learner only)")
    public BookmarkResponse addBookmark(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return resourceService.addBookmark(id, learner);
    }

    @DeleteMapping("/{id}/bookmarks")
    @PreAuthorize("hasRole('LEARNER')")
    @Operation(summary = "Remove a resource bookmark (Learner only)")
    public MessageResponse removeBookmark(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        resourceService.removeBookmark(id, learner);
        return new MessageResponse("Bookmark removed.");
    }
}
