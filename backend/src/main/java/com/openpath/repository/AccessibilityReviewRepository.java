package com.openpath.repository;

import com.openpath.entity.AccessibilityReview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AccessibilityReviewRepository extends JpaRepository<AccessibilityReview, Long> {

    List<AccessibilityReview> findByResourceIdOrderByReviewedAtDesc(Long resourceId);

    Optional<AccessibilityReview> findTopByResourceIdOrderByReviewedAtDesc(Long resourceId);

    List<AccessibilityReview> findByReviewerIdOrderByReviewedAtDesc(Long reviewerId);

    List<AccessibilityReview> findAllByOrderByReviewedAtDesc();

    List<AccessibilityReview> findByReviewedAtBetweenOrderByReviewedAtDesc(LocalDateTime start, LocalDateTime end);
}
