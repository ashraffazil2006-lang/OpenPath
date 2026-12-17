package com.openpath.dto;

/**
 * Request body for PATCH /api/enrollments/{id}/progress/{itemId}.
 */
public record ProgressUpdateRequest(
        boolean completed
) {
}
