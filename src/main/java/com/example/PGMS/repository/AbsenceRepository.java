package com.example.PGMS.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.example.PGMS.model.Absence;
import com.example.PGMS.model.Absence.AbsenceStatus;

public interface AbsenceRepository extends JpaRepository<Absence, Long> {
	List<Absence> findByTenantIdAndStatusAndFromDateBetween(Long tenantId, Absence.AbsenceStatus status,
			LocalDate start, LocalDate end);

	List<Absence> findByStatus(Absence.AbsenceStatus status);

	long countByStatus(AbsenceStatus requested);

	@Query("""
			SELECT COUNT(a) > 0 FROM Absence a
			WHERE a.tenant.id = :tenantId
			AND a.status <> 'REJECTED'
			AND a.fromDate <= :toDate
			AND a.toDate >= :fromDate
			""")
	boolean existsOverlappingAbsence(Long tenantId, LocalDate fromDate, LocalDate toDate);
	
	@Query("""
			SELECT a FROM Absence a
			WHERE a.tenant.id = :tenantId
			AND a.status = 'APPROVED'
			AND a.fromDate <= :monthEnd
			AND a.toDate >= :monthStart
			""")
	List<Absence> findApprovedAbsencesForMonth(Long tenantId, LocalDate monthStart, LocalDate monthEnd);

	List<Absence> findByTenantIdOrderByCreatedDateDesc(Long tenantId);

	int countByTenantId(Long id);


}
