package com.openpath.dto;

import com.openpath.enums.TaskCategory;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record StudySessionRequest(
        Long studyTaskId,
        Long resourceId,

        @NotNull(message = "Study category is required.")
        TaskCategory category,

        @NotNull(message = "Study date is required.")
        LocalDate studyDate,

        @Min(value = 1, message = "Study duration must be at least 1 minute.")
        @Max(value = 720, message = "Study duration must be at most 720 minutes.")
        int durationMinutes,

        @Size(max = 400)
        String notes
) {
}
