package com.example.PGMS.model;

import jakarta.persistence.*;

@Entity
@Table(
    name = "beds",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"room_id", "bed_number"})
    }
)
public class Bed {
	
	public enum BedStatus {
	    AVAILABLE,
	    OCCUPIED,
	    MAINTENANCE,
	    BLOCKED,
	    RESERVED
	}

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

	@Column(name = "bed_number", nullable = false, length = 10)
    private String bedNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BedStatus status;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;
    
    public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getBedNumber() {
		return bedNumber;
	}

	public void setBedNumber(String bedNumber) {
		this.bedNumber = bedNumber;
	}

	public BedStatus getStatus() {
		return status;
	}

	public void setStatus(BedStatus status) {
		this.status = status;
	}

	public Room getRoom() {
		return room;
	}

	public void setRoom(Room room) {
		this.room = room;
	}
}

