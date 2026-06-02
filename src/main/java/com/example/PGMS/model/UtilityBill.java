package com.example.PGMS.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
    name = "utility_bills",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"room_id", "billing_month", "utility_type"})
    }
)
public class UtilityBill {
	
	public enum UtilityType {
	    ELECTRICITY,
	    WATER,
	    GAS
	}

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "billing_month", nullable = false, length = 7)
    private String billingMonth; 

    @Column(nullable = false)
    private int unitsConsumed;

    @Column(nullable = false)
    private int pricePerUnit;

    @Column(nullable = false)
    private double totalAmount;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "utility_type", nullable = false, length = 30)
    private UtilityType utilityType;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "room_id", nullable = false)
    private Room room;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}
	

	public String getBillingMonth() {
		return billingMonth;
	}

	public void setBillingMonth(String billingMonth) {
		this.billingMonth = billingMonth;
	}

	public UtilityType getUtilityType() {
		return utilityType;
	}

	public void setUtilityType(UtilityType utilityType) {
		this.utilityType = utilityType;
	}

	public int getUnitsConsumed() {
		return unitsConsumed;
	}

	public void setUnitsConsumed(int unitsConsumed) {
		this.unitsConsumed = unitsConsumed;
	}

	public int getPricePerUnit() {
		return pricePerUnit;
	}

	public void setPricePerUnit(int pricePerUnit) {
		this.pricePerUnit = pricePerUnit;
	}

	public double getTotalAmount() {
		return totalAmount;
	}

	public void setTotalAmount(double totalAmount) {
		this.totalAmount = totalAmount;
	}

	public Room getRoom() {
		return room;
	}

	public void setRoom(Room room) {
		this.room = room;
	}
    
    
}

