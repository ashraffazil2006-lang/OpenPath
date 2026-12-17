package com.openpath.entity;

import com.openpath.enums.DifficultyLevel;
import com.openpath.enums.ResourceFormat;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;

/**
 * Stores a Learner's language, level, format, accessibility, and reminder preferences.
 */
@Entity
@Table(
        name = "learner_preferences",
        uniqueConstraints = @UniqueConstraint(name = "uk_pref_learner", columnNames = "learner_id")
)
public class LearnerPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "learner_id", nullable = false)
    private User learner;

    @Column(name = "preferred_language", nullable = false, length = 50)
    private String preferredLanguage = "English";

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "preferred_difficulty", length = 30)
    private DifficultyLevel preferredDifficulty;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "preferred_format", length = 30)
    private ResourceFormat preferredFormat;

    @Column(name = "low_bandwidth_only", nullable = false)
    private boolean lowBandwidthOnly = false;

    @Column(name = "require_captions", nullable = false)
    private boolean requireCaptions = false;

    @Column(name = "require_transcripts", nullable = false)
    private boolean requireTranscripts = false;

    @Column(name = "require_keyboard_nav", nullable = false)
    private boolean requireKeyboardNav = false;

    @Column(name = "reminders_enabled", nullable = false)
    private boolean remindersEnabled = true;

    @Column(name = "reminder_time", length = 10)
    private String reminderTime = "19:00";

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getLearner() { return learner; }
    public void setLearner(User learner) { this.learner = learner; }

    public String getPreferredLanguage() { return preferredLanguage; }
    public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }

    public DifficultyLevel getPreferredDifficulty() { return preferredDifficulty; }
    public void setPreferredDifficulty(DifficultyLevel preferredDifficulty) { this.preferredDifficulty = preferredDifficulty; }

    public ResourceFormat getPreferredFormat() { return preferredFormat; }
    public void setPreferredFormat(ResourceFormat preferredFormat) { this.preferredFormat = preferredFormat; }

    public boolean isLowBandwidthOnly() { return lowBandwidthOnly; }
    public void setLowBandwidthOnly(boolean lowBandwidthOnly) { this.lowBandwidthOnly = lowBandwidthOnly; }

    public boolean isRequireCaptions() { return requireCaptions; }
    public void setRequireCaptions(boolean requireCaptions) { this.requireCaptions = requireCaptions; }

    public boolean isRequireTranscripts() { return requireTranscripts; }
    public void setRequireTranscripts(boolean requireTranscripts) { this.requireTranscripts = requireTranscripts; }

    public boolean isRequireKeyboardNav() { return requireKeyboardNav; }
    public void setRequireKeyboardNav(boolean requireKeyboardNav) { this.requireKeyboardNav = requireKeyboardNav; }

    public boolean isRemindersEnabled() { return remindersEnabled; }
    public void setRemindersEnabled(boolean remindersEnabled) { this.remindersEnabled = remindersEnabled; }

    public String getReminderTime() { return reminderTime; }
    public void setReminderTime(String reminderTime) { this.reminderTime = reminderTime; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
