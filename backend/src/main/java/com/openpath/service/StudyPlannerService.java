package com.openpath.service;

import com.openpath.dto.LearnerDashboardAnalyticsResponse;
import com.openpath.dto.LearnerDashboardAnalyticsResponse.CategoryDistributionPoint;
import com.openpath.dto.LearnerDashboardAnalyticsResponse.DailyActivityPoint;
import com.openpath.dto.LearnerDashboardAnalyticsResponse.HeatmapDayPoint;
import com.openpath.dto.LearnerDashboardAnalyticsResponse.MonthlyCompletionPoint;
import com.openpath.dto.LearnerDashboardAnalyticsResponse.RecentActivityItem;
import com.openpath.dto.LearnerDashboardAnalyticsResponse.WeeklyComparisonPoint;
import com.openpath.dto.StudyGoalRequest;
import com.openpath.dto.StudyGoalResponse;
import com.openpath.dto.StudySessionRequest;
import com.openpath.dto.StudySessionResponse;
import com.openpath.dto.StudyTaskRequest;
import com.openpath.dto.StudyTaskResponse;
import com.openpath.entity.Enrollment;
import com.openpath.entity.LearningPath;
import com.openpath.entity.LearningResource;
import com.openpath.entity.PathItem;
import com.openpath.entity.Progress;
import com.openpath.entity.StudyGoal;
import com.openpath.entity.StudySession;
import com.openpath.entity.StudyTask;
import com.openpath.entity.User;
import com.openpath.enums.RecurrenceType;
import com.openpath.enums.TaskCategory;
import com.openpath.enums.TaskStatus;
import com.openpath.exception.BusinessRuleException;
import com.openpath.exception.ForbiddenOperationException;
import com.openpath.exception.ResourceNotFoundException;
import com.openpath.repository.BookmarkRepository;
import com.openpath.repository.EnrollmentRepository;
import com.openpath.repository.LearningPathRepository;
import com.openpath.repository.LearningResourceRepository;
import com.openpath.repository.PathItemRepository;
import com.openpath.repository.ProgressRepository;
import com.openpath.repository.StudyGoalRepository;
import com.openpath.repository.StudySessionRepository;
import com.openpath.repository.StudyTaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Manages Study Goals, Study Tasks (with safe recurring task generation),
 * Actual Study Sessions, and real-database Learner Dashboard analytics.
 */
@Service
public class StudyPlannerService {

    private final StudyGoalRepository goalRepository;
    private final StudyTaskRepository taskRepository;
    private final StudySessionRepository sessionRepository;
    private final LearningPathRepository pathRepository;
    private final LearningResourceRepository resourceRepository;
    private final PathItemRepository pathItemRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final ProgressRepository progressRepository;
    private final BookmarkRepository bookmarkRepository;

    public StudyPlannerService(
            StudyGoalRepository goalRepository,
            StudyTaskRepository taskRepository,
            StudySessionRepository sessionRepository,
            LearningPathRepository pathRepository,
            LearningResourceRepository resourceRepository,
            PathItemRepository pathItemRepository,
            EnrollmentRepository enrollmentRepository,
            ProgressRepository progressRepository,
            BookmarkRepository bookmarkRepository
    ) {
        this.goalRepository = goalRepository;
        this.taskRepository = taskRepository;
        this.sessionRepository = sessionRepository;
        this.pathRepository = pathRepository;
        this.resourceRepository = resourceRepository;
        this.pathItemRepository = pathItemRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.progressRepository = progressRepository;
        this.bookmarkRepository = bookmarkRepository;
    }

