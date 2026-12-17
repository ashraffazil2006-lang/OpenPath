-- =====================================================================
-- OpenPath - Railway Cloud MySQL: Dedicated Least-Privilege App Account
-- =====================================================================
-- Why run this?
-- Instead of letting Spring Boot connect to cloud MySQL as the root user,
-- create a dedicated database (`openpath_db`) and a dedicated app user
-- (`openpath_app`) with privileges restricted ONLY to `openpath_db.*`.
--
-- Replace '<PASTE_YOUR_GENERATED_PROD_DB_PASSWORD>' before running!
-- Never commit real passwords to Git.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS openpath_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'openpath_app'@'%'
  IDENTIFIED BY '<PASTE_YOUR_GENERATED_PROD_DB_PASSWORD>';

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP
  ON openpath_db.*
  TO 'openpath_app'@'%';

FLUSH PRIVILEGES;
