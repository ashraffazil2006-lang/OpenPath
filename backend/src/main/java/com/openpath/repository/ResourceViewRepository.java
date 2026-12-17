package com.openpath.repository;

import com.openpath.entity.ResourceView;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;

public interface ResourceViewRepository extends JpaRepository<ResourceView, Long> {

    long countByResourceId(Long resourceId);

    long countByViewedAtBetween(LocalDateTime start, LocalDateTime end);

    boolean existsByResourceIdAndViewerId(Long resourceId, Long viewerId);
}