    @Transactional
    public StudyGoalResponse createGoal(StudyGoalRequest request, User learner) {
        if (request.endDate().isBefore(request.startDate())) {
            throw new BusinessRuleException("Goal end date cannot be before start date.");
        }
        if (request.targetDate().isBefore(request.startDate())) {
            throw new BusinessRuleException("Target completion date cannot be before start date.");
        }

        int allocated = request.tutorialMinutes() + request.practiceMinutes()
                + request.projectMinutes() + request.revisionMinutes();
        if (allocated > request.dailyMinutes()) {
            throw new BusinessRuleException("Sum of tutorial, practice, project, and revision minutes cannot exceed daily available minutes.");
        }

        LearningPath path = null;
        if (request.learningPathId() != null) {
            path = pathRepository.findById(request.learningPathId())
                    .orElseThrow(() -> new ResourceNotFoundException("Learning path not found."));
        }

        // Deactivate previous active goals so the learner has one clear primary active goal.
        List<StudyGoal> activeGoals = goalRepository.findByLearnerIdAndActiveTrueOrderByCreatedAtDesc(learner.getId());
        for (StudyGoal existing : activeGoals) {
            existing.setActive(false);
        }
        goalRepository.saveAll(activeGoals);

        StudyGoal goal = new StudyGoal();
        goal.setLearner(learner);
        goal.setLearningPath(path);
        goal.setSubject(request.subject().trim());
        goal.setGoalTitle(request.goalTitle().trim());
        goal.setStartDate(request.startDate());
        goal.setEndDate(request.endDate());
        goal.setTargetDate(request.targetDate());
        goal.setDailyMinutes(request.dailyMinutes());
        goal.setTutorialMinutes(request.tutorialMinutes());
        goal.setPracticeMinutes(request.practiceMinutes());
        goal.setProjectMinutes(request.projectMinutes());
        goal.setRevisionMinutes(request.revisionMinutes());
        goal.setPreferredDays(normalizeDays(request.preferredDays()));
        goal.setActive(true);

        StudyGoal saved = goalRepository.save(goal);

        if (request.generateTasks()) {
            generateTasksForGoal(saved, learner);
        }

        return toGoalResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<StudyGoalResponse> getMyGoals(User learner) {
        List<StudyGoal> goals = goalRepository.findByLearnerIdOrderByActiveDescCreatedAtDesc(learner.getId());
        List<StudyGoalResponse> result = new ArrayList<>();
        for (StudyGoal g : goals) {
            result.add(toGoalResponse(g));
        }
        return result;
    }

    @Transactional
    public StudyGoalResponse updateGoal(Long goalId, StudyGoalRequest request, User learner) {
        StudyGoal goal = findOwnedGoal(goalId, learner);
        if (request.endDate().isBefore(request.startDate())) {
            throw new BusinessRuleException("Goal end date cannot be before start date.");
        }
        if (request.targetDate().isBefore(request.startDate())) {
            throw new BusinessRuleException("Target completion date cannot be before start date.");
        }
        int allocated = request.tutorialMinutes() + request.practiceMinutes()
                + request.projectMinutes() + request.revisionMinutes();
        if (allocated > request.dailyMinutes()) {
            throw new BusinessRuleException("Sum of tutorial, practice, project, and revision minutes cannot exceed daily available minutes.");
        }

        LearningPath path = null;
        if (request.learningPathId() != null) {
            path = pathRepository.findById(request.learningPathId())
                    .orElseThrow(() -> new ResourceNotFoundException("Learning path not found."));
        }

        goal.setLearningPath(path);
        goal.setSubject(request.subject().trim());
        goal.setGoalTitle(request.goalTitle().trim());
        goal.setStartDate(request.startDate());
        goal.setEndDate(request.endDate());
        goal.setTargetDate(request.targetDate());
        goal.setDailyMinutes(request.dailyMinutes());
        goal.setTutorialMinutes(request.tutorialMinutes());
        goal.setPracticeMinutes(request.practiceMinutes());
        goal.setProjectMinutes(request.projectMinutes());
        goal.setRevisionMinutes(request.revisionMinutes());
        goal.setPreferredDays(normalizeDays(request.preferredDays()));

        StudyGoal saved = goalRepository.save(goal);
        return toGoalResponse(saved);
    }

    @Transactional
    public void deleteGoal(Long goalId, User learner) {
        StudyGoal goal = findOwnedGoal(goalId, learner);
        List<StudyTask> linkedTasks = taskRepository.findByStudyGoalId(goalId);
        for (StudyTask task : linkedTasks) {
            task.setStudyGoal(null);
        }
        taskRepository.saveAll(linkedTasks);
        goalRepository.delete(goal);
    }

    @Transactional
    public List<StudyTaskResponse> createTask(StudyTaskRequest request, User learner) {
        StudyGoal goal = null;
        if (request.studyGoalId() != null) {
            goal = findOwnedGoal(request.studyGoalId(), learner);
        }
        LearningResource resource = null;
        if (request.resourceId() != null) {
            resource = resourceRepository.findById(request.resourceId())
                    .orElseThrow(() -> new ResourceNotFoundException("Resource not found."));
        }
        PathItem pathItem = null;
        if (request.pathItemId() != null) {
            pathItem = pathItemRepository.findById(request.pathItemId())
                    .orElseThrow(() -> new ResourceNotFoundException("Learning path step not found."));
        }

        RecurrenceType recurrence = request.recurrenceType() != null ? request.recurrenceType() : RecurrenceType.NONE;
        if (recurrence == RecurrenceType.NONE) {
            StudyTask task = buildTaskEntity(learner, goal, resource, pathItem, request, request.scheduledDate(), RecurrenceType.NONE, null);
            StudyTask saved = taskRepository.save(task);
            return List.of(toTaskResponse(saved));
        }

        LocalDate recStart = request.recurrenceStartDate() != null ? request.recurrenceStartDate() : request.scheduledDate();
        LocalDate recEnd = request.recurrenceEndDate();
        if (recEnd == null) {
            throw new BusinessRuleException("Recurring tasks must have an end date.");
        }
        if (recEnd.isBefore(recStart)) {
            throw new BusinessRuleException("Recurring task end date cannot be before start date.");
        }
        if (recStart.plusDays(90).isBefore(recEnd)) {
            recEnd = recStart.plusDays(90);
        }

        Set<DayOfWeek> allowedDays = parseDaysOfWeek(
                recurrence == RecurrenceType.DAILY ? "MON,TUE,WED,THU,FRI,SAT,SUN" : request.recurrenceDays()
        );
        if (allowedDays.isEmpty()) {
            throw new BusinessRuleException("Please select at least one preferred day for custom recurring tasks.");
        }

        String groupId = UUID.randomUUID().toString();
        List<StudyTask> created = new ArrayList<>();
        LocalDate current = recStart;
        while (!current.isAfter(recEnd)) {
            if (allowedDays.contains(current.getDayOfWeek())) {
                if (!taskRepository.existsByLearnerIdAndRecurrenceGroupIdAndScheduledDate(learner.getId(), groupId, current)) {
                    StudyTask t = buildTaskEntity(learner, goal, resource, pathItem, request, current, recurrence, groupId);
                    t.setRecurrenceStartDate(recStart);
                    t.setRecurrenceEndDate(recEnd);
                    t.setRecurrenceDays(normalizeDays(request.recurrenceDays()));
                    created.add(taskRepository.save(t));
                }
            }
            current = current.plusDays(1);
        }

        if (created.isEmpty()) {
            throw new BusinessRuleException("No scheduled dates matched your selected days before the end date.");
        }

        List<StudyTaskResponse> responses = new ArrayList<>();
        for (StudyTask t : created) {
            responses.add(toTaskResponse(t));
        }
        return responses;
    }

    @Transactional
    public StudyTaskResponse updateTask(Long taskId, StudyTaskRequest request, User learner) {
        StudyTask task = findOwnedTask(taskId, learner);

        if (request.studyGoalId() != null) {
            task.setStudyGoal(findOwnedGoal(request.studyGoalId(), learner));
        } else {
            task.setStudyGoal(null);
        }

        if (request.resourceId() != null) {
            task.setResource(resourceRepository.findById(request.resourceId())
                    .orElseThrow(() -> new ResourceNotFoundException("Resource not found.")));
        } else {
            task.setResource(null);
        }

        task.setTitle(request.title().trim());
        task.setNotes(request.notes() != null ? request.notes().trim() : null);
        task.setCategory(request.category());
        task.setPlannedMinutes(request.plannedMinutes());
        task.setScheduledDate(request.scheduledDate());
        task.setReminderEnabled(request.reminderEnabled());
        task.setReminderTime(request.reminderTime() != null && !request.reminderTime().isBlank()
                ? request.reminderTime().trim()
                : "19:00");

        if (request.status() != null) {
            applyTaskStatus(task, request.status());
        }

        StudyTask saved = taskRepository.save(task);
        return toTaskResponse(saved);
    }

    @Transactional
    public StudyTaskResponse updateTaskStatus(Long taskId, TaskStatus newStatus, User learner) {
        StudyTask task = findOwnedTask(taskId, learner);
        applyTaskStatus(task, newStatus);
        StudyTask saved = taskRepository.save(task);
        return toTaskResponse(saved);
    }

    @Transactional
    public StudyTaskResponse rescheduleTask(Long taskId, LocalDate newDate, User learner) {
        if (newDate == null) {
            throw new BusinessRuleException("A valid reschedule date is required.");
        }
        StudyTask task = findOwnedTask(taskId, learner);
        if (task.getRecurrenceEndDate() != null && newDate.isAfter(task.getRecurrenceEndDate())) {
            throw new BusinessRuleException("Recurring task cannot be scheduled after its end date.");
        }
        if (task.getRecurrenceGroupId() != null
                && !newDate.equals(task.getScheduledDate())
                && taskRepository.existsByLearnerIdAndRecurrenceGroupIdAndScheduledDate(
                learner.getId(), task.getRecurrenceGroupId(), newDate)) {
            throw new BusinessRuleException("An occurrence for this recurring task already exists on " + newDate + ".");
        }
        task.setScheduledDate(newDate);
        if (task.getStatus() == TaskStatus.MISSED) {
            task.setStatus(TaskStatus.PENDING);
        }
        StudyTask saved = taskRepository.save(task);
        return toTaskResponse(saved);
    }

    @Transactional
    public void deleteTask(Long taskId, User learner) {
        StudyTask task = findOwnedTask(taskId, learner);
        // Clear task references from any study sessions first to preserve logged hours safely.
        List<StudySession> sessions = sessionRepository.findByLearnerIdOrderByRecordedAtDesc(learner.getId());
        for (StudySession s : sessions) {
            if (s.getStudyTask() != null && s.getStudyTask().getId().equals(taskId)) {
                s.setStudyTask(null);
                sessionRepository.save(s);
            }
        }
        taskRepository.delete(task);
    }

    @Transactional
    public List<StudyTaskResponse> getTasks(LocalDate startDate, LocalDate endDate, User learner) {
        refreshMissedTasks(learner);

        List<StudyTask> tasks;
        if (startDate != null && endDate != null) {
            tasks = taskRepository.findByLearnerIdAndScheduledDateBetweenOrderByScheduledDateAscIdAsc(
                    learner.getId(), startDate, endDate);
        } else {
            tasks = taskRepository.findByLearnerIdOrderByScheduledDateAscIdAsc(learner.getId());
        }

        List<StudyTaskResponse> result = new ArrayList<>();
        for (StudyTask t : tasks) {
            // Safety filter: never return a recurring task whose scheduled date exceeds its end date.
            if (t.getRecurrenceEndDate() != null && t.getScheduledDate().isAfter(t.getRecurrenceEndDate())) {
                continue;
            }
            result.add(toTaskResponse(t));
        }
        return result;
    }

    @Transactional
    public StudySessionResponse recordStudySession(StudySessionRequest request, User learner) {
        StudyTask task = null;
        if (request.studyTaskId() != null) {
            task = findOwnedTask(request.studyTaskId(), learner);
        }
        LearningResource resource = null;
        if (request.resourceId() != null) {
            resource = resourceRepository.findById(request.resourceId())
                    .orElseThrow(() -> new ResourceNotFoundException("Resource not found."));
        }

        StudySession session = new StudySession();
        session.setLearner(learner);
        session.setStudyTask(task);
        session.setResource(resource);
        session.setCategory(request.category());
        session.setStudyDate(request.studyDate());
        session.setDurationMinutes(request.durationMinutes());
        session.setNotes(request.notes() != null ? request.notes().trim() : null);

        StudySession saved = sessionRepository.save(session);

        if (task != null) {
            task.setActualMinutes(task.getActualMinutes() + request.durationMinutes());
            taskRepository.save(task);
        }

        return toSessionResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<StudySessionResponse> getMySessions(User learner) {
        List<StudySession> sessions = sessionRepository.findByLearnerIdOrderByRecordedAtDesc(learner.getId());
        List<StudySessionResponse> list = new ArrayList<>();
        for (StudySession s : sessions) {
            list.add(toSessionResponse(s));
        }
        return list;
    }

    @Transactional
    public LearnerDashboardAnalyticsResponse getLearnerDashboardAnalytics(User learner) {
        refreshMissedTasks(learner);

        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.minusDays(6);
        LocalDate windowStart = today.minusDays(29);

        List<StudyGoal> activeGoals = goalRepository.findByLearnerIdAndActiveTrueOrderByCreatedAtDesc(learner.getId());
        StudyGoalResponse activeGoal = activeGoals.isEmpty() ? null : toGoalResponse(activeGoals.get(0));

        List<StudyTask> allTasks = taskRepository.findByLearnerIdOrderByScheduledDateAscIdAsc(learner.getId());
        List<StudyTask> todayTasks = new ArrayList<>();
        List<StudyTask> upcomingReminders = new ArrayList<>();

        int todayCompleted = 0;
        int todayPending = 0;
        int totalPlannedMins = 0;
        int weekPlannedMins = 0;

        Map<LocalDate, Integer> plannedByDate = new HashMap<>();
        Map<LocalDate, Integer> completedTasksByDate = new HashMap<>();
        Map<TaskCategory, Integer> plannedByCat = new HashMap<>();

        for (StudyTask t : allTasks) {
            if (t.getRecurrenceEndDate() != null && t.getScheduledDate().isAfter(t.getRecurrenceEndDate())) {
                continue;
            }
            totalPlannedMins += t.getPlannedMinutes();
            plannedByCat.put(t.getCategory(), plannedByCat.getOrDefault(t.getCategory(), 0) + t.getPlannedMinutes());
            plannedByDate.put(t.getScheduledDate(), plannedByDate.getOrDefault(t.getScheduledDate(), 0) + t.getPlannedMinutes());

            if (!t.getScheduledDate().isBefore(weekStart) && !t.getScheduledDate().isAfter(today)) {
                weekPlannedMins += t.getPlannedMinutes();
            }
            if (t.getStatus() == TaskStatus.COMPLETED && t.getCompletedAt() != null) {
                LocalDate compDate = t.getCompletedAt().toLocalDate();
                completedTasksByDate.put(compDate, completedTasksByDate.getOrDefault(compDate, 0) + 1);
            }
            if (t.getScheduledDate().equals(today)) {
                todayTasks.add(t);
                if (t.getStatus() == TaskStatus.COMPLETED) {
                    todayCompleted++;
                } else {
                    todayPending++;
                }
            }
            if (t.isReminderEnabled() && t.getStatus() == TaskStatus.PENDING
                    && !t.getScheduledDate().isBefore(today) && upcomingReminders.size() < 5) {
                upcomingReminders.add(t);
            }
        }

        int todayTotal = todayTasks.size();
        int dailyPct = todayTotal > 0 ? (int) Math.round((todayCompleted * 100.0) / todayTotal) : 0;

        List<StudySession> allSessions = sessionRepository.findByLearnerIdOrderByRecordedAtDesc(learner.getId());
        int totalActualMins = 0;
        int weekActualMins = 0;
        Map<LocalDate, Integer> actualByDate = new HashMap<>();
        Map<TaskCategory, Integer> actualByCat = new HashMap<>();

        for (StudySession s : allSessions) {
            totalActualMins += s.getDurationMinutes();
            actualByCat.put(s.getCategory(), actualByCat.getOrDefault(s.getCategory(), 0) + s.getDurationMinutes());
            actualByDate.put(s.getStudyDate(), actualByDate.getOrDefault(s.getStudyDate(), 0) + s.getDurationMinutes());

            if (!s.getStudyDate().isBefore(weekStart) && !s.getStudyDate().isAfter(today)) {
                weekActualMins += s.getDurationMinutes();
            }
        }

        // Compute learning streak (consecutive days ending today or yesterday with activity)
        int streak = calculateStreak(today, actualByDate, completedTasksByDate);

        // 14-day daily learning activity series
        List<DailyActivityPoint> dailyActivity14 = new ArrayList<>();
        for (int i = 13; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            String label = d.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + d.getDayOfMonth();
            dailyActivity14.add(new DailyActivityPoint(
                    d.toString(),
                    label,
                    actualByDate.getOrDefault(d, 0),
                    completedTasksByDate.getOrDefault(d, 0)
            ));
        }

        // 7-day weekly planned vs actual study time
        List<WeeklyComparisonPoint> weeklyComparison = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            String dayName = d.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH);
            weeklyComparison.add(new WeeklyComparisonPoint(
                    dayName,
                    d.toString(),
                    plannedByDate.getOrDefault(d, 0),
                    actualByDate.getOrDefault(d, 0)
            ));
        }

        // Category distribution
        List<CategoryDistributionPoint> categoryDist = new ArrayList<>();
        for (TaskCategory cat : TaskCategory.values()) {
            categoryDist.add(new CategoryDistributionPoint(
                    cat.name(),
                    plannedByCat.getOrDefault(cat, 0),
                    actualByCat.getOrDefault(cat, 0)
            ));
        }

        // Monthly 4-week task completion breakdown
        List<MonthlyCompletionPoint> monthlyCompletion = new ArrayList<>();
        for (int w = 3; w >= 0; w--) {
            LocalDate end = today.minusDays(w * 7L);
            LocalDate start = end.minusDays(6);
            int comp = 0;
            int pend = 0;
            int miss = 0;
            for (StudyTask t : allTasks) {
                if (!t.getScheduledDate().isBefore(start) && !t.getScheduledDate().isAfter(end)) {
                    if (t.getStatus() == TaskStatus.COMPLETED) comp++;
                    else if (t.getStatus() == TaskStatus.MISSED) miss++;
                    else pend++;
                }
            }
            String weekLabel = start.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH) + " " + start.getDayOfMonth();
            monthlyCompletion.add(new MonthlyCompletionPoint(weekLabel, comp, pend, miss));
        }

