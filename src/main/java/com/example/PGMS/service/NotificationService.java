package com.example.PGMS.service;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.PGMS.dto.NotificationResponseDTO;
import com.example.PGMS.dto.NotificationSummaryDTO;
import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.exception.ResourceNotFoundException;
import com.example.PGMS.model.Notification;
import com.example.PGMS.model.Notification.NotificationType;
import com.example.PGMS.model.User.Role;
import com.example.PGMS.repository.NotificationRepository;
import com.example.PGMS.repository.UserRepository;

@Service
@Transactional
public class NotificationService {

	private final NotificationRepository notificationRepository;
	private final UserRepository userRepository;

	public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
		this.notificationRepository = notificationRepository;
		this.userRepository = userRepository;
	}

	// ══════════════════════════════════════════════
	// CORE CREATE
	// ══════════════════════════════════════════════

	public void create(Long recipientUserId, NotificationType type, String title, String message, Long relatedEntityId,
			String relatedEntityType) {
		Notification n = new Notification();
		n.setRecipientUserId(recipientUserId);
		n.setType(type);
		n.setTitle(title);
		n.setMessage(message);
		n.setRelatedEntityId(relatedEntityId);
		n.setRelatedEntityType(relatedEntityType);
		notificationRepository.save(n);
	}

	// ══════════════════════════════════════════════
	// READ
	// ══════════════════════════════════════════════

	public NotificationSummaryDTO getSummary(Long userId) {
		long unread = notificationRepository.countByRecipientUserIdAndIsReadFalse(userId);
		List<NotificationResponseDTO> list = notificationRepository
				.findByRecipientUserIdOrderByCreatedAtDesc(userId, PageRequest.of(0, 20)).stream().map(this::toDTO)
				.toList();
		return new NotificationSummaryDTO(unread, list);
	}

	public List<NotificationResponseDTO> getAll(Long userId, int page) {
		return notificationRepository.findByRecipientUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, 20))
				.stream().map(this::toDTO).toList();
	}

	public List<NotificationResponseDTO> getUnread(Long userId) {
		return notificationRepository.findByRecipientUserIdAndIsReadFalseOrderByCreatedAtDesc(userId).stream()
				.map(this::toDTO).toList();
	}

	public void markAllRead(Long userId) {
		notificationRepository.markAllReadByUserId(userId);
	}

	public void markOneRead(Long notificationId, Long userId) {
		Notification n = notificationRepository.findById(notificationId)
				.orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
		if (!n.getRecipientUserId().equals(userId))
			throw new InvalidOperationException("Unauthorized");
		notificationRepository.markOneRead(notificationId, userId);
	}

	// ══════════════════════════════════════════════
	// PAYMENT TRIGGERS
	// ══════════════════════════════════════════════

	public void notifyPaymentApproved(Long tenantUserId, String billingMonth, Long rentId) {
		create(tenantUserId, NotificationType.PAYMENT_APPROVED, "Payment Confirmed ✅",
				"Your rent payment for " + billingMonth + " has been approved.", rentId, "RENT");
	}

	public void notifyPaymentRejected(Long tenantUserId, String billingMonth, Long rentId) {
		create(tenantUserId, NotificationType.PAYMENT_REJECTED, "Payment Rejected ❌",
				"Your rent payment for " + billingMonth + " was rejected. Please re-submit with a valid proof.", rentId,
				"RENT");
	}

	public void notifyRefundProcessed(Long tenantUserId, String billingMonth, Long rentId) {
		create(tenantUserId, NotificationType.REFUND_PROCESSED, "Refund Processed 💰",
				"Your refund for " + billingMonth + " has been processed. Check your account.", rentId, "RENT");
	}

	// Called when tenant uploads payment proof — alerts owner/warden
	public void notifyPaymentProofSubmitted(Long staffUserId, String tenantName, String billingMonth, Long rentId) {
		create(staffUserId, NotificationType.PAYMENT_PROOF_SUBMITTED, "Payment Proof Submitted 📎",
				tenantName + " has uploaded payment proof for " + billingMonth + ". Please review.", rentId, "RENT");
	}

	public void notifyFinalSettlementProofSubmitted(Long staffUserId, String tenantName, String billingMonth,
			Long rentId) {
		create(staffUserId, NotificationType.PAYMENT_PROOF_SUBMITTED, "Settlement Proof Submitted 📎",
				tenantName + " uploaded final settlement proof for " + billingMonth, rentId, "FINAL_SETTLEMENT");
	}

	// ══════════════════════════════════════════════
	// FINAL SETTLEMENT TRIGGERS
	// ══════════════════════════════════════════════

	public void notifyFinalSettlementApproved(Long tenantUserId, String billingMonth, Long rentId) {
		create(tenantUserId, NotificationType.FINAL_SETTLEMENT_APPROVED, "Final Settlement Approved ✅",
				"Your final settlement for " + billingMonth + " has been approved. Refund will be processed shortly.",
				rentId, "RENT");
	}

	public void notifyFinalSettlementRejected(Long tenantUserId, String billingMonth, Long rentId) {
		create(tenantUserId, NotificationType.FINAL_SETTLEMENT_REJECTED, "Final Settlement Rejected ❌",
				"Your final settlement for " + billingMonth + " was rejected. Please re-submit payment proof.", rentId,
				"RENT");
	}

	// ══════════════════════════════════════════════
	// ABSENCE TRIGGERS
	// ══════════════════════════════════════════════

	public void notifyAbsenceApproved(Long tenantUserId, String fromDate, String toDate, Long absenceId) {
		create(tenantUserId, NotificationType.ABSENCE_APPROVED, "Absence Approved ✅",
				"Your absence from " + fromDate + " to " + toDate + " has been approved. Food deduction applied.",
				absenceId, "ABSENCE");
	}

	public void notifyAbsenceRejected(Long tenantUserId, String fromDate, String toDate, String reason,
			Long absenceId) {
		create(tenantUserId, NotificationType.ABSENCE_REJECTED, "Absence Rejected ❌",
				"Your absence from " + fromDate + " to " + toDate + " was rejected. Reason: " + reason, absenceId,
				"ABSENCE");
	}

	// ══════════════════════════════════════════════
	// COMPLAINT TRIGGERS
	// ══════════════════════════════════════════════

	public void notifyComplaintUpdated(Long tenantUserId, String status, String note, Long complaintId) {
		create(tenantUserId, NotificationType.COMPLAINT_UPDATED, "Complaint Update 🔔",
				"Your complaint status changed to " + status + ". Note: " + note, complaintId, "COMPLAINT");
	}

	// ══════════════════════════════════════════════
	// BED CHANGE TRIGGERS
	// ══════════════════════════════════════════════

	public void notifyBedChangeApproved(Long tenantUserId, String effectiveMonth, Long requestId) {
		create(tenantUserId, NotificationType.BED_CHANGE_APPROVED, "Bed Change Approved ✅",
				"Your bed change request has been approved. The warden will move you to your new bed shortly.",
				requestId, "BED_CHANGE");
	}

	public void notifyBedChangeRejected(Long tenantUserId, String reason, Long requestId) {
		create(tenantUserId, NotificationType.BED_CHANGE_REJECTED, "Bed Change Rejected ❌",
				"Your bed change request was rejected. Reason: " + reason, requestId, "BED_CHANGE");
	}

	public void notifyBedChangeExecuted(Long tenantUserId, String newBed, String newRoom, Long requestId) {
		create(tenantUserId, NotificationType.BED_CHANGE_EXECUTED, "Bed Changed 🛏️",
				"You have been moved to Bed " + newBed + " in Room " + newRoom + " as per your request.", requestId,
				"BED_CHANGE");
	}

	public void notifyBedReservationCancelled(Long tenantUserId, Long requestId) {
		create(tenantUserId, NotificationType.BED_RESERVATION_CANCELLED, "Bed Change Cancelled ⚠️",
				"Your bed change request was automatically cancelled as the effective month has passed.", requestId,
				"BED_CHANGE");
	}

	// ══════════════════════════════════════════════
	// EXIT TRIGGERS
	// ══════════════════════════════════════════════

	public void notifyExitNoticeRegistered(Long tenantUserId, String exitDate, Long tenantId) {
		create(tenantUserId, NotificationType.EXIT_NOTICE_ACCEPTED, "Exit Notice Registered 📋",
				"Your exit notice has been registered. Exit date: " + exitDate + ". Please clear all dues.", tenantId,
				"TENANT");
	}

	public void notifyExitMovedToSettlement(Long tenantUserId, Long tenantId) {
		create(tenantUserId, NotificationType.EXIT_MOVED_TO_SETTLEMENT, "Final Settlement Pending 🏁",
				"Your exit date has passed. Your account is now under final settlement review.", tenantId, "TENANT");
	}

	public void notifyExitFinalized(Long tenantUserId, Long tenantId) {
		create(tenantUserId, NotificationType.EXIT_FINALIZED, "Exit Finalized 🏁",
				"Your exit has been finalized by the warden. Thank you for staying with us!", tenantId, "TENANT");
	}

	// Notify warden/owner when tenant revokes exit
	public void notifyExitRevoked(Long staffUserId, String tenantName, String reason, Long tenantId) {
		create(staffUserId, NotificationType.EXIT_REVOKED, "Exit Revoked 🔄",
				tenantName + " has revoked their exit notice. Reason: " + reason, tenantId, "TENANT");
	}

	// ══════════════════════════════════════════════
	// RENT TRIGGERS
	// ══════════════════════════════════════════════

	public void notifyRentGenerated(Long tenantUserId, String billingMonth, double amount, Long rentId) {
		create(tenantUserId, NotificationType.RENT_GENERATED, "Rent Generated 📄",
				"Your rent for " + billingMonth + " has been generated. Amount due: ₹" + String.format("%.0f", amount)
						+ ". Please pay before the due date.",
				rentId, "RENT");
	}

	// ══════════════════════════════════════════════
	// SYSTEM / REMINDER TRIGGERS
	// ══════════════════════════════════════════════

	public void notifySystemAlert(Long staffUserId, String message, Long roomId) {
		create(staffUserId, NotificationType.SYSTEM_ALERT, "System Alert ⚠️", message, roomId, "ROOM");
	}

	// ══════════════════════════════════════════════
	// INJECT UserRepository
	// ══════════════════════════════════════════════

	// ══════════════════════════════════════════════
	// HELPER — notify all active wardens
	// ══════════════════════════════════════════════

	private void notifyAllWardens(NotificationType type, String title, String message, Long entityId,
			String entityType) {
		userRepository.findByRole(Role.WARDEN)
				.forEach(w -> create(w.getId(), type, title, message, entityId, entityType));
	}

	// ══════════════════════════════════════════════
	// WARDEN REQUEST NOTIFICATIONS
	// ══════════════════════════════════════════════

	public void notifyComplaintRaised(String tenantName, String title, Long complaintId) {
		notifyAllWardens(NotificationType.COMPLAINT_UPDATED, "New Complaint 💬",
				tenantName + " raised: \"" + title + "\"", complaintId, "COMPLAINT");
	}

	public void notifyAbsenceRequested(String tenantName, String fromDate, String toDate, Long absenceId) {
		notifyAllWardens(NotificationType.ABSENCE_APPROVED, "Absence Request ✈️",
				tenantName + " requested absence: " + fromDate + " → " + toDate, absenceId, "ABSENCE");
	}

	public void notifyBedChangeRequested(String tenantName, int preferredSharing, Long requestId) {
		notifyAllWardens(NotificationType.BED_CHANGE_APPROVED, "Bed Change Request 🛏️",
				tenantName + " wants " + preferredSharing + "-sharing room", requestId, "BED_CHANGE");
	}

	public void notifyExitNoticeSubmitted(String tenantName, String exitDate, Long tenantId) {
		notifyAllWardens(NotificationType.EXIT_NOTICE_ACCEPTED, "Exit Notice 🚪",
				tenantName + " submitted exit notice. Exit: " + exitDate, tenantId, "TENANT");
	}

	// ══════════════════════════════════════════════
	// MAPPER
	// ══════════════════════════════════════════════

	private NotificationResponseDTO toDTO(Notification n) {
		NotificationResponseDTO dto = new NotificationResponseDTO();
		dto.setId(n.getId());
		dto.setType(n.getType().name());
		dto.setTitle(n.getTitle());
		dto.setMessage(n.getMessage());
		dto.setRead(n.isRead());
		dto.setCreatedAt(n.getCreatedAt());
		dto.setRelatedEntityId(n.getRelatedEntityId());
		dto.setRelatedEntityType(n.getRelatedEntityType());
		return dto;
	}
}