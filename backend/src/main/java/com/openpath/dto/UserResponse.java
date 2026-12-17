package com.openpath.dto;

import com.openpath.enums.Role;

import java.time.LocalDateTime;

/**
 * Safe user information returned to the frontend.
 * It deliberately does NOT contain the password hash.
 */
public record UserResponse(
        Long id,
        String name,
        String email,
        Role role,
        String preferredLanguage,
        LocalDateTime createdAt
) {
}
