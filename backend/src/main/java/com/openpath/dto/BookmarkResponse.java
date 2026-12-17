package com.openpath.dto;

import java.time.LocalDateTime;

public record BookmarkResponse(
        Long id,
        ResourceResponse resource,
        LocalDateTime createdAt
) {
}
