package com.openpath.repository;

import com.openpath.entity.ExperienceBookmark;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ExperienceBookmarkRepository extends JpaRepository<ExperienceBookmark, Long> {

    boolean existsByExperienceIdAndLearnerId(Long experienceId, Long learnerId);

    Optional<ExperienceBookmark> findByExperienceIdAndLearnerId(Long experienceId, Long learnerId);
}
