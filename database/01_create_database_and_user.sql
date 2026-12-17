-- ============================================================
-- OpenPath - Step 1: Create Database & Application User
-- Run this as MySQL root if you are setting up MySQL manually.
-- Note: Replace the placeholder password before running in MySQL.
-- ============================================================

CREATE DATABASE IF NOT EXISTS openpath_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- Create a dedicated non-root database user for OpenPath.
-- In .env, set DB_USERNAME=openpath_user and DB_PASSWORD=<your-password>.
CREATE USER IF NOT EXISTS 'openpath_user'@'127.0.0.1'
  IDENTIFIED BY 'replace-with-a-strong-db-password';

CREATE USER IF NOT EXISTS 'openpath_user'@'localhost'
  IDENTIFIED BY 'replace-with-a-strong-db-password';

GRANT ALL PRIVILEGES ON openpath_db.* TO 'openpath_user'@'127.0.0.1';
GRANT ALL PRIVILEGES ON openpath_db.* TO 'openpath_user'@'localhost';

FLUSH PRIVILEGES;
