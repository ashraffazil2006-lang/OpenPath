package com.openpath.dto;

import com.openpath.enums.RecurrenceType;
import com.openpath.enums.TaskCategory;
import com.openpath.enums.TaskStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record StudyTaskRequest(
        @NotBlank(message = "Task title is required.")
        @Size(max = 180)
        String title,

        @Size(max = 500)
        String notes,

        @NotNull(message = "Task category is required.")
        TaskCategory category,

        TaskStatus status,

        @Min(value = 5, message = "Planned duration must be at least 5 minutes.")
        @Max(value = 600, message = "Planned duration must be at most 600 minutes.")
        int plannedMinutes,

        @NotNull(message = "Scheduled date is required.")
        LocalDate scheduledDate,

        RecurrenceType recurrenceType,

        @Size(max = 60)
        String recurrenceDays,

        LocalDate recurrenceStartDate,
        LocalDate recurrenceEndDate,

        Long studyGoalId,
        Long resourceId,
        Long pathItemId,
        boolean reminderEnabled,

        @Size(max = 10)
        String reminderTime
) {
}
