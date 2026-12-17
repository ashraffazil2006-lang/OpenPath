package com.openpath.dto;

/**
 * Response body after a successful login.
 * The frontend stores "token" and sends it as: Authorization: Bearer <token>
 */
public record AuthResponse(
        String token,
        String tokenType,
        long expiresInMs,
        UserResponse user
) {
}
