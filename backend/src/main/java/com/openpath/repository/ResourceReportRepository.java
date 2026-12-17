package com.openpath.repository;

import com.openpath.entity.ResourceReport;
import com.openpath.enums.ReportStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ResourceReportRepository extends JpaRepository<ResourceReport, Long> {

    List<ResourceReport> findByStatusOrderByCreatedAtAsc(ReportStatus status);

    List<ResourceReport> findAllByOrderByCreatedAtDesc();
}
