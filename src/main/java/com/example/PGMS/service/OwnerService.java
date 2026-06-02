package com.example.PGMS.service;

import java.io.File;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.PGMS.dto.CreateRoomDTO;
import com.example.PGMS.dto.FinanceDashboardDTO;
import com.example.PGMS.dto.OwnerHomeDTO;
import com.example.PGMS.dto.OwnerRentResponseDTO;
import com.example.PGMS.dto.RoomDashboardDTO;
import com.example.PGMS.dto.RoomResponseDTO;
import com.example.PGMS.dto.TenantDashboardDTO;
import com.example.PGMS.dto.WardenDashboardDTO;
import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.exception.ResourceNotFoundException;
import com.example.PGMS.model.Bed;
import com.example.PGMS.model.Bed.BedStatus;
import com.example.PGMS.model.Rent;
import com.example.PGMS.model.Rent.RentType;
import com.example.PGMS.model.Room;
import com.example.PGMS.model.Room.RoomStatus;
import com.example.PGMS.model.Tenant;
import com.example.PGMS.model.Tenant.TenantStatus;
import com.example.PGMS.model.User;
import com.example.PGMS.model.User.Role;
import com.example.PGMS.model.WardenProfile;
import com.example.PGMS.model.WardenProfile.Status;
import com.example.PGMS.model.enums.FinalSettlementAction;
import com.example.PGMS.model.enums.PaymentReviewAction;
import com.example.PGMS.repository.BedRepository;
import com.example.PGMS.repository.RentRepository;
import com.example.PGMS.repository.RoomRepository;
import com.example.PGMS.repository.TenantRepository;
import com.example.PGMS.repository.UserRepository;
import com.example.PGMS.repository.WardenProfileRepository;
import com.example.PGMS.security.LoggedInUserProvider;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class OwnerService {

	private final TenantRepository tenantRepository;
	private final UserRepository userRepository;
	private final RoomRepository roomRepository;
	private final BedRepository bedRepository;
	private final RentRepository rentRepository;
	private final WardenProfileRepository wardenProfileRepository;
	private final PasswordEncoder passwordEncoder;
	private final AuditService auditService;
	private final LoggedInUserProvider loggedInUserProvider;
	private final NotificationService notificationService;
	private final EmailService emailService;

	public OwnerService(TenantRepository tenantRepository, UserRepository userRepository, RoomRepository roomRepository,
			BedRepository bedRepository, RentRepository rentRepository, WardenProfileRepository wardenProfileRepository,
			PasswordEncoder passwordEncoder, AuditService auditService, LoggedInUserProvider loggedInUserProvider, 
			NotificationService notificationService, EmailService emailService) {

		this.tenantRepository = tenantRepository;
		this.userRepository = userRepository;
		this.roomRepository = roomRepository;
		this.bedRepository = bedRepository;
		this.rentRepository = rentRepository;
		this.wardenProfileRepository = wardenProfileRepository;
		this.passwordEncoder = passwordEncoder;
		this.auditService = auditService;
		this.loggedInUserProvider = loggedInUserProvider;
		this.notificationService = notificationService;
		this.emailService = emailService;
	}

	private double round(double value) {
		return Math.round(value * 100.0) / 100.0;
	}

	public OwnerHomeDTO getOwnerHome() {

		OwnerHomeDTO dto = new OwnerHomeDTO();

		dto.setTenants(tenantRepository.count());
		dto.setWardens(wardenProfileRepository.count());
		dto.setRooms(roomRepository.count());

		double pending = rentRepository.findAll().stream()
			    .filter(r -> r.getStatus() == Rent.RentStatus.PENDING
			              || r.getStatus() == Rent.RentStatus.PAYMENT_SUBMITTED)
			    .mapToDouble(Rent::getTotalAmount).sum();

		dto.setPendingAmount(round(pending));

		return dto;
	}

	// Helper
	private void ensureOwner() {
		Long userId = loggedInUserProvider.getUserId();
		User user = userRepository.findById(userId).orElseThrow(() -> new InvalidOperationException("User not found"));

		if (user.getRole() != Role.OWNER) {
			throw new InvalidOperationException("Access denied");
		}
	}

	// ---------------- TENANT DASHBOARD ----------------
	public TenantDashboardDTO getTenantDashboard() {

		List<Tenant> tenants = tenantRepository.findAll();

		TenantDashboardDTO dto = new TenantDashboardDTO();

		dto.setTotal(tenants.size());
		dto.setActive(tenants.stream().filter(t -> t.getStatus() == TenantStatus.ACTIVE).count());
		dto.setNotice(tenants.stream().filter(t -> t.getStatus() == TenantStatus.NOTICE_PERIOD).count());
		dto.setExited(tenants.stream().filter(t -> t.getStatus() == TenantStatus.EXITED).count());

		List<TenantDashboardDTO.TenantRow> rows = tenants.stream().map(t -> {

			TenantDashboardDTO.TenantRow row = new TenantDashboardDTO.TenantRow();

			row.setName(t.getName());
			row.setStatus(t.getStatus().name());

			if (t.getBed() != null) {
				row.setRoom(t.getBed().getRoom().getRoomNumber());
				row.setBed(t.getBed().getBedNumber());
			}

			rentRepository.findByTenantIdOrderByBillingMonthDesc(t.getId())
			  .stream()
			  .filter(r -> r.getStatus() != Rent.RentStatus.CANCELLED)
			  .findFirst()
			  .ifPresent(r -> {
			    row.setRent(r.getTotalAmount());
			    row.setRentStatus(r.getStatus().name());
			  });

			return row;
		}).toList();

		dto.setData(rows);
		return dto;
	}

	// ---------------- WARDEN DASHBOARD ----------------
	public WardenDashboardDTO getWardenDashboard() {

		List<WardenProfile> wardens = wardenProfileRepository.findAll();

		long total = wardens.size();
		long active = wardens.stream().filter(w -> w.getStatus() == WardenProfile.Status.ACTIVE).count();

		WardenDashboardDTO dto = new WardenDashboardDTO();
		dto.setTotalWardens(total);
		dto.setActiveWardens(active);
		dto.setInactiveWardens(total - active);

		dto.setWardens(wardens.stream().map(w -> {
			WardenDashboardDTO.WardenRow row = new WardenDashboardDTO.WardenRow();
			row.setName(w.getName());
			row.setPhone(w.getPhone());
			row.setStatus(w.getStatus().name());
			row.setJoinDate(w.getJoinDate());
			return row;
		}).toList());

		return dto;
	}

	// ---------------- ROOM DASHBOARD ----------------
	public List<RoomDashboardDTO> getRoomDashboard() {

		List<Room> rooms = roomRepository.findAll();

		List<Long> roomIds = rooms.stream().map(Room::getId).toList();

		List<Bed> allBeds = bedRepository.findByRoomIdIn(roomIds);

		Map<Long, List<Bed>> bedsByRoom = allBeds.stream().collect(Collectors.groupingBy(b -> b.getRoom().getId()));

		return rooms.stream().map(room -> {

			RoomDashboardDTO dto = new RoomDashboardDTO();

			dto.setRoomId(room.getId());
			dto.setRoomNumber(room.getRoomNumber());
			dto.setSharing(room.getSharingCapacity());
			dto.setStatus(room.getStatus().name());

			List<Bed> beds = bedsByRoom.getOrDefault(room.getId(), List.of());

			int totalBeds = beds.size();
			long occupiedBeds = beds.stream().filter(b -> b.getStatus() == BedStatus.OCCUPIED).count();

			dto.setTotalBeds(totalBeds);
			dto.setOccupiedBeds((int) occupiedBeds);
			dto.setAvailableBeds(totalBeds - (int) occupiedBeds);

			dto.setBeds(beds.stream().map(bed -> {
				RoomDashboardDTO.BedInfo bi = new RoomDashboardDTO.BedInfo();
				bi.setBedId(bed.getId());
				bi.setBedNumber(bed.getBedNumber());
				bi.setStatus(bed.getStatus().name());
				return bi;
			}).toList());

			return dto;

		}).toList();
	}

	// ---------------- FINANCE DASHBOARD ----------------
	public FinanceDashboardDTO getFinanceDashboard(String month) {

		List<Rent> rents = rentRepository.findByBillingMonth(month);

		FinanceDashboardDTO dto = new FinanceDashboardDTO();

		dto.setTotalRent(round(rents.stream().mapToDouble(Rent::getTotalAmount).sum()));
		dto.setPaidAmount(round(rents.stream().filter(r -> r.getStatus() == Rent.RentStatus.PAID)
				.mapToDouble(Rent::getTotalAmount).sum()));
		dto.setPendingAmount(round(rents.stream().filter(r -> r.getStatus() != Rent.RentStatus.PAID)
				.mapToDouble(Rent::getTotalAmount).sum()));
		dto.setTenantsPaid(rents.stream().filter(r -> r.getStatus() == Rent.RentStatus.PAID).count());
		dto.setTenantsPending(rents.stream().filter(r -> r.getStatus() != Rent.RentStatus.PAID).count());
		dto.setFoodTotal(round(rents.stream().mapToDouble(Rent::getFoodCharges).sum()));
		dto.setUtilityTotal(round(rents.stream().mapToDouble(Rent::getUtilityCharges).sum()));
		return dto;
	}

	public RoomResponseDTO createRoom(CreateRoomDTO dto) {

		ensureOwner();

		Room room = new Room();
		room.setRoomNumber(dto.getRoomNumber());
		room.setSharingCapacity(dto.getSharingCapacity());
		room.setRentPerBed(dto.getRentPerBed());
		room.setStatus(RoomStatus.ACTIVE);

		Room saved = roomRepository.save(room);

		// create beds
		for (int i = 0; i < saved.getSharingCapacity(); i++) {
			Bed bed = new Bed();
			bed.setRoom(saved);
			bed.setBedNumber(saved.getRoomNumber() + "-" + (char) ('A' + i));
			bed.setStatus(BedStatus.AVAILABLE);
			bedRepository.save(bed);
		}

		RoomResponseDTO response = new RoomResponseDTO();
		response.setRoomId(saved.getId());
		response.setRoomNumber(saved.getRoomNumber());
		response.setSharingCapacity(saved.getSharingCapacity());
		response.setRentPerBed(saved.getRentPerBed());
		response.setStatus(saved.getStatus().name());

		return response;
	}

	// ROOM STATUS UPDATE
	public void updateRoomStatus(Long roomId, RoomStatus status) {

		ensureOwner();

		Room room = roomRepository.findById(roomId).orElseThrow(() -> new ResourceNotFoundException("Room not found"));

		long occupiedBeds = bedRepository.countByRoomIdAndStatus(roomId, Bed.BedStatus.OCCUPIED);

		if (occupiedBeds > 0 && status != RoomStatus.ACTIVE) {
			throw new InvalidOperationException("Cannot change room status while tenants are present");
		}

		room.setStatus(status);
		roomRepository.save(room);

		// Sync bed statuses
		List<Bed> beds = bedRepository.findByRoomId(roomId);

		for (Bed bed : beds) {

			// Skip occupied/reserved beds (safety)
			if (bed.getStatus() == Bed.BedStatus.OCCUPIED || bed.getStatus() == Bed.BedStatus.RESERVED) {
				continue;
			}

			switch (status) {
			case MAINTENANCE:
				bed.setStatus(Bed.BedStatus.MAINTENANCE);
				break;

			case INACTIVE:
				bed.setStatus(Bed.BedStatus.BLOCKED);
				break;

			case ACTIVE:
				// Only reset beds that were changed due to room state
				if (bed.getStatus() == Bed.BedStatus.MAINTENANCE || bed.getStatus() == Bed.BedStatus.BLOCKED) {
					bed.setStatus(Bed.BedStatus.AVAILABLE);
				}
				break;
			}
		}

		bedRepository.saveAll(beds);
	}

	// BED STATUS UPDATE
	public void updateBedStatus(Long bedId, BedStatus status) {

		ensureOwner();

		Bed bed = bedRepository.findById(bedId).orElseThrow(() -> new ResourceNotFoundException("Bed not found"));

		Room room = bed.getRoom();

		// 1. Prevent changing bed if room is NOT ACTIVE
		if (room.getStatus() != Room.RoomStatus.ACTIVE) {
			throw new InvalidOperationException("Cannot modify beds when room is not ACTIVE");
		}

		// 2. Prevent changing OCCUPIED bed
		if (bed.getStatus() == BedStatus.OCCUPIED) {
			throw new InvalidOperationException("Cannot modify occupied bed");
		}

		// Update bed
		bed.setStatus(status);
		bedRepository.save(bed);

		// ================= ROOM STATUS AUTO UPDATE =================

		long occupiedBeds = bedRepository.countByRoomIdAndStatus(room.getId(), BedStatus.OCCUPIED);

		long availableBeds = bedRepository.countByRoomIdAndStatus(room.getId(), BedStatus.AVAILABLE);

		// CASE 1: No occupied → room ACTIVE
		if (occupiedBeds == 0) {
			room.setStatus(Room.RoomStatus.ACTIVE);
		}

		// CASE 2: No available → room MAINTENANCE
		if (availableBeds == 0) {
			room.setStatus(Room.RoomStatus.MAINTENANCE);
		}

		roomRepository.save(room);
	}

	public void createWardenWithProfile(String username, String password, String email, String name, String phone,
			Status status) {

		ensureOwner();
		if (userRepository.existsByUsername(username)) {
			throw new InvalidOperationException("Username already exists");
		}

		if (userRepository.existsByEmail(email)) {
			throw new InvalidOperationException("Email already exists");
		}

		// 1️ Create User
		User user = new User();
		user.setUsername(username);
		user.setPassword(passwordEncoder.encode(password));
		user.setEmail(email);
		user.setRole(Role.WARDEN);
		user.setFirstLogin(true);

		user = userRepository.save(user);

		// 2️ Create Warden profile
		WardenProfile profile = new WardenProfile();
		profile.setName(name);
		profile.setPhone(phone);
		profile.setUser(user);
		profile.setStatus(status);
		profile.setJoinDate(LocalDate.now());

		wardenProfileRepository.save(profile);
		
		emailService.sendAccountCreated(
			    email, name, username, password  // plain password before encoding
			);
	}

	public void reviewRentPayment(Long rentId, PaymentReviewAction action) {

		ensureOwner();

		Rent rent = rentRepository.findById(rentId).orElseThrow(() -> new ResourceNotFoundException("Rent not found"));

		// Prevent misuse for final settlement rents
		if (rent.getRentType() == RentType.FINAL_SETTLEMENT) {
			throw new InvalidOperationException("Use final-settlement-review API for final settlements");
		}

		if (rent.getStatus() != Rent.RentStatus.PAYMENT_SUBMITTED) {
			throw new InvalidOperationException("Payment not ready for review");
		}

		Rent.RentStatus oldStatus = rent.getStatus();

		if (action == PaymentReviewAction.CONFIRM) {
			rent.setStatus(Rent.RentStatus.PAID);
			rent.setPaidAt(LocalDate.now());
			notificationService.notifyPaymentApproved(
			        rent.getTenant().getUser().getId(),
			        rent.getBillingMonth(),
			        rent.getId()
			    );
			
			emailService.sendPaymentApproved(
			        rent.getTenant().getUser().getEmail(),
			        rent.getTenant().getName(),
			        rent.getBillingMonth(),
			        rent.getTotalAmount()
			    );
		}

		if (action == PaymentReviewAction.REJECT) {
			rent.setStatus(Rent.RentStatus.PENDING);
			rent.setPaymentProofPath(null);
			rent.setPaymentSubmittedAt(null);
			notificationService.notifyPaymentRejected(
			        rent.getTenant().getUser().getId(),
			        rent.getBillingMonth(),
			        rent.getId()
			    );
			
			emailService.sendPaymentRejected(
			        rent.getTenant().getUser().getEmail(),
			        rent.getTenant().getName(),
			        rent.getBillingMonth()
			    );
		}

		rentRepository.save(rent);

		Long ownerUserId = loggedInUserProvider.getUserId();
		auditService.log("RENT_REVIEW", "RENT", rent.getId(), ownerUserId, "OWNER", oldStatus.name(),
				rent.getStatus().name(), rent.getTenant().getUser().getId());

	}

	public List<OwnerRentResponseDTO> getRents(String month, Rent.RentStatus status, Rent.RentType type,
			Tenant.TenantType tenantType) {

		ensureOwner();

		// Step 1 — fetch all rents (PG scale safe)
		List<Rent> rents = rentRepository.findAll();

		// Step 2 — apply filters safely

		if (month != null && !month.isBlank()) {
			rents = rents.stream().filter(r -> month.equals(r.getBillingMonth())).toList();
		}

		if (status != null) {
			rents = rents.stream().filter(r -> r.getStatus() == status).toList();
		}

		if (type != null) {
			rents = rents.stream().filter(r -> r.getRentType() == type).toList();
		}

		if (tenantType != null) {
			rents = rents.stream().filter(r -> r.getTenant().getTenantType() == tenantType).toList();
		}

		// Step 3 — map to DTO
		return rents.stream().map(r -> {
			OwnerRentResponseDTO dto = new OwnerRentResponseDTO();
			dto.setRentId(r.getId());
			dto.setTenantName(r.getTenant().getName());
			dto.setRoomNumber(r.getTenant().getBed() != null ? r.getTenant().getBed().getRoom().getRoomNumber() : null);
			dto.setBedNumber(r.getTenant().getBed() != null ? r.getTenant().getBed().getBedNumber() : null);
			dto.setBillingMonth(r.getBillingMonth());
			dto.setTotalAmount(r.getTotalAmount());
			dto.setStatus(r.getStatus().name());
			dto.setPaymentProofPath(r.getPaymentProofPath() != null ? "/" + r.getPaymentProofPath() : null);
			return dto;
		}).toList();
	}

	public void reviewFinalSettlement(Long rentId, FinalSettlementAction action) {

		ensureOwner();

		Rent rent = rentRepository.findById(rentId).orElseThrow(() -> new ResourceNotFoundException("Rent not found"));

		if (rent.getRentType() != RentType.FINAL_SETTLEMENT) {
			throw new InvalidOperationException("Not a final settlement rent");
		}

		if (rent.getStatus() == Rent.RentStatus.REFUND_PENDING) {
			throw new InvalidOperationException("Refund case. Use refund proof API to complete refund.");
		}

		Tenant tenant = rent.getTenant();

		if (tenant.getStatus() != TenantStatus.EXIT_WITH_DUES) {
			throw new InvalidOperationException("Tenant not in exit processing state");
		}

		Rent.RentStatus oldRentStatus = rent.getStatus();

		switch (action) {

		case APPROVE -> {

			if (rent.getStatus() != Rent.RentStatus.PAYMENT_SUBMITTED && rent.getStatus() != Rent.RentStatus.PAID) {
				throw new InvalidOperationException("Payment not ready for approval");
			}

			rent.setStatus(Rent.RentStatus.PAID);
			
			tenant.setStatus(TenantStatus.EXITED);
			
			notificationService.notifyFinalSettlementApproved(rent.getTenant().getUser().getId(),
					rent.getBillingMonth(), rent.getId());
			
			emailService.sendFinalSettlementApproved(rent.getTenant().getUser().getEmail(), rent.getTenant().getName(),
					rent.getBillingMonth());
		}

		case REJECT -> {

			if (rent.getStatus() != Rent.RentStatus.PAYMENT_SUBMITTED) {
				throw new InvalidOperationException("Only submitted payments can be rejected");
			}

			rent.setStatus(Rent.RentStatus.PENDING);
			rent.setPaymentProofPath(null);
			rent.setPaymentSubmittedAt(null);
			
			notificationService.notifyFinalSettlementRejected(rent.getTenant().getUser().getId(),
					rent.getBillingMonth(), rent.getId());
			
			emailService.sendFinalSettlementRejected(rent.getTenant().getUser().getEmail(), rent.getTenant().getName(),
					rent.getBillingMonth());
		}

		default -> throw new InvalidOperationException("Invalid action");
		}

		rentRepository.save(rent);
		tenantRepository.save(tenant);

		auditService.log("FINAL_SETTLEMENT_REVIEW_" + action.name(), "RENT", rent.getId(),
				loggedInUserProvider.getUserId(), "OWNER", oldRentStatus.name(), rent.getStatus().name(),
				tenant.getUser().getId());
	}

	public void completeRefundWithProof(Long rentId, MultipartFile file) {

		ensureOwner();

		if (file == null || file.isEmpty()) {
			throw new InvalidOperationException("Refund proof file required");
		}

		Rent rent = rentRepository.findById(rentId).orElseThrow(() -> new ResourceNotFoundException("Rent not found"));

		if (rent.getStatus() != Rent.RentStatus.REFUND_PENDING) {
			throw new InvalidOperationException("Refund not pending");
		}

		Tenant tenant = rent.getTenant();

		if (tenant.getStatus() != TenantStatus.EXIT_WITH_DUES) {
			throw new InvalidOperationException("Tenant not in exit processing state");
		}

		// Save file
		String uploadDir = System.getProperty("user.dir") + "/uploads/refunds/";

		File dir = new File(uploadDir);
		if (!dir.exists()) {
			dir.mkdirs();
		}

		String original = file.getOriginalFilename();
		String ext = original.substring(original.lastIndexOf('.'));
		String fileName = "refund_" + rentId + "_" + System.currentTimeMillis() + ext;

		File destination = new File(uploadDir + fileName);

		try {
			file.transferTo(destination);
		} catch (Exception e) {
			throw new InvalidOperationException("Failed to store file");
		}

		rent.setRefundProofPath("refunds/" + fileName);
		rent.setRefundProcessedAt(LocalDate.now());
		rent.setStatus(Rent.RentStatus.REFUND_COMPLETED);

		tenant.setStatus(TenantStatus.EXITED);

		rentRepository.save(rent);
		tenantRepository.save(tenant);
		
		notificationService.notifyRefundProcessed(
			    rent.getTenant().getUser().getId(),
			    rent.getBillingMonth(),
			    rent.getId()
			);
		
		emailService.sendRefundProcessed(
			    rent.getTenant().getUser().getEmail(),
			    rent.getTenant().getName(),
			    rent.getBillingMonth()
			);

		auditService.log("REFUND_COMPLETED_WITH_PROOF", "RENT", rent.getId(), loggedInUserProvider.getUserId(), "OWNER",
				"REFUND_PENDING", "REFUND_COMPLETED", tenant.getUser().getId());
	}

}
