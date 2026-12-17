package com.openpath.dto;

import com.openpath.enums.ReportStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ResolveReportRequest(
        @NotNull(message = "Status is required.")
        ReportStatus status,

        boolean hideTargetContent,

        @Size(max = 500)
        String resolutionNote
) {
}