        // 30-day calendar heatmap
        List<HeatmapDayPoint> heatmap = new ArrayList<>();
        for (int i = 29; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            int mins = actualByDate.getOrDefault(d, 0);
            int comps = completedTasksByDate.getOrDefault(d, 0);
            int intensity = 0;
            if (mins >= 120 || comps >= 3) intensity = 4;
            else if (mins >= 60 || comps >= 2) intensity = 3;
            else if (mins >= 25 || comps >= 1) intensity = 2;
            else if (mins > 0) intensity = 1;
            heatmap.add(new HeatmapDayPoint(d.toString(), mins, comps, intensity));
        }

        // Enrollments summary
        List<Enrollment> enrollments = enrollmentRepository.findByLearnerIdOrderByUpdatedAtDesc(learner.getId());
        int avgPathProgress = 0;
        if (!enrollments.isEmpty()) {
            int sum = 0;
            for (Enrollment e : enrollments) {
                sum += e.getProgressPercentage();
            }
            avgPathProgress = (int) Math.round(sum / (double) enrollments.size());
        }

        int bookmarkCount = bookmarkRepository.findByLearnerIdOrderByCreatedAtDesc(learner.getId()).size();

        // Recent activity from actual DB records
        List<RecentActivityItem> recentActivity = new ArrayList<>();
        for (int i = 0; i < Math.min(4, allSessions.size()); i++) {
            StudySession s = allSessions.get(i);
            recentActivity.add(new RecentActivityItem(
                    "SESSION",
                    "Studied " + s.getCategory().name().toLowerCase(Locale.ENGLISH) + " (" + s.getDurationMinutes() + " min)",
                    s.getNotes() != null && !s.getNotes().isBlank() ? s.getNotes() : "Recorded study session",
                    s.getRecordedAt().toString()
            ));
        }
        List<Progress> recentSteps = progressRepository.findTop10ByLearnerIdAndCompletedTrueOrderByCompletedAtDesc(learner.getId());
        for (int i = 0; i < Math.min(4, recentSteps.size()); i++) {
            Progress p = recentSteps.get(i);
            recentActivity.add(new RecentActivityItem(
                    "PATH_STEP",
                    "Completed step: " + p.getPathItem().getResource().getTitle(),
                    p.getEnrollment().getLearningPath().getTitle(),
                    p.getCompletedAt() != null ? p.getCompletedAt().toString() : p.getUpdatedAt().toString()
            ));
        }

