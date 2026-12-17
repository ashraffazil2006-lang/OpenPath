package com.openpath.repository;

import com.openpath.entity.PersonalNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PersonalNoteRepository extends JpaRepository<PersonalNote, Long> {

    List<PersonalNote> findByLearnerIdOrderByUpdatedAtDesc(Long learnerId);

    List<PersonalNote> findByLearnerIdAndResourceIdOrderByUpdatedAtDesc(Long learnerId, Long resourceId);
}
