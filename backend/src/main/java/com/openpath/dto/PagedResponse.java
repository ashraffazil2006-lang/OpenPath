package com.openpath.dto;

import java.util.List;

/**
 * Simple generic pagination wrapper for list endpoints.
 */
public record PagedResponse<T>(
        List<T> content,
        int page,
        int size,
        long totalElements,
        int totalPages
) {
}
