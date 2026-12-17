package com.openpath.repository;

import com.openpath.entity.Bookmark;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BookmarkRepository extends JpaRepository<Bookmark, Long> {

    boolean existsByLearnerIdAndResourceId(Long learnerId, Long resourceId);

    Optional<Bookmark> findByLearnerIdAndResourceId(Long learnerId, Long resourceId);

    List<Bookmark> findByLearnerIdOrderByCreatedAtDesc(Long learnerId);
}
