package com.example.PGMS.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(
    name = "pricing_config",
    uniqueConstraints = {
        @UniqueConstraint(columnNames = {"billingMonth"})
    }
)
public class PricingConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Format: yyyy-MM (example: 2025-02)
    @Column(nullable = false, unique = true)
    private String billingMonth;

    // Per-day food charge
    @Column(nullable = false)
    private double dailyFoodRate;

    // Notice period in days (example: 30)
    @Column(nullable = false)
    private int noticePeriodDays;

    // Advance amount collected during joining
    @Column(nullable = false)
    private double advanceAmount;

    // Lock pricing after rent generation (or after 4th)
    @Column(nullable = false)
    private boolean locked;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
    
    @Column(nullable = false)
    private double dailyRatePerPerson;

    // ---- lifecycle hooks ----
    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now(); 
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
    
    // getters & setters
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

	public double getDailyFoodRate() {
		return dailyFoodRate;
	}

	public void setDailyFoodRate(double dailyFoodRate) {
		this.dailyFoodRate = dailyFoodRate;
	}

	public int getNoticePeriodDays() {
		return noticePeriodDays;
	}

	public void setNoticePeriodDays(int noticePeriodDays) {
		this.noticePeriodDays = noticePeriodDays;
	}

	public double getAdvanceAmount() {
		return advanceAmount;
	}

	public void setAdvanceAmount(double advanceAmount) {
		this.advanceAmount = advanceAmount;
	}

	public boolean isLocked() {
		return locked;
	}

	public void setLocked(boolean locked) {
		this.locked = locked;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public LocalDateTime getUpdatedAt() {
		return updatedAt;
	}

	public void setUpdatedAt(LocalDateTime updatedAt) {
		this.updatedAt = updatedAt;
	}

	public double getDailyRatePerPerson() {
		return dailyRatePerPerson;
	}

	public void setDailyRatePerPerson(double dailyRatePerPerson) {
		this.dailyRatePerPerson = dailyRatePerPerson;
	}

	
    
    
}
