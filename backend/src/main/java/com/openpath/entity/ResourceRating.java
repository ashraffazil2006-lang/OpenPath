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
import jakarta.persistence.UniqueConstraint;

import java.time.LocalDateTime;

/**
 * Learner rating and review for an approved resource after recorded engagement.
 * Unique constraint prevents duplicate reviews per learner per resource.
 */
@Entity
@Table(
        name = "resource_ratings",
        uniqueConstraints = @UniqueConstraint(name = "uk_ratings_learner_resource", columnNames = {"learner_id", "resource_id"})
)
public class ResourceRating {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "resource_id", nullable = false)
    private LearningResource resource;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "learner_id", nullable = false)
    private User learner;

    @Column(name = "overall_rating", nullable = false)
    private int overallRating;

    @Column(name = "clarity_rating", nullable = false)
    private int clarityRating;

    @Column(name = "beginner_friendliness", nullable = false)
    private int beginnerFriendliness;

    @Column(name = "practical_usefulness", nullable = false)
    private int practicalUsefulness;

    @Column(name = "accessibility_experience", nullable = false)
    private int accessibilityExperience;

    @Column(name = "written_feedback", columnDefinition = "TEXT")
    private String writtenFeedback;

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

    public LearningResource getResource() { return resource; }
    public void setResource(LearningResource resource) { this.resource = resource; }

    public User getLearner() { return learner; }
    public void setLearner(User learner) { this.learner = learner; }

    public int getOverallRating() { return overallRating; }
    public void setOverallRating(int overallRating) { this.overallRating = overallRating; }

    public int getClarityRating() { return clarityRating; }
    public void setClarityRating(int clarityRating) { this.clarityRating = clarityRating; }

    public int getBeginnerFriendliness() { return beginnerFriendliness; }
    public void setBeginnerFriendliness(int beginnerFriendliness) { this.beginnerFriendliness = beginnerFriendliness; }

    public int getPracticalUsefulness() { return practicalUsefulness; }
    public void setPracticalUsefulness(int practicalUsefulness) { this.practicalUsefulness = practicalUsefulness; }

    public int getAccessibilityExperience() { return accessibilityExperience; }
    public void setAccessibilityExperience(int accessibilityExperience) { this.accessibilityExperience = accessibilityExperience; }

    public String getWrittenFeedback() { return writtenFeedback; }
    public void setWrittenFeedback(String writtenFeedback) { this.writtenFeedback = writtenFeedback; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
