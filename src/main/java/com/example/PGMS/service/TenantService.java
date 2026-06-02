package com.example.PGMS.service;

import java.io.File;
import java.io.IOException;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.PGMS.dto.FinalSettlementResponseDTO;
import com.example.PGMS.dto.TenantBedChangeResponseDTO;
import com.example.PGMS.dto.TenantHomeDTO;
import com.example.PGMS.dto.TenantRentResponseDTO;
import com.example.PGMS.dto.UtilityResponseDTO;
import com.example.PGMS.dto.ComplaintResponseDTO;
import com.example.PGMS.dto.TenantAbsenceResponseDTO;
import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.exception.ResourceNotFoundException;
import com.example.PGMS.model.BedChangeRequest;
import com.example.PGMS.model.BedChangeRequest.Status;
import com.example.PGMS.model.PricingConfig;
import com.example.PGMS.model.Rent;
import com.example.PGMS.model.Rent.RentType;
import com.example.PGMS.model.Tenant;
import com.example.PGMS.model.Tenant.TenantStatus;
import com.example.PGMS.model.User.Role;
import com.example.PGMS.model.UtilityBill;
import com.example.PGMS.repository.AbsenceRepository;
import com.example.PGMS.repository.BedChangeRequestRepository;
import com.example.PGMS.repository.ComplaintRepository;
import com.example.PGMS.repository.RentRepository;
import com.example.PGMS.repository.TenantRepository;
import com.example.PGMS.repository.UserRepository;
import com.example.PGMS.repository.UtilityBillRepository;
import com.example.PGMS.security.LoggedInUserProvider;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class TenantService {

	private final TenantRepository tenantRepository;
	private final BedChangeRequestRepository bedChangeRequestRepository;
	private final RentRepository rentRepository;
	private final LoggedInUserProvider loggedInUserProvider;
	private final PricingConfigService pricingConfigService;
	private final ComplaintRepository complaintRepository;
	private final AbsenceRepository absenceRepository;
	private final UtilityBillRepository utilityBillRepository;
	private final NotificationService notificationService;
	private final UserRepository userRepository;
	private final EmailService emailService;

	public TenantService(TenantRepository tenantRepository, BedChangeRequestRepository bedChangeRequestRepository,
			RentRepository rentRepository, LoggedInUserProvider loggedInUserProvider,
			PricingConfigService pricingConfigService, ComplaintRepository complaintRepository,
			AbsenceRepository absenceRepository, UtilityBillRepository utilityBillRepository, NotificationService notificationService,
			UserRepository userRepository, EmailService emailService) {

		this.tenantRepository = tenantRepository;
		this.bedChangeRequestRepository = bedChangeRequestRepository;
		this.rentRepository = rentRepository;
		this.loggedInUserProvider = loggedInUserProvider;
		this.pricingConfigService = pricingConfigService;
		this.complaintRepository = complaintRepository;
		this.absenceRepository = absenceRepository;
		this.utilityBillRepository = utilityBillRepository;
		this.notificationService = notificationService;
		this.userRepository = userRepository;
		this.emailService = emailService;
	}

	// Helper
	private Tenant ensureTenantOwnership(Long tenantId) {

		Long loggedInUserId = loggedInUserProvider.getUserId();

		Tenant tenant = tenantRepository.findById(tenantId)
				.orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

		if (!tenant.getUser().getId().equals(loggedInUserId)) {
			throw new InvalidOperationException("Unauthorized access");
		}

		return tenant;
	}

	// HOME
	public TenantHomeDTO getTenantDashboard(Long userId) {

		Tenant tenant = tenantRepository.findByUserId(userId)
				.orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

		TenantHomeDTO dto = new TenantHomeDTO();

		// ===== BASIC =====
		dto.setTenantStatus(tenant.getStatus().name());

		if (tenant.getBed() != null) {
			dto.setRoomNumber(tenant.getBed().getRoom().getRoomNumber());
			dto.setBedNumber(tenant.getBed().getBedNumber());
		}

		rentRepository.findByTenantIdOrderByBillingMonthDesc(tenant.getId())
	    .stream()
	    .filter(r -> r.getStatus() != Rent.RentStatus.CANCELLED)
	    .findFirst()
	    .ifPresent(r -> dto.setRentStatus(r.getStatus().name()));

		// ===== COUNTS =====
		dto.setTotalComplaints(complaintRepository.countByTenantId(tenant.getId()));

		dto.setTotalAbsences(absenceRepository.countByTenantId(tenant.getId()));

		dto.setPendingBedRequests(
				bedChangeRequestRepository.countByTenantIdAndStatus(tenant.getId(), BedChangeRequest.Status.REQUESTED));

		// ===== RECENT (LIMIT 3) =====
		dto.setRecentComplaints(
				complaintRepository.findByTenantIdOrderByCreatedAtDesc(tenant.getId()).stream().limit(3).map(c -> {
					ComplaintResponseDTO d = new ComplaintResponseDTO();
					d.setComplaintId(c.getId());
					d.setTitle(c.getTitle());
					d.setStatus(c.getStatus().name());
					d.setCreatedAt(c.getCreatedAt());
					return d;
				}).toList());

		dto.setRecentAbsences(
				absenceRepository.findByTenantIdOrderByCreatedDateDesc(tenant.getId()).stream().limit(3).map(a -> {
					TenantAbsenceResponseDTO d = new TenantAbsenceResponseDTO();
					d.setAbsenceId(a.getId());
					d.setFromDate(a.getFromDate());
					d.setToDate(a.getToDate());
					d.setStatus(a.getStatus().name());
					return d;
				}).toList());

		if (tenant.getNoticeGivenDate() != null) {
			dto.setNoticeGivenDate(tenant.getNoticeGivenDate().toString());
		}

		if (tenant.getExitDate() != null) {
			dto.setExitDate(tenant.getExitDate().toString());
		}

		if (tenant.getLastRevokeDate() != null) {
			dto.setLastRevokeDate(tenant.getLastRevokeDate().toString());
			dto.setLastRevokeReason(tenant.getLastRevokeReason());
		}

		return dto;
	}

	public Tenant findByUserId(Long userId) {
		return tenantRepository.findByUserId(userId)
				.orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));
	}

	public List<Tenant> getAllActiveTenants() {
		return tenantRepository.findByStatus(TenantStatus.ACTIVE);
	}

	// BED CHANGE REQUEST
	public void requestBedChange(Long tenantId, String reason, Integer preferredSharing) {

		Tenant tenant = ensureTenantOwnership(tenantId);

		if (tenant.getStatus() == TenantStatus.EXITED) {
			throw new InvalidOperationException("Exited tenants cannot raise bed change request");
		}

		boolean exists = bedChangeRequestRepository.existsByTenantIdAndStatus(tenantId, Status.REQUESTED);

		if (exists) {
			throw new InvalidOperationException("Pending request already exists");
		}

		BedChangeRequest request = new BedChangeRequest();
		request.setTenant(tenant);
		request.setPurpose(reason);
		request.setPreferredSharing(preferredSharing);
		request.setStatus(Status.REQUESTED);
		request.setCreatedDate(LocalDate.now());

		bedChangeRequestRepository.save(request);
		
		notificationService.notifyBedChangeRequested(tenant.getName(), preferredSharing, request.getId());
	}

	// BED CHANGE LIST (DTO)
	public List<TenantBedChangeResponseDTO> getTenantBedChangeRequests(Long tenantId) {

		ensureTenantOwnership(tenantId);

		return bedChangeRequestRepository.findByTenantIdOrderByCreatedDateDesc(tenantId).stream().map(r -> {
			TenantBedChangeResponseDTO dto = new TenantBedChangeResponseDTO();
			dto.setRequestId(r.getId());
			dto.setPurpose(r.getPurpose());
			dto.setPreferredSharing(r.getPreferredSharing());
			dto.setStatus(r.getStatus().name());
			dto.setRejectionReason(r.getRejectionReason());
			dto.setApprovalComment(r.getApprovalComment());
			dto.setEffectiveMonth(r.getEffectiveMonth());
			dto.setCreatedDate(r.getCreatedDate());
			return dto;
		}).toList();
	}

	// RENTS (DTO)
	public List<TenantRentResponseDTO> getTenantRents(Long tenantId, String month) {

		ensureTenantOwnership(tenantId);

		List<Rent> rents;

		if (month != null && !month.isBlank()) {
			rents = rentRepository.findByTenantIdAndBillingMonth(tenantId, month).map(List::of).orElse(List.of());
		} else {
			rents = rentRepository.findByTenantIdOrderByBillingMonthDesc(tenantId);
		}

		return rents.stream()
				.filter(r -> r.getRentType() != Rent.RentType.FINAL_SETTLEMENT) 
				.filter(r -> r.getStatus() != Rent.RentStatus.CANCELLED)
				.map(rent -> {
					TenantRentResponseDTO dto = new TenantRentResponseDTO();

					dto.setBillingMonth(rent.getBillingMonth());

					if (rent.getTenant().getBed() != null) {
						dto.setRoomNumber(rent.getTenant().getBed().getRoom().getRoomNumber());
						dto.setBedNumber(rent.getTenant().getBed().getBedNumber());
					}

					dto.setBaseRent(rent.getBaseRent());
					dto.setFoodCharges(rent.getFoodCharges());
					dto.setFoodDeduction(rent.getFoodDeduction());
					dto.setUtilityCharges(rent.getUtilityCharges());
					dto.setTotalAmount(rent.getTotalAmount());
					dto.setStatus(rent.getStatus().name());
					dto.setRentId(rent.getId());

					dto.setPaymentProofPath(
							rent.getPaymentProofPath() != null ? "/" + rent.getPaymentProofPath() : null);

					YearMonth rentMonth = YearMonth.parse(rent.getBillingMonth());
					YearMonth utilityMonth = rentMonth.minusMonths(1);

					Long roomId = rent.getTenant().getBed() != null ? rent.getTenant().getBed().getRoom().getId()
							: rent.getTenant().getLastRoomId();

					List<UtilityBill> utilityBills = roomId != null
							? utilityBillRepository.findByRoomIdAndBillingMonth(roomId, utilityMonth.toString())
							: List.of();

					List<UtilityResponseDTO> utilityDTOs = utilityBills.stream().map(u -> {
						UtilityResponseDTO dtos = new UtilityResponseDTO();
						dtos.setUtilityType(u.getUtilityType().name());
						dtos.setUnitsConsumed(u.getUnitsConsumed());
						dtos.setPricePerUnit(u.getPricePerUnit());
						dtos.setTotalAmount(u.getTotalAmount());
						return dtos;
					}).toList();

					dto.setUtilities(utilityDTOs);

					return dto;

				}).toList();
	}

	// ─────────────────────────────────────────────────────────────────
	// TenantService.java — FIXED uploadPaymentProof + submitRentPayment
	// ─────────────────────────────────────────────────────────────────
	// Problems fixed:
	// 1. tenant & rent were out of scope in uploadPaymentProof
	// 2. Duplicate notification in both methods — removed from submitRentPayment
	// 3. submitRentPayment had old notifySystemAlert — replaced with proper method
	// ─────────────────────────────────────────────────────────────────

	// FILE UPLOAD
	public void uploadPaymentProof(Long tenantId, Long rentId, MultipartFile file) throws IOException {

	    if (file == null || file.isEmpty()) {
	        throw new InvalidOperationException("File is required");
	    }

	    List<String> allowedTypes = List.of("image/jpeg", "image/png", "application/pdf");

	    if (!allowedTypes.contains(file.getContentType())) {
	        throw new InvalidOperationException("Only JPG, PNG or PDF allowed");
	    }

	    if (file.getSize() > 2 * 1024 * 1024) {
	        throw new InvalidOperationException("File size must be <= 2MB");
	    }

	    if (file.getOriginalFilename() == null) {
	        throw new InvalidOperationException("Invalid file name");
	    }

	    String extension = file.getOriginalFilename()
	            .substring(file.getOriginalFilename().lastIndexOf("."));
	    String fileName = "rent_" + rentId + System.currentTimeMillis() + extension;
	    String uploadDir = System.getProperty("user.dir") + File.separator
	            + "uploads" + File.separator + "payments" + File.separator;

	    File dir = new File(uploadDir);
	    if (!dir.exists()) dir.mkdirs();

	    file.transferTo(new File(uploadDir + fileName));

	    // FIX: call submitRentPayment first — it saves the rent
	    submitRentPayment(tenantId, rentId, "payments/" + fileName);

	    // FIX: fetch tenant & rent HERE (after submitRentPayment) so they are in scope
	    Tenant tenant = tenantRepository.findById(tenantId)
	            .orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

	    Rent rent = rentRepository.findById(rentId)
	            .orElseThrow(() -> new ResourceNotFoundException("Rent not found"));

	    // Notify OWNER — in-app + email (only here, NOT in submitRentPayment)
	 // Instead of always calling notifyPaymentProofSubmitted:
	    boolean isFinalSettlement = rent.getRentType() == Rent.RentType.FINAL_SETTLEMENT;

	    userRepository.findByRole(Role.OWNER).forEach(owner -> {
	        if (isFinalSettlement) {
	            notificationService.notifyFinalSettlementProofSubmitted(
	                owner.getId(), tenant.getName(), rent.getBillingMonth(), rent.getId()
	            );
	        } else {
	            notificationService.notifyPaymentProofSubmitted(
	                owner.getId(), tenant.getName(), rent.getBillingMonth(), rent.getId()
	            );
	        }
	        emailService.sendPaymentProofSubmitted(
	                owner.getEmail(), tenant.getName(), rent.getBillingMonth()
	        );
	    });
	}

	// PAYMENT SAVE — notification REMOVED from here (handled above in uploadPaymentProof)
	public void submitRentPayment(Long tenantId, Long rentId, String proofPath) {

	    ensureTenantOwnership(tenantId);

	    Rent rent = rentRepository.findById(rentId)
	            .orElseThrow(() -> new ResourceNotFoundException("Rent not found"));

	    if (!rent.getTenant().getId().equals(tenantId)) {
	        throw new InvalidOperationException("Unauthorized rent access");
	    }

	    if (rent.getStatus() != Rent.RentStatus.PENDING) {
	        throw new InvalidOperationException("Payment already submitted or completed");
	    }

	    rent.setPaymentProofPath(proofPath);
	    rent.setPaymentSubmittedAt(LocalDate.now());
	    rent.setStatus(Rent.RentStatus.PAYMENT_SUBMITTED);

	    rentRepository.save(rent);

	    
	}
	// EXIT LOGIC (UNCHANGED)
	public void markExitNotice(Long tenantId, LocalDate exitDate) {

		Tenant tenant = ensureTenantOwnership(tenantId);

		LocalDate today = LocalDate.now();

		// ================= NOTICE LOGIC =================

		if (tenant.getNoticeGivenDate() == null) {
			tenant.setNoticeGivenDate(today);
		} else if (tenant.getLastRevokeDate() != null) {

			long gap = ChronoUnit.DAYS.between(tenant.getLastRevokeDate(), today);

			// Reset notice date if gap > 30 days
			if (gap > 30) {
				tenant.setNoticeGivenDate(today);
			}
		}

		// ================= ORIGINAL LOGIC =================

		if (tenant.getStatus() != TenantStatus.ACTIVE) {
			throw new InvalidOperationException("Only active tenants can submit exit notice");
		}

		if (tenant.getStatus() == TenantStatus.NOTICE_PERIOD) {
			throw new InvalidOperationException("Exit already initiated");
		}

		if (exitDate == null) {
			throw new InvalidOperationException("Exit date is required");
		}

		LocalDate currentDate = LocalDate.now();

		if (tenant.getTenantType() == Tenant.TenantType.DAILY) {

			if (exitDate.isBefore(currentDate)) {
				throw new InvalidOperationException("Exit date cannot be in past");
			}

			tenant.setExitDate(exitDate);
			tenant.setStatus(TenantStatus.NOTICE_PERIOD);
			tenant.setRefundableAdvance(0);

		} else {

			if (!exitDate.isAfter(currentDate)) {
				throw new InvalidOperationException("Exit date must be future");
			}

			long daysBetween = ChronoUnit.DAYS.between(tenant.getNoticeGivenDate(), exitDate);

			if (daysBetween > 60) {
				throw new InvalidOperationException("Exit date cannot exceed 60 days from today");
			}

			tenant.setExitDate(exitDate);
			tenant.setStatus(TenantStatus.NOTICE_PERIOD);

			PricingConfig pricing = pricingConfigService.getConfigForMonth(YearMonth.now().toString());

			if (daysBetween >= pricing.getNoticePeriodDays()) {
				tenant.setRefundableAdvance(tenant.getAdvanceAmount());
			} else {
				tenant.setRefundableAdvance(0);
			}
		}

		tenantRepository.save(tenant);
		
		notificationService.notifyExitNoticeSubmitted(tenant.getName(), exitDate.toString(), tenant.getId());
		
		notificationService.notifyExitNoticeRegistered(
			    tenant.getUser().getId(),
			    exitDate.toString(),
			    tenant.getId()
			);
		
		notificationService.notifyExitMovedToSettlement(     
			    tenant.getUser().getId(), 
			    tenant.getId()
			);
		
		emailService.sendExitNoticeRegistered(
			    tenant.getUser().getEmail(),
			    tenant.getName(),
			    exitDate.toString()
			);
	}

	public void revokeExit(Long tenantId, String reason) {

		Tenant tenant = ensureTenantOwnership(tenantId);

		if (tenant.getStatus() != TenantStatus.NOTICE_PERIOD) {
			throw new InvalidOperationException("Cannot revoke at this stage");
		}

		if (tenant.getExitDate() == null) {
			throw new InvalidOperationException("No exit request found");
		}

		if (!LocalDate.now().isBefore(tenant.getExitDate())) {
			throw new InvalidOperationException("Exit date already reached");
		}

		// ================= VALIDATION =================

		if (reason == null || reason.isBlank()) {
			throw new InvalidOperationException("Revoke reason is required");
		}

		// Prevent multiple revoke same day
		if (tenant.getLastRevokeDate() != null && tenant.getLastRevokeDate().equals(LocalDate.now())) {

			throw new InvalidOperationException("You can revoke only once per day");
		}

		// Optional: prevent last-day revoke
		long daysLeft = ChronoUnit.DAYS.between(LocalDate.now(), tenant.getExitDate());
		if (daysLeft < 1) {
			throw new InvalidOperationException("Cannot revoke on last day");
		}

		// ================= UPDATE =================

		tenant.setLastRevokeDate(LocalDate.now());
		tenant.setLastRevokeReason(reason);

		tenant.setExitDate(null);
		tenant.setStatus(TenantStatus.ACTIVE);

		tenantRepository.save(tenant);
		
		// Notify WARDEN that a tenant revoked their exit
		userRepository.findByRole(Role.WARDEN).forEach(w ->
	    notificationService.notifyExitRevoked(w.getId(), tenant.getName(), reason, tenant.getId())
	);
	}

	// FINAL SETTLEMENT
	public FinalSettlementResponseDTO getFinalSettlement(Long tenantId) {

		Optional<Rent> optionalRent = rentRepository.findTopByTenantIdAndRentTypeOrderByBillingMonthDesc(tenantId,
				RentType.FINAL_SETTLEMENT);

		if (optionalRent.isEmpty()) {
			return null; // IMPORTANT
		}

		Rent rent = optionalRent.get();

		FinalSettlementResponseDTO dto = new FinalSettlementResponseDTO();

		dto.setBillingMonth(rent.getBillingMonth());
		dto.setBaseRent(rent.getBaseRent());
		dto.setFoodCharges(rent.getFoodCharges());
		dto.setFoodDeduction(rent.getFoodDeduction());
		dto.setUtilityCharges(rent.getUtilityCharges());
		dto.setTotalAmount(rent.getTotalAmount());
		dto.setSettlementStatus(rent.getStatus().name());
		dto.setRefundProcessedAt(rent.getRefundProcessedAt());
		dto.setPendingDuesAbsorbed(rent.getPendingDuesAbsorbed());
		dto.setRentId(rent.getId());

		if (rent.getRefundProofPath() != null) {
			dto.setRefundProofUrl("/" + rent.getRefundProofPath());
		}
		YearMonth rentMonth = YearMonth.parse(rent.getBillingMonth());
		YearMonth utilityMonth = rentMonth.minusMonths(1);

		dto.setUtilityMonth(utilityMonth.toString());

		Long roomId = rent.getTenant().getBed() != null ? rent.getTenant().getBed().getRoom().getId()
				: rent.getTenant().getLastRoomId();

		List<UtilityBill> utilityBills = roomId != null
				? utilityBillRepository.findByRoomIdAndBillingMonth(roomId, utilityMonth.toString())
				: List.of();

		List<UtilityResponseDTO> utilities = utilityBills.stream().map(u -> {
			UtilityResponseDTO d = new UtilityResponseDTO();
			d.setUtilityType(u.getUtilityType().name());
			d.setUnitsConsumed(u.getUnitsConsumed());
			d.setPricePerUnit(u.getPricePerUnit());
			d.setTotalAmount(u.getTotalAmount());
			return d;
		}).toList();

		dto.setUtilities(utilities);

		return dto;
	}
}