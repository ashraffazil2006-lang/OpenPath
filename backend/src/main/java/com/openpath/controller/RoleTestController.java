package com.openpath.controller;

import com.openpath.dto.MessageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Small Day 1 endpoints used to prove role-based authorization.
 * They do not contain business features; their only purpose is to show
 * that a valid JWT with the correct role is required.
 */
@RestController
@RequestMapping("/api/test")
@Tag(name = "Role Access Tests", description = "Day 1 endpoints that demonstrate role-based authorization")
public class RoleTestController {

    @GetMapping("/authenticated")
    @Operation(summary = "Any logged-in user can call this endpoint")
    public MessageResponse anyAuthenticatedUser(Authentication authentication) {
        return new MessageResponse("Authenticated access granted to " + authentication.getName() + ".");
    }

    @GetMapping("/learner")
    @PreAuthorize("hasRole('LEARNER')")
    @Operation(summary = "Learner-only endpoint")
    public MessageResponse learnerOnly(Authentication authentication) {
        return new MessageResponse("Learner access granted to " + authentication.getName() + ".");
    }

    @GetMapping("/contributor")
    @PreAuthorize("hasRole('CONTRIBUTOR')")
    @Operation(summary = "Contributor-only endpoint")
    public MessageResponse contributorOnly(Authentication authentication) {
        return new MessageResponse("Contributor access granted to " + authentication.getName() + ".");
    }

    @GetMapping("/reviewer")
    @PreAuthorize("hasRole('REVIEWER')")
    @Operation(summary = "Reviewer-only endpoint")
    public MessageResponse reviewerOnly(Authentication authentication) {
        return new MessageResponse("Reviewer access granted to " + authentication.getName() + ".");
    }
}
