package com.openpath.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Personalized learning goal with daily time allocation across Tutorial, Practice, Project, and Revision.
 */
@Entity
@Table(name = "study_goals")
public class StudyGoal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "learner_id", nullable = false)
    private User learner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "learning_path_id")
    private LearningPath learningPath;

    @Column(nullable = false, length = 150)
    private String subject;

    @Column(name = "goal_title", nullable = false, length = 180)
    private String goalTitle;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date", nullable = false)
    private LocalDate endDate;

    @Column(name = "target_date", nullable = false)
    private LocalDate targetDate;

    @Column(name = "daily_minutes", nullable = false)
    private int dailyMinutes;

    @Column(name = "tutorial_minutes", nullable = false)
    private int tutorialMinutes;

    @Column(name = "practice_minutes", nullable = false)
    private int practiceMinutes;

    @Column(name = "project_minutes", nullable = false)
    private int projectMinutes;

    @Column(name = "revision_minutes", nullable = false)
    private int revisionMinutes;

    @Column(name = "preferred_days", nullable = false, length = 60)
    private String preferredDays = "MON,TUE,WED,THU,FRI,SAT,SUN";

    @Column(nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getLearner() { return learner; }
    public void setLearner(User learner) { this.learner = learner; }

    public LearningPath getLearningPath() { return learningPath; }
    public void setLearningPath(LearningPath learningPath) { this.learningPath = learningPath; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getGoalTitle() { return goalTitle; }
    public void setGoalTitle(String goalTitle) { this.goalTitle = goalTitle; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public LocalDate getTargetDate() { return targetDate; }
    public void setTargetDate(LocalDate targetDate) { this.targetDate = targetDate; }

    public int getDailyMinutes() { return dailyMinutes; }
    public void setDailyMinutes(int dailyMinutes) { this.dailyMinutes = dailyMinutes; }

    public int getTutorialMinutes() { return tutorialMinutes; }
    public void setTutorialMinutes(int tutorialMinutes) { this.tutorialMinutes = tutorialMinutes; }

    public int getPracticeMinutes() { return practiceMinutes; }
    public void setPracticeMinutes(int practiceMinutes) { this.practiceMinutes = practiceMinutes; }

    public int getProjectMinutes() { return projectMinutes; }
    public void setProjectMinutes(int projectMinutes) { this.projectMinutes = projectMinutes; }

    public int getRevisionMinutes() { return revisionMinutes; }
    public void setRevisionMinutes(int revisionMinutes) { this.revisionMinutes = revisionMinutes; }

    public String getPreferredDays() { return preferredDays; }
    public void setPreferredDays(String preferredDays) { this.preferredDays = preferredDays; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
