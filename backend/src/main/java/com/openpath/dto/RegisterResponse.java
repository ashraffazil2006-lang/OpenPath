package com.openpath.dto;

/**
 * Response body after a successful registration, including a signed JWT
 * so newly registered users enter their role dashboard immediately.
 */
public record RegisterResponse(
        String message,
        String token,
        String tokenType,
        long expiresInMs,
        UserResponse user
) {
}
