package com.example.PGMS.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.PGMS.model.Complaint;
import com.example.PGMS.model.Complaint.ComplaintStatus;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    
	List<Complaint> findByTenantIdOrderByCreatedAtDesc(Long tenantId);

	List<Complaint> findByStatus(ComplaintStatus status);

	long countByStatus(ComplaintStatus open);

	int countByTenantId(Long id);
}

