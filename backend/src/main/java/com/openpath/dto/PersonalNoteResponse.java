package com.openpath.dto;

import java.time.LocalDateTime;

public record PersonalNoteResponse(
        Long id,
        Long resourceId,
        String resourceTitle,
        Long studyTaskId,
        Integer pageNumber,
        String title,
        String content,
        boolean aiGenerated,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
