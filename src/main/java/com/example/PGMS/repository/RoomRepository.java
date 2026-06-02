package com.example.PGMS.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.PGMS.model.Room;
import com.example.PGMS.model.Room.RoomStatus;

public interface RoomRepository extends JpaRepository<Room, Long> {
    Optional<Room> findByRoomNumber(String roomNumber);
    
    List<Room> findByStatus(RoomStatus status);

	long countByStatus(RoomStatus active);

}

