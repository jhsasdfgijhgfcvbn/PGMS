package com.example.PGMS.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.PGMS.model.UtilityBill;
import com.example.PGMS.model.UtilityBill.UtilityType;

public interface UtilityBillRepository extends JpaRepository<UtilityBill, Long> {
    List<UtilityBill> findByRoomIdAndBillingMonth(Long roomId, String billingMonth);
    
	boolean existsByRoomIdAndBillingMonthAndUtilityType(Long roomId, String billingMonth, UtilityType utilityType);

	boolean existsByRoomIdAndBillingMonth(Long roomId, String previousMonth);

}

