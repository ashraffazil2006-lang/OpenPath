package com.openpath.repository;

import com.openpath.entity.Enrollment;
import com.openpath.enums.EnrollmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {

    boolean existsByLearnerIdAndLearningPathId(Long learnerId, Long learningPathId);

    Optional<Enrollment> findByLearnerIdAndLearningPathId(Long learnerId, Long learningPathId);

    List<Enrollment> findByLearnerIdOrderByUpdatedAtDesc(Long learnerId);

    long countByStatus(EnrollmentStatus status);

    long countByProgressPercentageGreaterThan(int threshold);
}
