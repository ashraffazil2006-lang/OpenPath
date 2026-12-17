package com.openpath.repository;

import com.openpath.entity.PathItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PathItemRepository extends JpaRepository<PathItem, Long> {

    List<PathItem> findByLearningPathIdOrderByStepOrderAscIdAsc(Long learningPathId);

    long countByLearningPathId(Long learningPathId);

    boolean existsByLearningPathIdAndResourceId(Long learningPathId, Long resourceId);

    List<PathItem> findByPrerequisiteItemId(Long prerequisiteItemId);
}
