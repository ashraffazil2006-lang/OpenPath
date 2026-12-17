package com.openpath.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record AdoptStudyPlanRequest(
        @NotNull(message = "Start date is required.")
        LocalDate startDate,

        @Min(value = 1, message = "Duration must be at least 1 day.")
        @Max(value = 180, message = "Duration must be at most 180 days.")
        int durationDays,

        @Min(value = 15, message = "Daily study minutes must be at least 15.")
        @Max(value = 720, message = "Daily study minutes must be at most 720.")
        int dailyMinutes,

        @NotBlank(message = "Preferred study days are required.")
        @Size(max = 60)
        String preferredDays
) {
}
