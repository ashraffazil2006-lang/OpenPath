package com.openpath.controller;

import com.openpath.dto.ResourceResponse;
import com.openpath.enums.ResourceStatus;
import com.openpath.service.ResourceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Reviewer queue endpoints.
 */
@RestController
@RequestMapping("/api/reviews")
@PreAuthorize("hasRole('REVIEWER')")
@Tag(name = "Review Queue", description = "Reviewer queue endpoints for pending and reviewed resources")
public class ReviewQueueController {

    private final ResourceService resourceService;

    public ReviewQueueController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    @GetMapping("/pending")
    @Operation(summary = "List all resources currently waiting for accessibility review")
    public List<ResourceResponse> getPendingQueue() {
        return resourceService.getPendingReviewQueue();
    }

    @GetMapping("/queue")
    @Operation(summary = "List resources filtered by review status")
    public List<ResourceResponse> getQueueByStatus(@RequestParam(required = false) ResourceStatus status) {
        return resourceService.getReviewQueueByStatus(status);
    }
}
