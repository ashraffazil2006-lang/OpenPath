package com.openpath.dto;

import com.openpath.enums.TaskCategory;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record StudySessionResponse(
        Long id,
        Long studyTaskId,
        String studyTaskTitle,
        Long resourceId,
        String resourceTitle,
        TaskCategory category,
        LocalDate studyDate,
        int durationMinutes,
        String notes,
        LocalDateTime recordedAt
) {
}
