package com.example.PGMS.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.PGMS.model.AuditLog;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    List<AuditLog> findByPerformedByRole(String role);

    List<AuditLog> findByTargetUserId(Long userId);
}