        List<StudyTaskResponse> todayTaskResponses = new ArrayList<>();
        for (StudyTask t : todayTasks) {
            todayTaskResponses.add(toTaskResponse(t));
        }
        List<StudyTaskResponse> reminderResponses = new ArrayList<>();
        for (StudyTask t : upcomingReminders) {
            reminderResponses.add(toTaskResponse(t));
        }

        return new LearnerDashboardAnalyticsResponse(
                activeGoal,
                todayTotal,
                todayCompleted,
                todayPending,
                dailyPct,
                roundHours(weekPlannedMins),
                roundHours(weekActualMins),
                roundHours(totalPlannedMins),
                roundHours(totalActualMins),
                streak,
                enrollments.size(),
                avgPathProgress,
                bookmarkCount,
                todayTaskResponses,
                reminderResponses,
                dailyActivity14,
                weeklyComparison,
                categoryDist,
                monthlyCompletion,
                heatmap,
                recentActivity
        );
    }

    /**
     * Generates tasks from a StudyGoal respecting preferred study days and never going past goal endDate.
     */
    private void generateTasksForGoal(StudyGoal goal, User learner) {
        Set<DayOfWeek> allowedDays = parseDaysOfWeek(goal.getPreferredDays());
        if (allowedDays.isEmpty()) {
            return;
        }

        LocalDate limit = goal.getEndDate();
        if (goal.getStartDate().plusDays(45).isBefore(limit)) {
            limit = goal.getStartDate().plusDays(45);
        }

        String tutGroup = UUID.randomUUID().toString();
        String pracGroup = UUID.randomUUID().toString();
        String projGroup = UUID.randomUUID().toString();
        String revGroup = UUID.randomUUID().toString();

        LocalDate day = goal.getStartDate();
        int dayNum = 1;
        while (!day.isAfter(limit)) {
            if (allowedDays.contains(day.getDayOfWeek())) {
                if (goal.getTutorialMinutes() > 0) {
                    saveGoalTask(learner, goal, day, tutGroup,
                            goal.getSubject() + " — Tutorial (Day " + dayNum + ")",
                            TaskCategory.TUTORIAL, goal.getTutorialMinutes());
                }
                if (goal.getPracticeMinutes() > 0) {
                    saveGoalTask(learner, goal, day, pracGroup,
                            goal.getSubject() + " — Practice (Day " + dayNum + ")",
                            TaskCategory.PRACTICE, goal.getPracticeMinutes());
                }
                if (goal.getProjectMinutes() > 0) {
                    saveGoalTask(learner, goal, day, projGroup,
                            goal.getSubject() + " — Project Build (Day " + dayNum + ")",
                            TaskCategory.PROJECT, goal.getProjectMinutes());
                }
                if (goal.getRevisionMinutes() > 0) {
                    saveGoalTask(learner, goal, day, revGroup,
                            goal.getSubject() + " — Revision (Day " + dayNum + ")",
                            TaskCategory.REVISION, goal.getRevisionMinutes());
                }
                dayNum++;
            }
            day = day.plusDays(1);
        }
    }

    private void saveGoalTask(
            User learner,
            StudyGoal goal,
            LocalDate date,
            String groupId,
            String title,
            TaskCategory category,
            int minutes
    ) {
        if (taskRepository.existsByLearnerIdAndRecurrenceGroupIdAndScheduledDate(learner.getId(), groupId, date)) {
            return;
        }
        StudyTask task = new StudyTask();
        task.setLearner(learner);
        task.setStudyGoal(goal);
        task.setTitle(title);
        task.setCategory(category);
        task.setStatus(TaskStatus.PENDING);
        task.setPlannedMinutes(minutes);
        task.setScheduledDate(date);
        task.setRecurrenceType(RecurrenceType.CUSTOM_DAYS);
        task.setRecurrenceDays(goal.getPreferredDays());
        task.setRecurrenceStartDate(goal.getStartDate());
        task.setRecurrenceEndDate(goal.getEndDate());
        task.setRecurrenceGroupId(groupId);
        task.setReminderEnabled(true);
        task.setReminderTime("19:00");
        taskRepository.save(task);
    }

    private void refreshMissedTasks(User learner) {
        LocalDate today = LocalDate.now();
        List<StudyTask> tasks = taskRepository.findByLearnerIdOrderByScheduledDateAscIdAsc(learner.getId());
        List<StudyTask> updated = new ArrayList<>();
        for (StudyTask t : tasks) {
            if (t.getStatus() == TaskStatus.PENDING && t.getScheduledDate().isBefore(today)) {
                t.setStatus(TaskStatus.MISSED);
                updated.add(t);
            }
        }
        if (!updated.isEmpty()) {
            taskRepository.saveAll(updated);
        }
    }

    private void applyTaskStatus(StudyTask task, TaskStatus status) {
        task.setStatus(status);
        if (status == TaskStatus.COMPLETED) {
            task.setCompletedAt(LocalDateTime.now());
        } else {
            task.setCompletedAt(null);
        }
    }

    private StudyTask buildTaskEntity(
            User learner,
            StudyGoal goal,
            LearningResource resource,
            PathItem pathItem,
            StudyTaskRequest request,
            LocalDate date,
            RecurrenceType recurrenceType,
            String groupId
    ) {
        StudyTask task = new StudyTask();
        task.setLearner(learner);
        task.setStudyGoal(goal);
        task.setResource(resource);
        task.setPathItem(pathItem);
        task.setTitle(request.title().trim());
        task.setNotes(request.notes() != null ? request.notes().trim() : null);
        task.setCategory(request.category());
        task.setStatus(request.status() != null ? request.status() : TaskStatus.PENDING);
        task.setPlannedMinutes(request.plannedMinutes());
        task.setScheduledDate(date);
        task.setRecurrenceType(recurrenceType);
        task.setRecurrenceGroupId(groupId);
        task.setReminderEnabled(request.reminderEnabled());
        task.setReminderTime(request.reminderTime() != null && !request.reminderTime().isBlank()
                ? request.reminderTime().trim()
                : "19:00");
        if (task.getStatus() == TaskStatus.COMPLETED) {
            task.setCompletedAt(LocalDateTime.now());
        }
        return task;
    }

    private int calculateStreak(LocalDate today, Map<LocalDate, Integer> actualByDate, Map<LocalDate, Integer> completedByDate) {
        int streak = 0;
        LocalDate cursor = today;
        if (actualByDate.getOrDefault(cursor, 0) == 0 && completedByDate.getOrDefault(cursor, 0) == 0) {
            cursor = today.minusDays(1);
        }
        while (actualByDate.getOrDefault(cursor, 0) > 0 || completedByDate.getOrDefault(cursor, 0) > 0) {
            streak++;
            cursor = cursor.minusDays(1);
            if (streak > 365) break;
        }
        return streak;
    }

    private double roundHours(int minutes) {
        return Math.round((minutes / 60.0) * 10.0) / 10.0;
    }

    private String normalizeDays(String days) {
        if (days == null || days.isBlank()) {
            return "MON,TUE,WED,THU,FRI,SAT,SUN";
        }
        return days.trim().toUpperCase(Locale.ROOT);
    }

    private Set<DayOfWeek> parseDaysOfWeek(String raw) {
        Set<DayOfWeek> set = new HashSet<>();
        if (raw == null || raw.isBlank()) {
            return set;
        }
        String[] parts = raw.split(",");
        for (String part : parts) {
            String token = part.trim().toUpperCase(Locale.ROOT);
            switch (token) {
                case "MON", "MONDAY" -> set.add(DayOfWeek.MONDAY);
                case "TUE", "TUESDAY" -> set.add(DayOfWeek.TUESDAY);
                case "WED", "WEDNESDAY" -> set.add(DayOfWeek.WEDNESDAY);
                case "THU", "THURSDAY" -> set.add(DayOfWeek.THURSDAY);
                case "FRI", "FRIDAY" -> set.add(DayOfWeek.FRIDAY);
                case "SAT", "SATURDAY" -> set.add(DayOfWeek.SATURDAY);
                case "SUN", "SUNDAY" -> set.add(DayOfWeek.SUNDAY);
                default -> { }
            }
        }
        return set;
    }

    public StudyGoal findOwnedGoal(Long goalId, User learner) {
        StudyGoal goal = goalRepository.findById(goalId)
                .orElseThrow(() -> new ResourceNotFoundException("Study goal not found."));
        if (!goal.getLearner().getId().equals(learner.getId())) {
            throw new ForbiddenOperationException("You can only access your own study goals.");
        }
        return goal;
    }

    public StudyTask findOwnedTask(Long taskId, User learner) {
        StudyTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Study task not found."));
        if (!task.getLearner().getId().equals(learner.getId())) {
            throw new ForbiddenOperationException("You can only manage your own study tasks.");
        }
        return task;
    }

    public StudyGoalResponse toGoalResponse(StudyGoal g) {
        return new StudyGoalResponse(
                g.getId(),
                g.getSubject(),
                g.getGoalTitle(),
                g.getLearningPath() != null ? g.getLearningPath().getId() : null,
                g.getLearningPath() != null ? g.getLearningPath().getTitle() : null,
                g.getStartDate(),
                g.getEndDate(),
                g.getTargetDate(),
                g.getDailyMinutes(),
                g.getTutorialMinutes(),
                g.getPracticeMinutes(),
                g.getProjectMinutes(),
                g.getRevisionMinutes(),
                g.getPreferredDays(),
                g.isActive(),
                g.getCreatedAt()
        );
    }

    public StudyTaskResponse toTaskResponse(StudyTask t) {
        return new StudyTaskResponse(
                t.getId(),
                t.getTitle(),
                t.getNotes(),
                t.getCategory(),
                t.getStatus(),
                t.getPlannedMinutes(),
                t.getActualMinutes(),
                t.getScheduledDate(),
                t.getRecurrenceType(),
                t.getRecurrenceDays(),
                t.getRecurrenceStartDate(),
                t.getRecurrenceEndDate(),
                t.getStudyGoal() != null ? t.getStudyGoal().getId() : null,
                t.getStudyGoal() != null ? t.getStudyGoal().getGoalTitle() : null,
                t.getResource() != null ? t.getResource().getId() : null,
                t.getResource() != null ? t.getResource().getTitle() : null,
                t.getPathItem() != null ? t.getPathItem().getId() : null,
                t.isReminderEnabled(),
                t.getReminderTime(),
                t.getCompletedAt()
        );
    }

    private StudySessionResponse toSessionResponse(StudySession s) {
        return new StudySessionResponse(
                s.getId(),
                s.getStudyTask() != null ? s.getStudyTask().getId() : null,
                s.getStudyTask() != null ? s.getStudyTask().getTitle() : null,
                s.getResource() != null ? s.getResource().getId() : null,
                s.getResource() != null ? s.getResource().getTitle() : null,
                s.getCategory(),
                s.getStudyDate(),
                s.getDurationMinutes(),
                s.getNotes(),
                s.getRecordedAt()
        );
    }
}
