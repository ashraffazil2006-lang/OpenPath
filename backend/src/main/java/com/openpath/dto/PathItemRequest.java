package com.openpath.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Request payload to add an ordered resource step to a LearningPath.
 */
public record PathItemRequest(
        @NotNull(message = "Resource ID is required.")
        Long resourceId,

        @NotNull(message = "Step order is required.")
        @Min(value = 1, message = "Step order must be at least 1.")
        Integer stepOrder,

        Long prerequisiteItemId,

        @Size(max = 300, message = "Notes must be at most 300 characters.")
        String notes
) {
}
