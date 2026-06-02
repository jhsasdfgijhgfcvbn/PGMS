package com.example.PGMS.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "notifications")
public class Notification {

	public enum NotificationType {

		// Payment
		PAYMENT_APPROVED, PAYMENT_REJECTED, PAYMENT_PROOF_SUBMITTED, REFUND_PROCESSED,

		// Final Settlement
		FINAL_SETTLEMENT_APPROVED, FINAL_SETTLEMENT_REJECTED,

		// Absence
		ABSENCE_APPROVED, ABSENCE_REJECTED,

		// Complaint
		COMPLAINT_UPDATED,

		// Bed Change
		BED_CHANGE_APPROVED, BED_CHANGE_REJECTED, BED_CHANGE_EXECUTED, BED_RESERVATION_CANCELLED,

		// Exit
		EXIT_NOTICE_ACCEPTED, EXIT_MOVED_TO_SETTLEMENT, EXIT_FINALIZED, EXIT_REVOKED,

		// Rent
		RENT_GENERATED,

		// Proactive Reminders
		PRICING_CONFIG_REMINDER, UTILITY_BILL_REMINDER,

		// System
		SYSTEM_ALERT
	}

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false)
	private Long recipientUserId;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 50)
	private NotificationType type;

	@Column(nullable = false, length = 150)
	private String title;

	@Column(nullable = false, length = 500)
	private String message;

	@Column(nullable = false)
	private boolean isRead = false;

	@Column(nullable = false)
	private LocalDateTime createdAt = LocalDateTime.now();

	private Long relatedEntityId;

	@Column(length = 50)
	private String relatedEntityType;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Long getRecipientUserId() {
		return recipientUserId;
	}

	public void setRecipientUserId(Long recipientUserId) {
		this.recipientUserId = recipientUserId;
	}

	public NotificationType getType() {
		return type;
	}

	public void setType(NotificationType type) {
		this.type = type;
	}

	public String getTitle() {
		return title;
	}

	public void setTitle(String title) {
		this.title = title;
	}

	public String getMessage() {
		return message;
	}

	public void setMessage(String message) {
		this.message = message;
	}

	public boolean isRead() {
		return isRead;
	}

	public void setRead(boolean isRead) {
		this.isRead = isRead;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public Long getRelatedEntityId() {
		return relatedEntityId;
	}

	public void setRelatedEntityId(Long relatedEntityId) {
		this.relatedEntityId = relatedEntityId;
	}

	public String getRelatedEntityType() {
		return relatedEntityType;
	}

	public void setRelatedEntityType(String relatedEntityType) {
		this.relatedEntityType = relatedEntityType;
	}
}