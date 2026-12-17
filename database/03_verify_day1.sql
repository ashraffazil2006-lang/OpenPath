-- ============================================================
-- OpenPath - Step 3: Verification Queries for Day 1
-- Run these queries to confirm the database and users table work.
-- Never select password_hash when showing screenshots to judges.
-- ============================================================

USE openpath_db;

-- 1. Confirm the table exists
SHOW TABLES;

-- 2. Inspect column names, data types, and constraints
DESCRIBE users;

-- 3. View registered accounts safely (without password_hash)
SELECT
    id,
    name,
    email,
    role,
    preferred_language,
    created_at,
    updated_at
FROM users
ORDER BY id ASC;

-- 4. Count users grouped by role
SELECT role, COUNT(*) AS total_users
FROM users
GROUP BY role;
