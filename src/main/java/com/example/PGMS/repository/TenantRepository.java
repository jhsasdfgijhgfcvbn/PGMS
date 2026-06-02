package com.example.PGMS.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.PGMS.model.Tenant;
import com.example.PGMS.model.Tenant.TenantStatus;
import com.example.PGMS.model.Tenant.TenantType;

public interface TenantRepository extends JpaRepository<Tenant, Long> {

	@Query("""
			    SELECT t FROM Tenant t
			    WHERE t.status = 'ACTIVE'
			      AND t.bed IS NOT NULL
			      AND t.bed.room.id = :roomId
			""")
	List<Tenant> findActiveTenantsByRoomId(Long roomId);

	Optional<Tenant> findByUserId(Long userId);

	@Query("""
		    SELECT t FROM Tenant t
		    WHERE (t.bed.room.id = :roomId OR t.lastRoomId = :roomId)
		    AND t.joinDate <= :monthEnd
		    AND (t.exitDate IS NULL OR t.exitDate >= :monthStart)
		    """)
		List<Tenant> findTenantsStayedInMonth(
		    @Param("roomId") Long roomId,
		    @Param("monthStart") LocalDate monthStart,
		    @Param("monthEnd") LocalDate monthEnd);

	long countByStatus(TenantStatus noticePeriod);
	
	List<Tenant> findByStatusIn(List<TenantStatus> statuses);

	List<Tenant> findByStatus(TenantStatus active);
	
	// for utility recalculation on normal rents
	@Query("SELECT t FROM Tenant t WHERE t.bed.room.id = :roomId AND t.status IN ('ACTIVE', 'NOTICE_PERIOD')")
	List<Tenant> findTenantsInRoom(@Param("roomId") Long roomId);

	List<Tenant> findByStatusAndLastRoomIdAndTenantType(TenantStatus exitWithDues, Long roomId, TenantType monthly);

	boolean existsByPhone(String phone);


}
