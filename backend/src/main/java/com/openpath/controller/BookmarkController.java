package com.openpath.controller;

import com.openpath.dto.BookmarkResponse;
import com.openpath.entity.User;
import com.openpath.service.CurrentUserService;
import com.openpath.service.ResourceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Learner bookmarks list endpoint.
 */
@RestController
@RequestMapping("/api/bookmarks")
@PreAuthorize("hasRole('LEARNER')")
@Tag(name = "Bookmarks", description = "View saved learning resource bookmarks")
public class BookmarkController {

    private final ResourceService resourceService;
    private final CurrentUserService currentUserService;

    public BookmarkController(ResourceService resourceService, CurrentUserService currentUserService) {
        this.resourceService = resourceService;
        this.currentUserService = currentUserService;
    }

    @GetMapping
    @Operation(summary = "List all bookmarked resources for the signed-in Learner")
    public List<BookmarkResponse> getMyBookmarks(@AuthenticationPrincipal UserDetails userDetails) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return resourceService.getMyBookmarks(learner);
    }
}
