package com.openpath.repository;

import com.openpath.entity.LearningExperience;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface LearningExperienceRepository extends JpaRepository<LearningExperience, Long> {

    @Query("""
            SELECT e FROM LearningExperience e
            WHERE e.hidden = false
              AND (:topic IS NULL OR :topic = '' OR LOWER(e.topic) = LOWER(:topic))
              AND (:q IS NULL OR :q = '' OR LOWER(e.title) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(e.topic) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(e.whatLearned) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(e.learningTechniques) LIKE LOWER(CONCAT('%', :q, '%')))
            ORDER BY e.helpfulCount DESC, e.createdAt DESC
            """)
    List<LearningExperience> searchVisible(@Param("topic") String topic, @Param("q") String q);
}
