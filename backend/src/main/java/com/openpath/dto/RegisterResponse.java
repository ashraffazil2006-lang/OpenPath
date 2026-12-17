package com.openpath.dto;

/**
 * Response body after a successful registration.
 */
public record RegisterResponse(
        String message,
        UserResponse user
) {
}
