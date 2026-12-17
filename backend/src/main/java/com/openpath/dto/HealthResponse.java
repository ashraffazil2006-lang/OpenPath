package com.openpath.dto;

import java.time.LocalDateTime;

/**
 * Standard response body for the health check endpoint.
 */
public record HealthResponse(
        String status,
        String service,
        String database,
        LocalDateTime timestamp
) {
}
