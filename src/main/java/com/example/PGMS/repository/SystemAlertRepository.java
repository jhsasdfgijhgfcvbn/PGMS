package com.example.PGMS.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import com.example.PGMS.model.SystemAlert;

public interface SystemAlertRepository extends JpaRepository<SystemAlert, Long> {

	boolean existsByRoomIdAndMonth(long roomId, String previousMonth);

	@Modifying
	@Query("""
	   update SystemAlert a
	   set a.resolved = true
	   where a.roomId = :roomId
	   and a.month = :month
	   and a.resolved = false
	""")
	void markResolved(Long roomId, String month);
}
