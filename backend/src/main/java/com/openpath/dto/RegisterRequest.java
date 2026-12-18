package com.openpath.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Data sent by the frontend to POST /api/auth/register.
 *
 * The server never trusts the client blindly:
 * - role must be LEARNER, CONTRIBUTOR, or REVIEWER;
 * - REVIEWER additionally needs a valid single-use invitation code;
 * - the stored role is set by AuthService after those checks.
 */
public record RegisterRequest(
        @NotBlank(message = "Name is required.")
        @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters.")
        String name,

        @NotBlank(message = "Email is required.")
        @Email(message = "Please enter a valid email address.")
        @Size(max = 150, message = "Email must be at most 150 characters.")
        String email,

        @NotBlank(message = "Password is required.")
        @Size(min = 8, max = 72, message = "Password must be between 8 and 72 characters.")
        String password,

        @Size(max = 50, message = "Preferred language must be at most 50 characters.")
        String preferredLanguage,

        @Pattern(
                regexp = "LEARNER|CONTRIBUTOR|REVIEWER",
                message = "Role must be LEARNER, CONTRIBUTOR, or REVIEWER."
        )
        String role,

        @Size(max = 200, message = "Invitation code must be at most 200 characters.")
        String invitationCode
) {
}
