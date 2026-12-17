package com.openpath.controller;

import com.openpath.dto.LearnerDashboardAnalyticsResponse;
import com.openpath.dto.MessageResponse;
import com.openpath.dto.StudyGoalRequest;
import com.openpath.dto.StudyGoalResponse;
import com.openpath.dto.StudySessionRequest;
import com.openpath.dto.StudySessionResponse;
import com.openpath.dto.StudyTaskRequest;
import com.openpath.dto.StudyTaskResponse;
import com.openpath.entity.User;
import com.openpath.enums.TaskStatus;
import com.openpath.service.CurrentUserService;
import com.openpath.service.StudyPlannerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * Study Planner, Task Manager, Actual Study Session recording, and Learner Dashboard Analytics.
 */
@RestController
@RequestMapping("/api/study-planner")
@PreAuthorize("hasRole('LEARNER')")
@Tag(name = "Study Planner & Dashboard", description = "Study goals, recurring tasks, calendar, sessions, and learner analytics")
public class StudyPlannerController {

    private final StudyPlannerService plannerService;
    private final CurrentUserService currentUserService;

    public StudyPlannerController(StudyPlannerService plannerService, CurrentUserService currentUserService) {
        this.plannerService = plannerService;
        this.currentUserService = currentUserService;
    }

    @PostMapping("/goals")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a personalized study goal and optionally generate daily tasks")
    public StudyGoalResponse createGoal(
            @Valid @RequestBody StudyGoalRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return plannerService.createGoal(request, learner);
    }

    @GetMapping("/goals")
    @Operation(summary = "List study goals for the signed-in Learner")
    public List<StudyGoalResponse> getGoals(@AuthenticationPrincipal UserDetails userDetails) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return plannerService.getMyGoals(learner);
    }

    @PutMapping("/goals/{id}")
    @Operation(summary = "Edit an owned study goal")
    public StudyGoalResponse updateGoal(
            @PathVariable Long id,
            @Valid @RequestBody StudyGoalRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return plannerService.updateGoal(id, request, learner);
    }

    @DeleteMapping("/goals/{id}")
    @Operation(summary = "Delete an owned study goal (unlinks existing tasks safely)")
    public MessageResponse deleteGoal(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        plannerService.deleteGoal(id, learner);
        return new MessageResponse("Study goal deleted.");
    }

    @PostMapping("/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a single or recurring study task bounded by its end date")
    public List<StudyTaskResponse> createTask(
            @Valid @RequestBody StudyTaskRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return plannerService.createTask(request, learner);
    }

    @GetMapping("/tasks")
    @Operation(summary = "List study tasks optionally filtered by date range")
    public List<StudyTaskResponse> getTasks(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return plannerService.getTasks(startDate, endDate, learner);
    }

    @PutMapping("/tasks/{id}")
    @Operation(summary = "Edit an owned study task")
    public StudyTaskResponse updateTask(
            @PathVariable Long id,
            @Valid @RequestBody StudyTaskRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return plannerService.updateTask(id, request, learner);
    }

    @PatchMapping("/tasks/{id}/status")
    @Operation(summary = "Mark an owned study task as PENDING, COMPLETED, or MISSED")
    public StudyTaskResponse updateTaskStatus(
            @PathVariable Long id,
            @RequestBody Map<String, TaskStatus> body,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        TaskStatus status = body.getOrDefault("status", TaskStatus.COMPLETED);
        return plannerService.updateTaskStatus(id, status, learner);
    }

    @PatchMapping("/tasks/{id}/reschedule")
    @Operation(summary = "Reschedule an incomplete or missed task to a new date")
    public StudyTaskResponse rescheduleTask(
            @PathVariable Long id,
            @RequestBody Map<String, LocalDate> body,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return plannerService.rescheduleTask(id, body.get("scheduledDate"), learner);
    }

    @DeleteMapping("/tasks/{id}")
    @Operation(summary = "Delete an owned study task")
    public MessageResponse deleteTask(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        plannerService.deleteTask(id, learner);
        return new MessageResponse("Study task deleted.");
    }

    @PostMapping("/sessions")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Record actual study time spent (kept separate from planned study time)")
    public StudySessionResponse recordSession(
            @Valid @RequestBody StudySessionRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return plannerService.recordStudySession(request, learner);
    }

    @GetMapping("/sessions")
    @Operation(summary = "List recorded actual study sessions")
    public List<StudySessionResponse> getSessions(@AuthenticationPrincipal UserDetails userDetails) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return plannerService.getMySessions(learner);
    }

    @GetMapping("/analytics")
    @Operation(summary = "Get real-database dashboard KPIs and graph series for the Learner Dashboard")
    public LearnerDashboardAnalyticsResponse getDashboardAnalytics(@AuthenticationPrincipal UserDetails userDetails) {
        User learner = currentUserService.getByEmail(userDetails.getUsername());
        return plannerService.getLearnerDashboardAnalytics(learner);
    }
}
