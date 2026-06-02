package com.example.PGMS.model;

import java.time.LocalDate;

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
@Table(name = "rents", uniqueConstraints = { @UniqueConstraint(columnNames = { "tenant_id", "billing_month", "rent_type" }) })
public class Rent {

	public enum RentStatus {
		PENDING, 
		PAYMENT_SUBMITTED, 
		PAID, 
		REJECTED,
		REFUND_PENDING,
		REFUND_COMPLETED,
		CANCELLED
	}

	public enum RentType {
	    NORMAL,
	    FINAL_SETTLEMENT
	}

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "billing_month", nullable = false, length = 7)
	private String billingMonth;

	@Column(nullable = false)
	private double baseRent;

	@Column(nullable = false)
	private double foodCharges;

	@Column(nullable = false)
	private double foodDeduction;

	@Column(nullable = false)
	private double utilityCharges;

	@Column(nullable = false)
	private double totalAmount;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private RentStatus status;
	
	@Column(nullable = false)
	private double pendingDuesAbsorbed = 0;

	// 🔹 NEW FIELDS
	@Column(name = "payment_proof_path")
	private String paymentProofPath;

	@Column(name = "payment_submitted_at")
	private LocalDate paymentSubmittedAt;

	@Column(name = "paid_at")
	private LocalDate paidAt;
	
	@Enumerated(EnumType.STRING)
	private RentType rentType = RentType.NORMAL;
	
	@Column(nullable = true)
	private String refundProofPath;

	@Column(nullable = true)
	private LocalDate refundProcessedAt;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "tenant_id", nullable = false)
	private Tenant tenant;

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

	public double getBaseRent() {
		return baseRent;
	}

	public void setBaseRent(double baseRent) {
		this.baseRent = baseRent;
	}

	public double getFoodCharges() {
		return foodCharges;
	}

	public void setFoodCharges(double foodCharges) {
		this.foodCharges = foodCharges;
	}

	public double getFoodDeduction() {
		return foodDeduction;
	}

	public void setFoodDeduction(double foodDeduction) {
		this.foodDeduction = foodDeduction;
	}

	public double getUtilityCharges() {
		return utilityCharges;
	}

	public void setUtilityCharges(double utilityCharges) {
		this.utilityCharges = utilityCharges;
	}

	public double getTotalAmount() {
		return totalAmount;
	}

	public void setTotalAmount(double totalAmount) {
		this.totalAmount = totalAmount;
	}

	public RentStatus getStatus() {
		return status;
	}

	public void setStatus(RentStatus status) {
		this.status = status;
	}

	public Tenant getTenant() {
		return tenant;
	}

	public void setTenant(Tenant tenant) {
		this.tenant = tenant;
	}

	public String getPaymentProofPath() {
		return paymentProofPath;
	}

	public void setPaymentProofPath(String paymentProofPath) {
		this.paymentProofPath = paymentProofPath;
	}

	public LocalDate getPaymentSubmittedAt() {
		return paymentSubmittedAt;
	}

	public void setPaymentSubmittedAt(LocalDate paymentSubmittedAt) {
		this.paymentSubmittedAt = paymentSubmittedAt;
	}

	public LocalDate getPaidAt() {
		return paidAt;
	}

	public void setPaidAt(LocalDate paidAt) {
		this.paidAt = paidAt;
	}

	public RentType getRentType() {
		return rentType;
	}

	public void setRentType(RentType rentType) {
		this.rentType = rentType;
	}

	public String getRefundProofPath() {
		return refundProofPath;
	}

	public void setRefundProofPath(String refundProofPath) {
		this.refundProofPath = refundProofPath;
	}

	public LocalDate getRefundProcessedAt() {
		return refundProcessedAt;
	}

	public void setRefundProcessedAt(LocalDate refundProcessedAt) {
		this.refundProcessedAt = refundProcessedAt;
	}

	public double getPendingDuesAbsorbed() {
		return pendingDuesAbsorbed;
	}

	public void setPendingDuesAbsorbed(double pendingDuesAbsorbed) {
		this.pendingDuesAbsorbed = pendingDuesAbsorbed;
	}
	
	

}
