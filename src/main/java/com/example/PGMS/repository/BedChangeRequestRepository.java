package com.example.PGMS.repository;

import java.time.YearMonth;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.example.PGMS.model.BedChangeRequest;
import com.example.PGMS.model.BedChangeRequest.Status;

public interface BedChangeRequestRepository extends JpaRepository<BedChangeRequest, Long> {

	List<BedChangeRequest> findByStatus(BedChangeRequest.Status status);

	long countByStatus(Status requested);

	boolean existsByTenantIdAndStatus(Long tenantId, Status requested);

	List<BedChangeRequest> findByTenantIdOrderByCreatedDateDesc(Long tenantId);

	List<BedChangeRequest> findByStatusAndEffectiveMonth(Status status, YearMonth effectiveMonth);

	@Query("""
			   select r from BedChangeRequest r
			   where r.status = 'APPROVED'
			   and r.effectiveMonth < :currentMonth
			""")
	List<BedChangeRequest> findApprovedBeforeMonth(YearMonth currentMonth);

	int countByTenantIdAndStatus(Long id, Status requested);
	
	Optional<BedChangeRequest> findByTenantIdAndStatus(Long tenantId, Status status);

}
