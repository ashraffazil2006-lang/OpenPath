package com.openpath.dto;

import java.util.List;

/**
 * Aggregated real-data dashboard metrics & chart series for the Learner Dashboard.
 * Strictly separates planned minutes, actual recorded minutes, task completion, and learning-path progress.
 */
public record LearnerDashboardAnalyticsResponse(
        StudyGoalResponse activeGoal,
        int todayTotalTasks,
        int todayCompletedTasks,
        int todayPendingTasks,
        int dailyCompletionPercentage,
        double plannedHoursThisWeek,
        double actualHoursThisWeek,
        double totalPlannedHours,
        double totalActualHours,
        int learningStreakDays,
        int totalEnrolledPaths,
        int averagePathProgressPercentage,
        int bookmarkCount,
        List<StudyTaskResponse> todayTasks,
        List<StudyTaskResponse> upcomingReminders,
        List<DailyActivityPoint> dailyActivity14Days,
        List<WeeklyComparisonPoint> weeklyPlannedVsActual,
        List<CategoryDistributionPoint> categoryDistribution,
        List<MonthlyCompletionPoint> monthlyCompletion,
        List<HeatmapDayPoint> calendarHeatmap30Days,
        List<RecentActivityItem> recentActivity
) {
    public record DailyActivityPoint(String date, String label, int actualMinutes, int completedTasks) {
    }

    public record WeeklyComparisonPoint(String day, String date, int plannedMinutes, int actualMinutes) {
    }

    public record CategoryDistributionPoint(String category, int plannedMinutes, int actualMinutes) {
    }

    public record MonthlyCompletionPoint(String weekLabel, int completedTasks, int pendingTasks, int missedTasks) {
    }

    public record HeatmapDayPoint(String date, int actualMinutes, int completedTasks, int intensity) {
    }

    public record RecentActivityItem(String kind, String title, String detail, String timestamp) {
    }
}
