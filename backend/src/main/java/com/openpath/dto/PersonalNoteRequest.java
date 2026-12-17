package com.openpath.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PersonalNoteRequest(
        Long resourceId,
        Long studyTaskId,
        Integer pageNumber,

        @NotBlank(message = "Note title is required.")
        @Size(max = 180)
        String title,

        @NotBlank(message = "Note content is required.")
        @Size(max = 5000)
        String content,

        boolean aiGenerated
) {
}
