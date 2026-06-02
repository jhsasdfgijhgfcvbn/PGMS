package com.example.PGMS.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.PGMS.model.Rent;
import com.example.PGMS.model.Rent.RentStatus;
import com.example.PGMS.model.Rent.RentType;

public interface RentRepository extends JpaRepository<Rent, Long> {
    
	Optional<Rent> findByTenantIdAndBillingMonth(Long tenantId, String billingMonth);

	boolean existsByTenantIdAndBillingMonth(Long id, String billingMonth);

	List<Rent> findByBillingMonth(String string);

	Optional<Rent> findTopByTenantIdOrderByBillingMonthDesc(Long id);
	
	List<Rent> findByStatus(Rent.RentStatus status);

	List<Rent> findByTenantIdOrderByBillingMonthDesc(Long tenantId);

	List<Rent> findByBillingMonthAndStatus(String month, RentStatus status);

	long countByStatus(RentStatus paymentSubmitted);

	boolean existsByTenantIdAndBillingMonthAndRentType(Long tenantId, String billingMonth, RentType finalSettlement);

	Optional<Rent> findTopByTenantIdAndRentTypeOrderByBillingMonthDesc(Long tenantId, RentType finalSettlement);

	Optional<Rent> findByTenantIdAndBillingMonthAndRentType(Long tenantId, String billingMonth, RentType finalSettlement);

	List<Rent> findByTenantIdAndStatusIn(Long tenantId, List<RentStatus> statuses);

	boolean existsByBillingMonthAndRentType(String billingMonth, Rent.RentType rentType);
}

