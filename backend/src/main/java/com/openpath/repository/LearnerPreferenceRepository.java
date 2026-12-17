package com.openpath.repository;

import com.openpath.entity.LearnerPreference;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface LearnerPreferenceRepository extends JpaRepository<LearnerPreference, Long> {

    Optional<LearnerPreference> findByLearnerId(Long learnerId);
}
