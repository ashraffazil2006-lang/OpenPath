package com.openpath.entity;

import com.openpath.enums.DifficultyLevel;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

/**
 * Community learning experience shared by a Learner, including a structured study plan
 * that other learners can adopt into their personal Study Planner.
 */
@Entity
@Table(name = "learning_experiences")
public class LearningExperience {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @Column(nullable = false, length = 100)
    private String topic;

    @Column(nullable = false, length = 180)
    private String title;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "initial_level", nullable = false, length = 30)
    private DifficultyLevel initialLevel;

    @Column(name = "study_duration_days", nullable = false)
    private int studyDurationDays;

    @Column(name = "daily_study_hours", nullable = false)
    private double dailyStudyHours;

    @Column(name = "daily_schedule_summary", nullable = false, length = 500)
    private String dailyScheduleSummary;

    @Column(name = "tutorial_minutes", nullable = false)
    private int tutorialMinutes = 60;

    @Column(name = "practice_minutes", nullable = false)
    private int practiceMinutes = 60;

    @Column(name = "project_minutes", nullable = false)
    private int projectMinutes = 45;

    @Column(name = "revision_minutes", nullable = false)
    private int revisionMinutes = 15;

    @Column(name = "what_learned", nullable = false, columnDefinition = "TEXT")
    private String whatLearned;

    @Column(name = "resources_used", nullable = false, length = 600)
    private String resourcesUsed;

    @Column(name = "learning_techniques", nullable = false, length = 600)
    private String learningTechniques;

    @Column(name = "tips_and_tricks", length = 600)
    private String tipsAndTricks;

    @Column(name = "common_mistakes", length = 600)
    private String commonMistakes;

    @Column(name = "practice_strategies", length = 600)
    private String practiceStrategies;

    @Column(name = "project_experience", length = 600)
    private String projectExperience;

    @Column(name = "self_reported_achievement", length = 300)
    private String selfReportedAchievement;

    @Column(name = "helpful_count", nullable = false)
    private int helpfulCount = 0;

    @Column(nullable = false)
    private boolean hidden = false;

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

    public User getAuthor() { return author; }
    public void setAuthor(User author) { this.author = author; }

    public String getTopic() { return topic; }
    public void setTopic(String topic) { this.topic = topic; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public DifficultyLevel getInitialLevel() { return initialLevel; }
    public void setInitialLevel(DifficultyLevel initialLevel) { this.initialLevel = initialLevel; }

    public int getStudyDurationDays() { return studyDurationDays; }
    public void setStudyDurationDays(int studyDurationDays) { this.studyDurationDays = studyDurationDays; }

    public double getDailyStudyHours() { return dailyStudyHours; }
    public void setDailyStudyHours(double dailyStudyHours) { this.dailyStudyHours = dailyStudyHours; }

    public String getDailyScheduleSummary() { return dailyScheduleSummary; }
    public void setDailyScheduleSummary(String dailyScheduleSummary) { this.dailyScheduleSummary = dailyScheduleSummary; }

    public int getTutorialMinutes() { return tutorialMinutes; }
    public void setTutorialMinutes(int tutorialMinutes) { this.tutorialMinutes = tutorialMinutes; }

    public int getPracticeMinutes() { return practiceMinutes; }
    public void setPracticeMinutes(int practiceMinutes) { this.practiceMinutes = practiceMinutes; }

    public int getProjectMinutes() { return projectMinutes; }
    public void setProjectMinutes(int projectMinutes) { this.projectMinutes = projectMinutes; }

    public int getRevisionMinutes() { return revisionMinutes; }
    public void setRevisionMinutes(int revisionMinutes) { this.revisionMinutes = revisionMinutes; }

    public String getWhatLearned() { return whatLearned; }
    public void setWhatLearned(String whatLearned) { this.whatLearned = whatLearned; }

    public String getResourcesUsed() { return resourcesUsed; }
    public void setResourcesUsed(String resourcesUsed) { this.resourcesUsed = resourcesUsed; }

    public String getLearningTechniques() { return learningTechniques; }
    public void setLearningTechniques(String learningTechniques) { this.learningTechniques = learningTechniques; }

    public String getTipsAndTricks() { return tipsAndTricks; }
    public void setTipsAndTricks(String tipsAndTricks) { this.tipsAndTricks = tipsAndTricks; }

    public String getCommonMistakes() { return commonMistakes; }
    public void setCommonMistakes(String commonMistakes) { this.commonMistakes = commonMistakes; }

    public String getPracticeStrategies() { return practiceStrategies; }
    public void setPracticeStrategies(String practiceStrategies) { this.practiceStrategies = practiceStrategies; }

    public String getProjectExperience() { return projectExperience; }
    public void setProjectExperience(String projectExperience) { this.projectExperience = projectExperience; }

    public String getSelfReportedAchievement() { return selfReportedAchievement; }
    public void setSelfReportedAchievement(String selfReportedAchievement) { this.selfReportedAchievement = selfReportedAchievement; }

    public int getHelpfulCount() { return helpfulCount; }
    public void setHelpfulCount(int helpfulCount) { this.helpfulCount = helpfulCount; }

    public boolean isHidden() { return hidden; }
    public void setHidden(boolean hidden) { this.hidden = hidden; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
