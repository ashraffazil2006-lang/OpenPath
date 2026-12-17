# Learning Guide 5: Day 2 Resources, Accessibility Review Workflow & Learning Paths

This guide explains every Day 2 backend & frontend file in simple English so any third-year B.Tech CSE teammate can explain or modify it during evaluation.

---

## 1. Flyway Versioned Migrations (`V1`, `V2`, `V3`)

Instead of letting Hibernate overwrite tables (`ddl-auto: update`), we use **Flyway** (`backend/src/main/resources/db/migration/`):
- `V1__day1_users.sql`: Baseline `users` table.
- `V2__day2_core_tables.sql`: Creates `learning_resources`, `accessibility_reviews`, `learning_paths`, `path_items`, `enrollments`, `progress_records`, `bookmarks`, `learner_preferences`, `notifications`, and `resource_views`.
- `V3__day3_innovations.sql`: Creates `study_goals`, `study_tasks`, `study_sessions`, `resource_ratings`, `learning_experiences`, `helpful_votes`, `experience_bookmarks`, `resource_reports`, and `personal_notes`.
- In `application.yml`, `spring.flyway.baseline-on-migrate: true` lets Flyway safely adopt the existing Day 1 database without losing any `users` rows, and `spring.jpa.hibernate.ddl-auto: validate` verifies every Java `@Entity` matches MySQL tables.

---

## 2. Resource Catalogue & Quality-Gated Review (`ResourceService.java`, `ResourceController.java`)

### Why each file exists
- `LearningResource.java` & `AccessibilityReview.java`: Separate **contributor-reported flags** (`hasCaptions`, `hasTranscript`, etc. on `LearningResource`) from **reviewer-verified results** (`ChecklistStatus` `YES`/`NO`/`NOT_APPLICABLE`/`UNKNOWN` on `AccessibilityReview`).
- `ResourceRequest.java`: Bean Validation DTO (`@NotBlank`, `@Size`, `@Min`, `@Max`).
- `ResourceController.java` + `ReviewQueueController.java`: Exposes REST endpoints secured by `@PreAuthorize("hasRole('CONTRIBUTOR')")`, `@PreAuthorize("hasRole('REVIEWER')")`, and `@PreAuthorize("hasRole('LEARNER')")`.

### Key Business Rules inside `ResourceService.java`
1. **URL Validation (`validateResourceUrl`):** Allows `http://` and `https://` URLs (or bundled `/samples/` files without `..`), rejecting malformed schemes with `422 BusinessRuleException`.
2. **Publication Gate (`submitResource` & `updateAndResubmit`):** Every new or edited submission starts with `status = PENDING_REVIEW` and `published = false`.
3. **Self-Review Prevention (`reviewResource`):**
   ```java
   if (resource.getContributor().getId().equals(reviewer.getId())) {
       throw new ForbiddenOperationException("Contributors cannot review or approve their own resources.");
   }
   ```
4. **Metadata Gate:** A reviewer cannot set `decision = APPROVED` unless `metadataComplete == true` and `accessibleFormatStatus != ChecklistStatus.NO`.
5. **Contributor Notification:** Every review decision calls `notificationService.createNotification(...)` so the contributor receives an in-app notification.
6. **Discovery & Recommendations (`searchApprovedResources`, `getRecommendations`):** Only `published = true && status = APPROVED` resources are searchable. Recommendations score each approved resource against the learner's `LearnerPreference` and return explicit `matchReasons`.

---

## 3. Learning Paths & Prerequisite Cycle Validation (`LearningPathService.java`)

### How Circular Prerequisites Are Prevented
In `LearningPathService.validateNoPrerequisiteCycle(Long itemId, PathItem candidatePrereq)`:
1. We create a `Set<Long> visited` and add `itemId`.
2. Using a simple `while (current != null)` loop, we walk upward through `current.getPrerequisiteItem()`.
3. If `visited.add(current.getId())` returns `false`, a loop exists — we immediately throw `BusinessRuleException` (`422`) **before** changing the JPA entity!

### Enrollment & Step Progress Rules
- **No duplicate enrollments:** Checked in service (`existsByLearnerIdAndLearningPathId`) and enforced by MySQL unique constraint `uk_enrollments_learner_path` (`409 Conflict`).
- **Record ownership:** `updateStepProgress()` checks `enrollment.getLearner().getId().equals(learner.getId())` (`403 Forbidden` if another learner tries).
- **Prerequisite order:** If a `PathItem` has a `prerequisiteItem`, that prerequisite must already have `completed = true` in `progress_records` (`422` otherwise).
- **Progress percentage:** `Math.round((completedSteps * 100.0) / totalSteps)` updates `Enrollment.progressPercentage` and marks `EnrollmentStatus.COMPLETED` when 100%.

---

## 4. Likely Evaluator Questions & Live Modification Ideas

- **Q: "Where do you prevent learners from seeing unapproved resources?"**
  - In `LearningResourceRepository.searchApprovedResources` (`WHERE r.published = true AND r.status = APPROVED`) and `ResourceService.getResourceDetail` (throws `403` if not published and caller is neither owner nor reviewer).
- **Q: "What if I ask you to add a new `ResourceFormat` like `INFOGRAPHIC`?"**
  - Add `INFOGRAPHIC` to `enums/ResourceFormat.java` and to the `FORMATS` arrays in `ExploreResourcesPage.jsx` and `AddResourcePage.jsx`. Since `format` is stored as `VARCHAR(30)` in V2 SQL, no destructive DB change is needed!
