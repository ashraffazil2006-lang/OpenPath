package com.openpath.repository;

import com.openpath.entity.StudySession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface StudySessionRepository extends JpaRepository<StudySession, Long> {

    List<StudySession> findByLearnerIdAndStudyDateBetweenOrderByStudyDateAsc(
            Long learnerId, LocalDate start, LocalDate end);

    List<StudySession> findByLearnerIdOrderByRecordedAtDesc(Long learnerId);
}
