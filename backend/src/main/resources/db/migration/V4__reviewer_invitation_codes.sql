-- Reviewer invitations:
-- Reviewers cannot self-register with a public role selection. A trusted operator
-- issues a random, expiring, single-use code through scripts/issue-reviewer-invite.sh.
-- Only a SHA-256 hash of the code is stored; the plain code is shown once to the operator.

CREATE TABLE IF NOT EXISTS reviewer_invitation_codes (
    id BIGINT NOT NULL AUTO_INCREMENT,
    code_hash CHAR(64) NOT NULL,
    expires_at DATETIME(6) NOT NULL,
    used_at DATETIME(6) NULL,
    used_by_user_id BIGINT NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_reviewer_invite_code_hash (code_hash),
    CONSTRAINT fk_reviewer_invite_used_by FOREIGN KEY (used_by_user_id) REFERENCES users (id),
    INDEX idx_reviewer_invite_expiry (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
