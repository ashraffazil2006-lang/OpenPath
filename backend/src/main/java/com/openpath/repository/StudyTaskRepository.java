package com.openpath.repository;

import com.openpath.entity.StudyTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface StudyTaskRepository extends JpaRepository<StudyTask, Long> {

    List<StudyTask> findByLearnerIdOrderByScheduledDateAscIdAsc(Long learnerId);

    List<StudyTask> findByLearnerIdAndScheduledDateBetweenOrderByScheduledDateAscIdAsc(
            Long learnerId, LocalDate start, LocalDate end);

    List<StudyTask> findByLearnerIdAndScheduledDateOrderByIdAsc(Long learnerId, LocalDate date);

    boolean existsByLearnerIdAndRecurrenceGroupIdAndScheduledDate(
            Long learnerId, String recurrenceGroupId, LocalDate scheduledDate);

    List<StudyTask> findByStudyGoalId(Long studyGoalId);
}
