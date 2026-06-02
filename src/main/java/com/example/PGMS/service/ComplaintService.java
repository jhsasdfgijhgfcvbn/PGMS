package com.example.PGMS.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.PGMS.dto.ComplaintResponseDTO;
import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.exception.ResourceNotFoundException;
import com.example.PGMS.model.Complaint;
import com.example.PGMS.model.Complaint.ComplaintStatus;
import com.example.PGMS.model.Room;
import com.example.PGMS.model.Tenant;
import com.example.PGMS.model.Tenant.TenantStatus;
import com.example.PGMS.repository.ComplaintRepository;
import com.example.PGMS.repository.TenantRepository;
import com.example.PGMS.security.LoggedInUserProvider;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class ComplaintService {

	private final ComplaintRepository complaintRepository;
	private final TenantRepository tenantRepository;
	private final LoggedInUserProvider loggedInUserProvider;
	private final AuditService auditService;
	private final NotificationService notificationService;
	private final EmailService emailService;
	

	public ComplaintService(
			ComplaintRepository complaintRepository,
			TenantRepository tenantRepository,
			LoggedInUserProvider loggedInUserProvider,
			AuditService auditService,
			NotificationService notificationService,
			EmailService emailService) {

		this.complaintRepository = complaintRepository;
		this.tenantRepository = tenantRepository;
		this.loggedInUserProvider = loggedInUserProvider;
		this.auditService = auditService;
		this.notificationService = notificationService;
		this.emailService = emailService;
	}

	// ✅ CREATE COMPLAINT (RETURN DTO)
	public ComplaintResponseDTO createComplaint(Long tenantId, String title, String description) {

		Tenant tenant = tenantRepository.findById(tenantId)
				.orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

		if (tenant.getStatus() == TenantStatus.EXITED) {
			throw new InvalidOperationException("Only active tenants can raise complaints");
		}

		if (tenant.getBed() == null) {
			throw new InvalidOperationException("Tenant is not assigned to any room");
		}

		Room room = tenant.getBed().getRoom();

		Complaint complaint = new Complaint();
		complaint.setTenant(tenant);
		complaint.setRoom(room);
		complaint.setTitle(title);
		complaint.setDescription(description);
		complaint.setStatus(ComplaintStatus.OPEN);
		complaint.setCreatedAt(LocalDateTime.now());

		Complaint saved = complaintRepository.save(complaint);

		// ✅ convert to DTO here
		ComplaintResponseDTO dto = new ComplaintResponseDTO();
		dto.setComplaintId(saved.getId());
		dto.setTitle(saved.getTitle());
		dto.setDescription(saved.getDescription());
		dto.setStatus(saved.getStatus().name());
		dto.setCreatedAt(saved.getCreatedAt());
		
		notificationService.notifyComplaintRaised(tenant.getName(), title, complaint.getId());

		return dto;
	}

	// ✅ TENANT VIEW (RETURN DTO LIST)
	public List<ComplaintResponseDTO> getComplaintsForTenant(Long tenantId) {

		return complaintRepository
				.findByTenantIdOrderByCreatedAtDesc(tenantId)
				.stream()
				.map(c -> {

					ComplaintResponseDTO dto = new ComplaintResponseDTO();

					dto.setComplaintId(c.getId());
					dto.setTitle(c.getTitle());
					dto.setDescription(c.getDescription());
					dto.setStatus(c.getStatus().name());
					dto.setCreatedAt(c.getCreatedAt());
					dto.setResolutionNote(c.getResolutionNote());
					dto.setUpdatedAt(c.getUpdatedAt());

					return dto;

				})
				.toList();
	}

	// ✅ WARDEN / OWNER VIEW (ALREADY GOOD)
	public List<ComplaintResponseDTO> getComplaints(ComplaintStatus status) {

		List<Complaint> complaints;

		if (status != null) {
			complaints = complaintRepository.findByStatus(status);
		} else {
			complaints = complaintRepository.findAll();
		}

		return complaints.stream().map(c -> {

			ComplaintResponseDTO dto = new ComplaintResponseDTO();

			dto.setComplaintId(c.getId());
			dto.setTitle(c.getTitle());
			dto.setDescription(c.getDescription());
			dto.setStatus(c.getStatus().name());
			dto.setCreatedAt(c.getCreatedAt());
			dto.setResolutionNote(c.getResolutionNote());
			dto.setUpdatedAt(c.getUpdatedAt());
			dto.setTenantName(c.getTenant().getName());

			if (c.getTenant().getBed() != null) {
				dto.setRoomNumber(c.getTenant().getBed().getRoom().getRoomNumber());
				dto.setBedNumber(c.getTenant().getBed().getBedNumber());
			}

			return dto;

		}).toList();
	}

	// ✅ UPDATE STATUS (NO CHANGE NEEDED)
	public Complaint updateComplaintStatus(Long complaintId, ComplaintStatus status, String note) {

		Complaint complaint = complaintRepository.findById(complaintId)
				.orElseThrow(() -> new ResourceNotFoundException("Complaint not found"));

		ComplaintStatus oldStatus = complaint.getStatus();

		if (oldStatus == ComplaintStatus.RESOLVED) {
			throw new InvalidOperationException("Resolved complaint cannot be modified");
		}

		complaint.setStatus(status);

		if (status == ComplaintStatus.IN_PROGRESS || status == ComplaintStatus.RESOLVED) {

			if (note == null || note.isBlank()) {
				throw new InvalidOperationException("Note is required for this status");
			}

			complaint.setResolutionNote(note);
		}

		complaint.setUpdatedAt(LocalDateTime.now());

		Complaint saved = complaintRepository.save(complaint);
		
		notificationService.notifyComplaintUpdated(
			    complaint.getTenant().getUser().getId(),
			    status.name(),
			    note != null ? note : "",
			    complaint.getId()
			);
		
		emailService.sendComplaintUpdated(
			    complaint.getTenant().getUser().getEmail(),
			    complaint.getTenant().getName(),
			    status.name(),
			    note != null ? note : ""
			);

		Long wardenUserId = loggedInUserProvider.getUserId();

		auditService.log(
				"COMPLAINT_UPDATE",
				"COMPLAINT",
				complaint.getId(),
				wardenUserId,
				"WARDEN",
				oldStatus.name(),
				status.name(),
				complaint.getTenant().getUser().getId()
		);

		return saved;
	}
}