package com.example.PGMS.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.PGMS.model.Bed;
import com.example.PGMS.model.Bed.BedStatus;

public interface BedRepository extends JpaRepository<Bed, Long> {
	List<Bed> findByRoomIdAndStatus(Long roomId, BedStatus status);

	List<Bed> findByRoomId(Long id);

	long countByRoomIdAndStatus(Long id, BedStatus occupied);

	List<Bed> findByRoomIdIn(List<Long> roomIds);

	long countByRoomIdAndStatusIn(Long roomId, List<BedStatus> statuses);

	@Query("""
			    SELECT b FROM Bed b
			    WHERE b.status = 'AVAILABLE'
			      AND b.room.status = 'ACTIVE'
			      AND b.room.sharingCapacity = :sharing
			""")
	List<Bed> findAvailableBedsBySharing(@Param("sharing") Integer sharing);

	long countByStatus(BedStatus status);


}
