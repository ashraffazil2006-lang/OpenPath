package com.openpath.dto;

import com.openpath.enums.RecurrenceType;
import com.openpath.enums.TaskCategory;
import com.openpath.enums.TaskStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record StudyTaskResponse(
        Long id,
        String title,
        String notes,
        TaskCategory category,
        TaskStatus status,
        int plannedMinutes,
        int actualMinutes,
        LocalDate scheduledDate,
        RecurrenceType recurrenceType,
        String recurrenceDays,
        LocalDate recurrenceStartDate,
        LocalDate recurrenceEndDate,
        Long studyGoalId,
        String studyGoalTitle,
        Long resourceId,
        String resourceTitle,
        Long pathItemId,
        boolean reminderEnabled,
        String reminderTime,
        LocalDateTime completedAt
) {
}
