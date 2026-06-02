package com.example.PGMS.model;

import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "rooms")
public class Room {
	
	public enum RoomStatus {
	    ACTIVE,
	    MAINTENANCE,
	    INACTIVE
	}

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 20, unique = true)
    private String roomNumber;

    @Column(nullable = false)
    private int sharingCapacity; // 1,2,3,...

    @Column(nullable = false)
    private double rentPerBed;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RoomStatus status;
    
    @OneToMany(mappedBy = "room", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Bed> beds;


	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getRoomNumber() {
		return roomNumber;
	}

	public void setRoomNumber(String roomNumber) {
		this.roomNumber = roomNumber;
	}

	public int getSharingCapacity() {
		return sharingCapacity;
	}

	public void setSharingCapacity(int sharingCapacity) {
		this.sharingCapacity = sharingCapacity;
	}

	public double getRentPerBed() {
		return rentPerBed;
	}

	public void setRentPerBed(double rentPerBed) {
		this.rentPerBed = rentPerBed;
	}

	public RoomStatus getStatus() {
		return status;
	}

	public void setStatus(RoomStatus status) {
		this.status = status;
	}

	public List<Bed> getBeds() {
		return beds;
	}

	public void setBeds(List<Bed> beds) {
		this.beds = beds;
	}
    
	
    
}

