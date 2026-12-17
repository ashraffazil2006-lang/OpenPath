-- Day 2 Core Schema: Resources, Accessibility Reviews, Learning Paths, Enrollments, Progress, Bookmarks, Preferences, Notifications, Views

CREATE TABLE IF NOT EXISTS learning_resources (
    id BIGINT NOT NULL AUTO_INCREMENT,
    contributor_id BIGINT NOT NULL,
    reviewer_id BIGINT NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    topic VARCHAR(100) NOT NULL,
    language VARCHAR(50) NOT NULL,
    difficulty_level VARCHAR(30) NOT NULL,
    format VARCHAR(30) NOT NULL,
    estimated_duration_minutes INT NOT NULL,
    resource_url VARCHAR(500) NOT NULL,
    file_size_kb INT NULL,
    low_bandwidth_friendly BIT(1) NOT NULL DEFAULT b'0',
    has_captions BIT(1) NOT NULL DEFAULT b'0',
    has_transcript BIT(1) NOT NULL DEFAULT b'0',
    keyboard_navigable BIT(1) NOT NULL DEFAULT b'0',
    alt_text_provided BIT(1) NOT NULL DEFAULT b'0',
    readable_contrast BIT(1) NOT NULL DEFAULT b'0',
    accessible_format BIT(1) NOT NULL DEFAULT b'0',
    accessibility_notes VARCHAR(500) NULL,
    content_license VARCHAR(120) NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING_REVIEW',
    published BIT(1) NOT NULL DEFAULT b'0',
    reviewer_feedback TEXT NULL,
    reviewed_at DATETIME(6) NULL,
    average_rating DOUBLE NOT NULL DEFAULT 0.0,
    rating_count INT NOT NULL DEFAULT 0,
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_resources_contributor FOREIGN KEY (contributor_id) REFERENCES users (id),
    CONSTRAINT fk_resources_reviewer FOREIGN KEY (reviewer_id) REFERENCES users (id),
    INDEX idx_resources_status_published (status, published),
    INDEX idx_resources_topic_lang (topic, language),
    INDEX idx_resources_contributor (contributor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS accessibility_reviews (
    id BIGINT NOT NULL AUTO_INCREMENT,
    resource_id BIGINT NOT NULL,
    reviewer_id BIGINT NOT NULL,
    metadata_complete BIT(1) NOT NULL,
    captions_status VARCHAR(30) NOT NULL,
    transcripts_status VARCHAR(30) NOT NULL,
    keyboard_navigation_status VARCHAR(30) NOT NULL,
    alt_text_status VARCHAR(30) NOT NULL,
    color_contrast_status VARCHAR(30) NOT NULL,
    accessible_format_status VARCHAR(30) NOT NULL,
    decision VARCHAR(30) NOT NULL,
    feedback TEXT NULL,
    reviewed_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_reviews_resource FOREIGN KEY (resource_id) REFERENCES learning_resources (id),
    CONSTRAINT fk_reviews_reviewer FOREIGN KEY (reviewer_id) REFERENCES users (id),
    INDEX idx_reviews_resource (resource_id),
    INDEX idx_reviews_reviewed_at (reviewed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS learning_paths (
    id BIGINT NOT NULL AUTO_INCREMENT,
    creator_id BIGINT NOT NULL,
    title VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    topic VARCHAR(100) NOT NULL,
    language VARCHAR(50) NOT NULL,
    difficulty_level VARCHAR(30) NOT NULL,
    published BIT(1) NOT NULL DEFAULT b'1',
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_paths_creator FOREIGN KEY (creator_id) REFERENCES users (id),
    INDEX idx_paths_topic_lang (topic, language)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS path_items (
    id BIGINT NOT NULL AUTO_INCREMENT,
    learning_path_id BIGINT NOT NULL,
    resource_id BIGINT NOT NULL,
    step_order INT NOT NULL,
    prerequisite_item_id BIGINT NULL,
    notes VARCHAR(300) NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_path_items_path FOREIGN KEY (learning_path_id) REFERENCES learning_paths (id),
    CONSTRAINT fk_path_items_resource FOREIGN KEY (resource_id) REFERENCES learning_resources (id),
    CONSTRAINT fk_path_items_prereq FOREIGN KEY (prerequisite_item_id) REFERENCES path_items (id),
    INDEX idx_path_items_path_order (learning_path_id, step_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enrollments (
    id BIGINT NOT NULL AUTO_INCREMENT,
    learner_id BIGINT NOT NULL,
    learning_path_id BIGINT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'IN_PROGRESS',
    progress_percentage INT NOT NULL DEFAULT 0,
    enrolled_at DATETIME(6) NOT NULL,
    completed_at DATETIME(6) NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_enrollments_learner_path UNIQUE (learner_id, learning_path_id),
    CONSTRAINT fk_enrollments_learner FOREIGN KEY (learner_id) REFERENCES users (id),
    CONSTRAINT fk_enrollments_path FOREIGN KEY (learning_path_id) REFERENCES learning_paths (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS progress_records (
    id BIGINT NOT NULL AUTO_INCREMENT,
    enrollment_id BIGINT NOT NULL,
    path_item_id BIGINT NOT NULL,
    learner_id BIGINT NOT NULL,
    completed BIT(1) NOT NULL DEFAULT b'0',
    completed_at DATETIME(6) NULL,
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_progress_enrollment_item UNIQUE (enrollment_id, path_item_id),
    CONSTRAINT fk_progress_enrollment FOREIGN KEY (enrollment_id) REFERENCES enrollments (id),
    CONSTRAINT fk_progress_path_item FOREIGN KEY (path_item_id) REFERENCES path_items (id),
    CONSTRAINT fk_progress_learner FOREIGN KEY (learner_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bookmarks (
    id BIGINT NOT NULL AUTO_INCREMENT,
    learner_id BIGINT NOT NULL,
    resource_id BIGINT NOT NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_bookmarks_learner_resource UNIQUE (learner_id, resource_id),
    CONSTRAINT fk_bookmarks_learner FOREIGN KEY (learner_id) REFERENCES users (id),
    CONSTRAINT fk_bookmarks_resource FOREIGN KEY (resource_id) REFERENCES learning_resources (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS learner_preferences (
    id BIGINT NOT NULL AUTO_INCREMENT,
    learner_id BIGINT NOT NULL,
    preferred_language VARCHAR(50) NOT NULL DEFAULT 'English',
    preferred_difficulty VARCHAR(30) NULL,
    preferred_format VARCHAR(30) NULL,
    low_bandwidth_only BIT(1) NOT NULL DEFAULT b'0',
    require_captions BIT(1) NOT NULL DEFAULT b'0',
    require_transcripts BIT(1) NOT NULL DEFAULT b'0',
    require_keyboard_nav BIT(1) NOT NULL DEFAULT b'0',
    reminders_enabled BIT(1) NOT NULL DEFAULT b'1',
    reminder_time VARCHAR(10) NULL DEFAULT '19:00',
    updated_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_pref_learner UNIQUE (learner_id),
    CONSTRAINT fk_pref_learner FOREIGN KEY (learner_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message VARCHAR(500) NOT NULL,
    type VARCHAR(40) NOT NULL,
    reference_id BIGINT NULL,
    is_read BIT(1) NOT NULL DEFAULT b'0',
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users (id),
    INDEX idx_notifications_user_read (user_id, is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS resource_views (
    id BIGINT NOT NULL AUTO_INCREMENT,
    resource_id BIGINT NOT NULL,
    viewer_id BIGINT NULL,
    viewed_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT fk_views_resource FOREIGN KEY (resource_id) REFERENCES learning_resources (id),
    CONSTRAINT fk_views_viewer FOREIGN KEY (viewer_id) REFERENCES users (id),
    INDEX idx_views_resource_date (resource_id, viewed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
