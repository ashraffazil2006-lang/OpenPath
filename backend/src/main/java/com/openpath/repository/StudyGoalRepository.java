package com.openpath.repository;

import com.openpath.entity.StudyGoal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudyGoalRepository extends JpaRepository<StudyGoal, Long> {

    List<StudyGoal> findByLearnerIdOrderByActiveDescCreatedAtDesc(Long learnerId);

    List<StudyGoal> findByLearnerIdAndActiveTrueOrderByCreatedAtDesc(Long learnerId);
}
