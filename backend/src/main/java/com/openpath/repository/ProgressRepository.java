package com.openpath.repository;

import com.openpath.entity.Progress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProgressRepository extends JpaRepository<Progress, Long> {

    List<Progress> findByEnrollmentId(Long enrollmentId);

    Optional<Progress> findByEnrollmentIdAndPathItemId(Long enrollmentId, Long pathItemId);

    long countByEnrollmentIdAndCompletedTrue(Long enrollmentId);

    long countByCompletedTrue();

    boolean existsByLearnerIdAndCompletedTrue(Long learnerId);

    List<Progress> findTop10ByLearnerIdAndCompletedTrueOrderByCompletedAtDesc(Long learnerId);
}
