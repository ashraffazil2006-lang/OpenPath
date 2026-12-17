package com.openpath.repository;

import com.openpath.entity.HelpfulVote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface HelpfulVoteRepository extends JpaRepository<HelpfulVote, Long> {

    boolean existsByExperienceIdAndLearnerId(Long experienceId, Long learnerId);

    Optional<HelpfulVote> findByExperienceIdAndLearnerId(Long experienceId, Long learnerId);
}
