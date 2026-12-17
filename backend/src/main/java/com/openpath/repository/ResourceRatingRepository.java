package com.openpath.repository;

import com.openpath.entity.ResourceRating;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResourceRatingRepository extends JpaRepository<ResourceRating, Long> {

    List<ResourceRating> findByResourceIdOrderByUpdatedAtDesc(Long resourceId);

    Optional<ResourceRating> findByResourceIdAndLearnerId(Long resourceId, Long learnerId);

    List<ResourceRating> findByResourceContributorIdOrderByUpdatedAtDesc(Long contributorId);

    boolean existsByLearnerIdAndResourceId(Long learnerId, Long resourceId);
}
