package com.openpath.controller;

import com.openpath.dto.AdoptStudyPlanRequest;
import com.openpath.dto.LearningExperienceRequest;
import com.openpath.dto.LearningExperienceResponse;
import com.openpath.dto.StudyGoalResponse;
import com.openpath.entity.User;
import com.openpath.service.CommunityService;
import com.openpath.service.CurrentUserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Community Learning Experiences & "Use This Study Plan" endpoints.
 */
@RestController
@RequestMapping("/api/community/experiences")
@Tag(name = "Community Experiences", description = "Shared study journeys, helpful votes, bookmarks, and study plan adoption")
public class CommunityController {

    private final CommunityService communityService;
    private final CurrentUserService currentUserService;

    public CommunityController(CommunityService communityService, CurrentUserService currentUserService) {
        this.communityService = communityService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    @Operation(summary = "Search and browse visible learning experiences")
    public List<LearningExperienceResponse> searchExperiences(
            @RequestParam(required = false) String topic,
            @RequestParam(required = false) String q,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User user = currentUserService.getByEmail(userDetails.getUsername());
        return communityService.searchExperiences(topic, q, user);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('LEARNER')")
    @Operation(summary = "Share a self-reported learning experience and study schedule (Learner only)")
    public LearningExperienceResponse shareExperience(
            @Valid @RequestBody LearningExperienceRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User author = currentUserService.getByEmail(userDetails.getUsername());
        return communityService.shareExperience(request, author);
    }

    @PostMapping("/{id}/helpful")
    @PreAuthorize("hasRole('LEARNER')")
    @Operation(summary = "Toggle helpful vote on a learning experience")
    public LearningExperienceResponse toggleHelpful(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return communityService.toggleHelpful(id, learner);
    }

    @PostMapping("/{id}/bookmark")
    @PreAuthorize("hasRole('LEARNER')")
    @Operation(summary = "Toggle bookmark on a learning experience")
    public LearningExperienceResponse toggleBookmark(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return communityService.toggleBookmark(id, learner);
    }

    @PostMapping("/{id}/adopt")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('LEARNER')")
    @Operation(summary = "Use This Study Plan: customize duration/daily hours and add to personal Study Planner")
    public StudyGoalResponse adoptStudyPlan(
            @PathVariable Long id,
            @Valid @RequestBody AdoptStudyPlanRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return communityService.adoptStudyPlan(id, request, learner);
    }
}
