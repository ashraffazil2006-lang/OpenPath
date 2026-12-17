-- Day 3 Innovations Schema:
-- Study Planner (goals, tasks, actual study sessions), Ratings, Community Experiences, Helpful Votes, Moderation Reports, Personal Notes

CREATE TABLE IF NOT EXISTS study_goals (
    id BIGINT NOT NULL AUTO_INCREMENT,
    learner_id BIGINT NOT NULL,
    learning_path_id BIGINT NULL,
    subject VARCHAR(150) NOT NULL,
    goal_title VARCHAR(180) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    target_date DATE NOT NULL,
    daily_minutes INT NOT NULL,
    tutorial_minutes INT NOT NULL DEFAULT 0,
    practice_minutes INT NOT NULL DEFAULT 0,
    project_minutes INT NOT NULL DEFAULT 0,
    revision_minutes INT NOT NULL DEFAULT 0,
    preferred_days VARCHAR(60) NOT NULL DEFAULT 'MON,TUE,WED,THU,FRI,SAT,SUN',
    active BIT(1) NOT NULL DEFAULT b'1',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_goals_learner FOREIGN KEY (learner_id) REFERENCES users (id),
    CONSTRAINT fk_goals_path FOREIGN KEY (learning_path_id) REFERENCES learning_paths (id),
    INDEX idx_goals_learner (learner_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS study_tasks (
    id BIGINT NOT NULL AUTO_INCREMENT,
    learner_id BIGINT NOT NULL,
    study_goal_id BIGINT NULL,
    resource_id BIGINT NULL,
    path_item_id BIGINT NULL,
    title VARCHAR(180) NOT NULL,
    notes VARCHAR(500) NULL,
    category VARCHAR(30) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    planned_minutes INT NOT NULL,
    actual_minutes INT NOT NULL DEFAULT 0,
    scheduled_date DATE NOT NULL,
    recurrence_type VARCHAR(20) NOT NULL DEFAULT 'NONE',
    recurrence_days VARCHAR(60) NULL,
    recurrence_start_date DATE NULL,
    recurrence_end_date DATE NULL,
    recurrence_group_id VARCHAR(64) NULL,
    reminder_enabled BIT(1) NOT NULL DEFAULT b'1',
    reminder_time VARCHAR(10) NULL DEFAULT '19:00',
    completed_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_tasks_learner FOREIGN KEY (learner_id) REFERENCES users (id),
    CONSTRAINT fk_tasks_goal FOREIGN KEY (study_goal_id) REFERENCES study_goals (id),
    CONSTRAINT fk_tasks_resource FOREIGN KEY (resource_id) REFERENCES learning_resources (id),
    CONSTRAINT fk_tasks_path_item FOREIGN KEY (path_item_id) REFERENCES path_items (id),
    CONSTRAINT uk_tasks_recurrence_date UNIQUE (learner_id, recurrence_group_id, scheduled_date),
    INDEX idx_tasks_learner_date (learner_id, scheduled_date),
    INDEX idx_tasks_goal (study_goal_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS study_sessions (
    id BIGINT NOT NULL AUTO_INCREMENT,
    learner_id BIGINT NOT NULL,
    study_task_id BIGINT NULL,
    resource_id BIGINT NULL,
    category VARCHAR(30) NOT NULL,
    study_date DATE NOT NULL,
    duration_minutes INT NOT NULL,
    notes VARCHAR(400) NULL,
    recorded_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_sessions_learner FOREIGN KEY (learner_id) REFERENCES users (id),
    CONSTRAINT fk_sessions_task FOREIGN KEY (study_task_id) REFERENCES study_tasks (id),
    CONSTRAINT fk_sessions_resource FOREIGN KEY (resource_id) REFERENCES learning_resources (id),
    INDEX idx_sessions_learner_date (learner_id, study_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS resource_ratings (
    id BIGINT NOT NULL AUTO_INCREMENT,
    resource_id BIGINT NOT NULL,
    learner_id BIGINT NOT NULL,
    overall_rating INT NOT NULL,
    clarity_rating INT NOT NULL,
    beginner_friendliness INT NOT NULL,
    practical_usefulness INT NOT NULL,
    accessibility_experience INT NOT NULL,
    written_feedback TEXT NULL,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_ratings_learner_resource UNIQUE (learner_id, resource_id),
    CONSTRAINT fk_ratings_resource FOREIGN KEY (resource_id) REFERENCES learning_resources (id),
    CONSTRAINT fk_ratings_learner FOREIGN KEY (learner_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS learning_experiences (
    id BIGINT NOT NULL AUTO_INCREMENT,
    author_id BIGINT NOT NULL,
    topic VARCHAR(100) NOT NULL,
    title VARCHAR(180) NOT NULL,
    initial_level VARCHAR(30) NOT NULL,
    study_duration_days INT NOT NULL,
    daily_study_hours DOUBLE NOT NULL,
    daily_schedule_summary VARCHAR(500) NOT NULL,
    tutorial_minutes INT NOT NULL DEFAULT 60,
    practice_minutes INT NOT NULL DEFAULT 60,
    project_minutes INT NOT NULL DEFAULT 45,
    revision_minutes INT NOT NULL DEFAULT 15,
    what_learned TEXT NOT NULL,
    resources_used VARCHAR(600) NOT NULL,
    learning_techniques VARCHAR(600) NOT NULL,
    tips_and_tricks VARCHAR(600) NULL,
    common_mistakes VARCHAR(600) NULL,
    practice_strategies VARCHAR(600) NULL,
    project_experience VARCHAR(600) NULL,
    self_reported_achievement VARCHAR(300) NULL,
    helpful_count INT NOT NULL DEFAULT 0,
    hidden BIT(1) NOT NULL DEFAULT b'0',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_exp_author FOREIGN KEY (author_id) REFERENCES users (id),
    INDEX idx_exp_topic (topic)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS helpful_votes (
    id BIGINT NOT NULL AUTO_INCREMENT,
    experience_id BIGINT NOT NULL,
    learner_id BIGINT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_helpful_exp_learner UNIQUE (experience_id, learner_id),
    CONSTRAINT fk_helpful_exp FOREIGN KEY (experience_id) REFERENCES learning_experiences (id),
    CONSTRAINT fk_helpful_learner FOREIGN KEY (learner_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS experience_bookmarks (
    id BIGINT NOT NULL AUTO_INCREMENT,
    experience_id BIGINT NOT NULL,
    learner_id BIGINT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_exp_bookmark_learner UNIQUE (experience_id, learner_id),
    CONSTRAINT fk_exp_bm_exp FOREIGN KEY (experience_id) REFERENCES learning_experiences (id),
    CONSTRAINT fk_exp_bm_learner FOREIGN KEY (learner_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS resource_reports (
    id BIGINT NOT NULL AUTO_INCREMENT,
    reporter_id BIGINT NOT NULL,
    target_type VARCHAR(30) NOT NULL,
    target_id BIGINT NOT NULL,
    reason VARCHAR(500) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    moderator_id BIGINT NULL,
    resolution_note VARCHAR(500) NULL,
    created_at DATETIME(6) NOT NULL,
    resolved_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_reports_reporter FOREIGN KEY (reporter_id) REFERENCES users (id),
    CONSTRAINT fk_reports_moderator FOREIGN KEY (moderator_id) REFERENCES users (id),
    INDEX idx_reports_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS personal_notes (
    id BIGINT NOT NULL AUTO_INCREMENT,
    learner_id BIGINT NOT NULL,
    resource_id BIGINT NULL,
    study_task_id BIGINT NULL,
    page_number INT NULL,
    title VARCHAR(180) NOT NULL,
    content TEXT NOT NULL,
    ai_generated BIT(1) NOT NULL DEFAULT b'0',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_notes_learner FOREIGN KEY (learner_id) REFERENCES users (id),
    CONSTRAINT fk_notes_resource FOREIGN KEY (resource_id) REFERENCES learning_resources (id),
    CONSTRAINT fk_notes_task FOREIGN KEY (study_task_id) REFERENCES study_tasks (id),
    INDEX idx_notes_learner (learner_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
