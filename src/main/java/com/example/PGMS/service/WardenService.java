package com.example.PGMS.service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.PGMS.dto.AvailableBedResponseDTO;
import com.example.PGMS.dto.BedChangeRequestResponseDTO;
import com.example.PGMS.dto.BedResponseDTO;
import com.example.PGMS.dto.RoomResponseDTO;
import com.example.PGMS.dto.TenantResponseDTO;
import com.example.PGMS.dto.WardenHomeDTO;
import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.exception.ResourceNotFoundException;
import com.example.PGMS.model.Absence.AbsenceStatus;
import com.example.PGMS.model.Bed;
import com.example.PGMS.model.Bed.BedStatus;
import com.example.PGMS.model.BedChangeRequest;
import com.example.PGMS.model.BedChangeRequest.Status;
import com.example.PGMS.model.Complaint.ComplaintStatus;
import com.example.PGMS.model.Room;
import com.example.PGMS.model.Room.RoomStatus;
import com.example.PGMS.model.Tenant;
import com.example.PGMS.model.Tenant.TenantStatus;
import com.example.PGMS.model.Tenant.TenantType;
import com.example.PGMS.model.User;
import com.example.PGMS.model.User.Role;
import com.example.PGMS.repository.AbsenceRepository;
import com.example.PGMS.repository.BedChangeRequestRepository;
import com.example.PGMS.repository.BedRepository;
import com.example.PGMS.repository.ComplaintRepository;
import com.example.PGMS.repository.RentRepository;
import com.example.PGMS.repository.RoomRepository;
import com.example.PGMS.repository.TenantRepository;
import com.example.PGMS.repository.UserRepository;
import com.example.PGMS.security.LoggedInUserProvider;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class WardenService {

	private final TenantRepository tenantRepository;
	private final BedRepository bedRepository;
	private final BedChangeRequestRepository bedChangeRequestRepository;
	private final RentCalculationService rentCalculationService;
	private final PasswordEncoder passwordEncoder;
	private final UserRepository userRepository;
	private final AbsenceRepository absenceRepository;
	private final ComplaintRepository complaintRepository;
	private final AuditService auditService;
	private final LoggedInUserProvider loggedInUserProvider;
	private final RoomRepository roomRepository;
	private final RentRepository rentRepository;
	private final NotificationService notificationService;
	private final EmailService emailService;

	public WardenService(TenantRepository tenantRepository, BedRepository bedRepository,
			BedChangeRequestRepository bedChangeRequestRepository, RentCalculationService rentCalculationService,
			PasswordEncoder passwordEncoder, UserRepository userRepository, AbsenceRepository absenceRepository,
			ComplaintRepository complaintRepository, AuditService auditService,
			LoggedInUserProvider loggedInUserProvider, RoomRepository roomRepository, RentRepository rentRepository,
			NotificationService notificationService, EmailService emailService) {
		this.tenantRepository = tenantRepository;
		this.bedRepository = bedRepository;
		this.bedChangeRequestRepository = bedChangeRequestRepository;
		this.rentCalculationService = rentCalculationService;
		this.passwordEncoder = passwordEncoder;
		this.userRepository = userRepository;
		this.absenceRepository = absenceRepository;
		this.complaintRepository = complaintRepository;
		this.auditService = auditService;
		this.loggedInUserProvider = loggedInUserProvider;
		this.roomRepository = roomRepository;
		this.rentRepository = rentRepository;
		this.notificationService = notificationService;
		this.emailService = emailService;
	}

	// Helper
	private void ensureWarden() {

		Long userId = loggedInUserProvider.getUserId();

		User user = userRepository.findById(userId).orElseThrow(() -> new InvalidOperationException("User not found"));

		if (user.getRole() != Role.WARDEN) {
			throw new InvalidOperationException("Access denied");
		}
	}

	public WardenHomeDTO getWardenHome() {

		ensureWarden();

		WardenHomeDTO dto = new WardenHomeDTO();

		// TENANTS
		WardenHomeDTO.TenantSummary t = new WardenHomeDTO.TenantSummary();
		t.setTotal(tenantRepository.count());
		t.setActive(tenantRepository.countByStatus(TenantStatus.ACTIVE));
		t.setNotice(tenantRepository.countByStatus(TenantStatus.NOTICE_PERIOD));

		// ROOMS
		WardenHomeDTO.RoomSummary r = new WardenHomeDTO.RoomSummary();
		r.setTotalRooms(roomRepository.countByStatus(RoomStatus.ACTIVE));
		r.setOccupiedBeds(bedRepository.countByStatus(BedStatus.OCCUPIED));
		r.setAvailableBeds(bedRepository.countByStatus(BedStatus.AVAILABLE));

		// REQUESTS
		WardenHomeDTO.RequestSummary req = new WardenHomeDTO.RequestSummary();
		req.setAbsences(absenceRepository.countByStatus(AbsenceStatus.REQUESTED));
		req.setComplaints(complaintRepository.countByStatus(ComplaintStatus.OPEN));
		req.setBedChanges(bedChangeRequestRepository.countByStatus(Status.REQUESTED));
		req.setTotal(req.getAbsences() + req.getComplaints() + req.getBedChanges());

		dto.setTenants(t);
		dto.setRooms(r);
		dto.setRequests(req);

		return dto;
	}

	public Tenant createTenantWithUser(String username, String password, String email, String tenantName, String phone,
			Double advanceAmount, TenantType tenantType) {

		ensureWarden();

		if (userRepository.existsByEmail(email)) {
			throw new InvalidOperationException("Email already exists");
		}

		if (tenantRepository.existsByPhone(phone)) {
			throw new InvalidOperationException("Phone number already exists");
		}

		if (userRepository.existsByUsername(username)) {
			throw new InvalidOperationException("Username already exists");
		}
		// create user
		User user = new User();
		user.setUsername(username);
		user.setPassword(passwordEncoder.encode(password));
		user.setEmail(email);
		user.setRole(Role.TENANT);
		user.setFirstLogin(true);

		user = userRepository.save(user);

		emailService.sendAccountCreated(email, tenantName, username, password // pass PLAIN password here, before
																				// encoding
		);

		// create tenant
		Tenant tenant = new Tenant();
		tenant.setName(tenantName);
		tenant.setPhone(phone);
		tenant.setJoinDate(LocalDate.now());
		tenant.setStatus(TenantStatus.PENDING_ASSIGNMENT);
		tenant.setUser(user);
		tenant.setTenantType(tenantType);

		double advance = (advanceAmount != null) ? advanceAmount : 0;

		if (tenantType == Tenant.TenantType.DAILY) {
			tenant.setAdvanceAmount(0);
			tenant.setRefundableAdvance(0);
		} else {
			if (advance <= 0) {
				throw new InvalidOperationException("Advance required for monthly tenant");
			}

			tenant.setAdvanceAmount(advance);
			tenant.setRefundableAdvance(0);
		}

		return tenantRepository.save(tenant);
	}

	public List<RoomResponseDTO> getAllRooms() {

		return roomRepository.findAll().stream().map(room -> {
			RoomResponseDTO dto = new RoomResponseDTO();
			dto.setRoomId(room.getId());
			dto.setRoomNumber(room.getRoomNumber());
			dto.setSharingCapacity(room.getSharingCapacity());
			dto.setRentPerBed(room.getRentPerBed());
			dto.setStatus(room.getStatus().name());
			return dto;
		}).toList();
	}

	public List<AvailableBedResponseDTO> getAvailableBedsByRoom(Long roomId) {

		ensureWarden();

		Room room = roomRepository.findById(roomId).orElseThrow(() -> new ResourceNotFoundException("Room not found"));

		if (room.getStatus() != RoomStatus.ACTIVE) {
			throw new InvalidOperationException("Room is not active");
		}

		return bedRepository.findByRoomIdAndStatus(roomId, BedStatus.AVAILABLE).stream().map(bed -> {
			AvailableBedResponseDTO dto = new AvailableBedResponseDTO();
			dto.setBedId(bed.getId());
			dto.setBedNumber(bed.getBedNumber());
			dto.setRoomId(room.getId());
			dto.setRoomNumber(room.getRoomNumber());
			dto.setRentPerBed(room.getRentPerBed());
			return dto;
		}).toList();
	}

	public List<AvailableBedResponseDTO> getAvailableBedsBySharing(Integer sharing) {

		ensureWarden();

		return bedRepository.findAvailableBedsBySharing(sharing) // custom query
				.stream().map(bed -> {
					AvailableBedResponseDTO dto = new AvailableBedResponseDTO();
					dto.setBedId(bed.getId());
					dto.setBedNumber(bed.getBedNumber());
					dto.setRoomId(bed.getRoom().getId());
					dto.setRoomNumber(bed.getRoom().getRoomNumber());
					dto.setRentPerBed(bed.getRoom().getRentPerBed());
					return dto;
				}).toList();
	}

	public List<BedResponseDTO> getBedsByRoom(Long roomId) {
		List<Bed> beds = bedRepository.findByRoomId(roomId);

		return beds.stream().map(b -> {
			BedResponseDTO dto = new BedResponseDTO();
			dto.setBedId(b.getId());
			dto.setBedNumber(b.getBedNumber());
			dto.setStatus(b.getStatus().name());
			dto.setRentPerBed(b.getRoom().getRentPerBed());
			return dto;
		}).toList();
	}

	// Assigns a bed to a tenant (NEW JOIN)
	public void assignBedToTenant(Long tenantId, Long bedId) {

		ensureWarden();

		Tenant tenant = tenantRepository.findById(tenantId)
				.orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

		if (tenant.getBed() != null) {
			throw new InvalidOperationException("Tenant already has a bed assigned");
		}
		if (tenant.getStatus() != TenantStatus.PENDING_ASSIGNMENT) {
			throw new InvalidOperationException("Tenant is not in assignable state");
		}

		Bed bed = bedRepository.findById(bedId).orElseThrow(() -> new ResourceNotFoundException("Bed not found"));

		if (bed.getStatus() != BedStatus.AVAILABLE) {
			throw new InvalidOperationException("Bed is not available");
		}

		Room room = bed.getRoom();

		// ENFORCE ROOM SHARING CAPACITY
		long occupiedBeds = bedRepository.countByRoomIdAndStatusIn(room.getId(),
				List.of(BedStatus.OCCUPIED, BedStatus.RESERVED));

		if (occupiedBeds >= room.getSharingCapacity()) {
			throw new InvalidOperationException("Room capacity exceeded. Cannot assign more tenants");
		}

		// Assign bed
		bed.setStatus(BedStatus.OCCUPIED);
		tenant.setBed(bed);
		tenant.setStatus(TenantStatus.ACTIVE);

		bedRepository.save(bed);
		tenantRepository.save(tenant);

		// IMPORTANT: create join-month rent
		rentCalculationService.createJoinMonthRent(tenant);

	}

	// -------------------------------------------------
	// CHANGE BED (UPDATED capacity logic)
	// -------------------------------------------------

	public Tenant changeBed(Long tenantId, Long newBedId) {

		ensureWarden();

		Tenant tenant = tenantRepository.findById(tenantId)
				.orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

		if (tenant.getStatus() != TenantStatus.ACTIVE) {
			throw new InvalidOperationException("Bed change allowed only for active tenants");
		}

		Bed newBed = bedRepository.findById(newBedId)
				.orElseThrow(() -> new ResourceNotFoundException("New bed not found"));

		if (newBed.getStatus() != BedStatus.AVAILABLE && newBed.getStatus() != BedStatus.RESERVED) {
			throw new InvalidOperationException("New bed is not available");
		}

		Room room = newBed.getRoom();
		Bed oldBed = tenant.getBed();

		// ── Capacity check ──────────────────────────────────────────
		// Skip if moving within the SAME room — tenant's current bed
		// will be freed in this same operation, so count doesn't change.
		boolean sameRoom = oldBed != null && oldBed.getRoom().getId().equals(room.getId());

		if (!sameRoom) {
			long occupiedBeds = bedRepository.countByRoomIdAndStatusIn(room.getId(),
					List.of(BedStatus.OCCUPIED, BedStatus.RESERVED));
			
			if (newBed.getStatus() == BedStatus.RESERVED) {
			    occupiedBeds = occupiedBeds - 1;
			}

			if (occupiedBeds >= room.getSharingCapacity()) {
				throw new InvalidOperationException("Room capacity exceeded");
			}
		}
		// ────────────────────────────────────────────────────────────

		if (oldBed != null) {
			oldBed.setStatus(BedStatus.AVAILABLE);
			bedRepository.save(oldBed);
		}

		tenant.setBed(newBed);
		newBed.setStatus(BedStatus.OCCUPIED);

		bedRepository.save(newBed);
		return tenantRepository.save(tenant);
	}

	// -------------------------------------------------
	// APPROVE / REJECT BED CHANGE (UPDATED)
	// -------------------------------------------------

	public void updateBedChangeRequestStatus(Long requestId, BedChangeRequest.Status status, Long newBedId,
			String rejectionReason) {

		ensureWarden();

		BedChangeRequest request = bedChangeRequestRepository.findById(requestId)
				.orElseThrow(() -> new ResourceNotFoundException("Bed change request not found"));

		if (request.getStatus() != BedChangeRequest.Status.REQUESTED) {
			throw new InvalidOperationException("Request already processed");
		}

		BedChangeRequest.Status oldStatus = request.getStatus();

		// ---------------- REJECT ----------------
		if (status == BedChangeRequest.Status.REJECTED) {

			if (rejectionReason == null || rejectionReason.isBlank()) {
				throw new InvalidOperationException("Rejection reason required");
			}

			request.setRejectionReason(rejectionReason);

			notificationService.notifyBedChangeRejected(request.getTenant().getUser().getId(),
					request.getRejectionReason(), request.getId());
			try {
				emailService.sendBedChangeRejected(request.getTenant().getUser().getEmail(),
						request.getTenant().getName(), request.getRejectionReason());
			} catch (Exception e) {
				// continue
				e.printStackTrace();
			}
		}

		// ---------------- APPROVE ----------------
		else if (status == BedChangeRequest.Status.APPROVED) {

			if (newBedId == null) {
				throw new InvalidOperationException("Bed ID is required for approval");
			}

			Bed bed = bedRepository.findById(newBedId)
					.orElseThrow(() -> new ResourceNotFoundException("Bed not found"));

			if (bed.getRoom().getStatus() != RoomStatus.ACTIVE) {
				throw new InvalidOperationException("Cannot assign bed from inactive room");
			}

			if (bed.getStatus() != BedStatus.AVAILABLE) {
				throw new InvalidOperationException("Selected bed is not available");
			}

			Room room = bed.getRoom();

			// FIXED: count OCCUPIED + RESERVED
			long occupiedBeds = bedRepository.countByRoomIdAndStatusIn(room.getId(),
					List.of(BedStatus.OCCUPIED, BedStatus.RESERVED));

			if (occupiedBeds >= room.getSharingCapacity()) {
				throw new InvalidOperationException("Room capacity exceeded");
			}

			// reserve bed
			bed.setStatus(BedStatus.RESERVED);
			request.setRejectionReason(null);

			bedRepository.save(bed);

			YearMonth nextMonth = YearMonth.now().plusMonths(1);

			request.setApprovedBedId(newBedId);
			request.setEffectiveMonth(nextMonth);
			request.setApprovalComment(
					"Your bed change request is approved. " + "You will be moved on 1st of " + nextMonth + ".");

			notificationService.notifyBedChangeApproved(request.getTenant().getUser().getId(),
					request.getEffectiveMonth() != null ? request.getEffectiveMonth().toString() : "next month",
					request.getId());
			try {
				emailService.sendBedChangeApproved(request.getTenant().getUser().getEmail(),
						request.getTenant().getName(),
						request.getEffectiveMonth() != null ? request.getEffectiveMonth().toString() : "next month");
			} catch (Exception e) {
				e.printStackTrace();
			}
		}

		request.setStatus(status);
		bedChangeRequestRepository.save(request);

		Long wardenUserId = loggedInUserProvider.getUserId();

		auditService.log("BED_CHANGE", "BED", request.getId(), wardenUserId, "WARDEN", oldStatus.name(), status.name(),
				request.getTenant().getUser().getId());
	}

	public List<BedChangeRequestResponseDTO> getBedChangeRequestByStatus(BedChangeRequest.Status status) {

		return bedChangeRequestRepository.findByStatus(status).stream().map(r -> {
			BedChangeRequestResponseDTO dto = new BedChangeRequestResponseDTO();

			dto.setRequestId(r.getId());
			dto.setTenantName(r.getTenant().getName());

			if (r.getTenant().getBed() != null) {
				dto.setCurrentRoom(r.getTenant().getBed().getRoom().getRoomNumber());
				dto.setCurrentBed(r.getTenant().getBed().getBedNumber());
			}

			dto.setReason(r.getPurpose());
			dto.setPreferredSharing(r.getPreferredSharing());
			dto.setRejectionReason(r.getRejectionReason());
			dto.setStatus(r.getStatus().name());
			dto.setCreatedDate(r.getCreatedDate());
			dto.setEffectiveMonth(r.getEffectiveMonth());
			dto.setApprovalComment(r.getApprovalComment());

			return dto;
		}).toList();
	}

	public List<TenantResponseDTO> getTenantsByStatus(TenantStatus status) {

		return tenantRepository.findByStatus(status).stream()
				.map(t -> new TenantResponseDTO(t.getId(), t.getName(), t.getPhone(), t.getStatus().name(),
						t.getJoinDate().toString(), t.getBed() != null ? t.getBed().getBedNumber() : null,
						t.getBed() != null ? t.getBed().getRoom().getRoomNumber() : null,
						t.getBed() != null ? t.getBed().getRoom().getSharingCapacity() : null,
						t.getTenantType().name()))
				.toList();
	}

	public void finalizeTenantExit(Long tenantId) {

		ensureWarden();

		Tenant tenant = tenantRepository.findById(tenantId)
				.orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

		if (tenant.getStatus() != TenantStatus.NOTICE_PERIOD
				&& tenant.getStatus() != TenantStatus.EXIT_PENDING_SETTLEMENT) {
			throw new InvalidOperationException("Tenant not eligible for final settlement");
		}

		if (tenant.getExitDate() == null || LocalDate.now().isBefore(tenant.getExitDate())) {
			throw new InvalidOperationException("Exit date not reached yet");
		}

		TenantStatus oldStatus = tenant.getStatus();

		// move to settlement stage before generating
		tenant.setStatus(TenantStatus.EXIT_PENDING_SETTLEMENT);
		tenantRepository.save(tenant);

		// daily tenant — no utility check needed, settle directly
		if (tenant.getTenantType() == Tenant.TenantType.DAILY) {

			rentCalculationService.generateFinalSettlement(tenantId);

		} else {

			// monthly tenant — utility check is skipped, settlement with utility = 0
			// if utility bill exists for exit month it will be used, otherwise 0
			// recalculation happens automatically when warden adds utility bill later
			rentCalculationService.generateFinalSettlement(tenantId);
		}

		notificationService.notifyExitFinalized(tenant.getUser().getId(), tenant.getId());

		emailService.sendExitFinalized(tenant.getUser().getEmail(), tenant.getName());

		Tenant updatedTenant = tenantRepository.findById(tenantId)
				.orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

		Long wardenUserId = loggedInUserProvider.getUserId();

		auditService.log("FINAL_SETTLEMENT", "TENANT", tenantId, wardenUserId, "WARDEN", oldStatus.name(),
				updatedTenant.getStatus().name(), updatedTenant.getUser().getId());
	}

	public void executeBedChangeRequest(Long requestId) {

		ensureWarden();

		BedChangeRequest request = bedChangeRequestRepository.findById(requestId)
				.orElseThrow(() -> new ResourceNotFoundException("Bed change request not found"));

		if (request.getStatus() != BedChangeRequest.Status.APPROVED) {
			throw new InvalidOperationException(
					"Only APPROVED requests can be executed. Current status: " + request.getStatus());
		}

		if (request.getApprovedBedId() == null) {
			throw new InvalidOperationException("No approved bed assigned to this request");
		}

		YearMonth currentMonth = YearMonth.now();

		boolean rentGenerated = rentRepository.existsByTenantIdAndBillingMonth(request.getTenant().getId(),
				currentMonth.toString());

		if (rentGenerated) {
			throw new InvalidOperationException(
					"Rent already generated for " + currentMonth + ". Bed change will take effect from next month");
		}

		Bed newBed = bedRepository.findById(request.getApprovedBedId())
				.orElseThrow(() -> new ResourceNotFoundException("Approved bed not found"));

		changeBed(request.getTenant().getId(), request.getApprovedBedId());

		request.setStatus(BedChangeRequest.Status.COMPLETED);
		bedChangeRequestRepository.save(request);

		notificationService.notifyBedChangeExecuted(request.getTenant().getUser().getId(), newBed.getBedNumber(),
				newBed.getRoom().getRoomNumber(), requestId);

		emailService.sendBedChangeExecuted(request.getTenant().getUser().getEmail(), request.getTenant().getName(),
				newBed.getBedNumber(), newBed.getRoom().getRoomNumber());
	}

}
