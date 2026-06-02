package com.example.PGMS.controller;

import java.time.YearMonth;
import java.util.List;

import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.PGMS.dto.CreateRoomDTO;
import com.example.PGMS.dto.CreateWardenRequestDTO;
import com.example.PGMS.dto.FinanceDashboardDTO;
import com.example.PGMS.dto.OwnerHomeDTO;
import com.example.PGMS.dto.OwnerRentResponseDTO;
import com.example.PGMS.dto.RoomDashboardDTO;
import com.example.PGMS.dto.RoomResponseDTO;
import com.example.PGMS.dto.TenantDashboardDTO;
import com.example.PGMS.dto.WardenDashboardDTO;
import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.model.AuditLog;
import com.example.PGMS.model.Bed.BedStatus;
import com.example.PGMS.model.Rent;
import com.example.PGMS.model.Room.RoomStatus;
import com.example.PGMS.model.Tenant;
import com.example.PGMS.model.enums.FinalSettlementAction;
import com.example.PGMS.model.enums.PaymentReviewAction;
import com.example.PGMS.repository.AuditLogRepository;
import com.example.PGMS.service.OwnerService;
import com.example.PGMS.service.RentCalculationService;

import jakarta.validation.Valid;

@RestController
@Validated
@RequestMapping("/api/owner")
public class OwnerController {

	private final RentCalculationService rentCalculationService;
	private final OwnerService ownerService;
	private final AuditLogRepository auditLogRepository;

	public OwnerController(RentCalculationService rentCalculationService, OwnerService ownerService, AuditLogRepository auditLogRepository) {
		this.rentCalculationService = rentCalculationService;
		this.ownerService = ownerService;
		this.auditLogRepository = auditLogRepository;
	}

	@GetMapping("/home")
	public OwnerHomeDTO getHome() {
	    return ownerService.getOwnerHome();
	}

	@PostMapping("/wardens")
	public void createWarden(@Valid @RequestBody CreateWardenRequestDTO request) {

		ownerService.createWardenWithProfile(request.getUsername(), request.getPassword(), request.getEmail(),request.getName(),
				request.getPhone(), request.getStatus());
	}
	
	@PostMapping("/rooms")
	public RoomResponseDTO createRoom(@Valid @RequestBody CreateRoomDTO dto) {

		return ownerService.createRoom(dto);
	}

	@PostMapping("/generate-rent")
	public String generateRentManually(@RequestParam String month) {

		YearMonth requestedMonth;
		try {
			requestedMonth = YearMonth.parse(month);
		} catch (Exception e) {
			throw new InvalidOperationException("Invalid month format. Use yyyy-MM");
		}

		YearMonth currentMonth = YearMonth.now();

		// Reject past or future months
		if (!requestedMonth.equals(currentMonth)) {
			throw new InvalidOperationException("Rent can be generated only for the current month: " + currentMonth);
		}

		YearMonth previousMonth = currentMonth.minusMonths(1);

		int count = rentCalculationService.generateMonthlyRent(
		        currentMonth.toString(),
		        previousMonth.toString()
		);

		if (count == 0) {
		    // Check if rents actually exist — if yes, already generated
		    // If no, utility/pricing is missing
		    boolean alreadyExists = rentCalculationService.hasRentsForMonth(currentMonth.toString());
		    if (alreadyExists) {
		        return "Rents already generated for " + currentMonth;
		    } else {
		        return "No rents generated — utility bills may be missing for previous month (" 
		               + currentMonth + "). Please add utility bills and try again.";
		    }
		}

		return count + " rents generated successfully for " + currentMonth;
	}

	@GetMapping("/tenants")
	public TenantDashboardDTO getTenants() {
		return ownerService.getTenantDashboard();
	}

	// WARDENS
	@GetMapping("/wardens")
	public WardenDashboardDTO getWardens() {
		return ownerService.getWardenDashboard();
	}

	// ROOMS & BEDS
	@GetMapping("/rooms")
	public List<RoomDashboardDTO> getRooms() {
		return ownerService.getRoomDashboard();
	}

	// FINANCE
	@GetMapping("/finance")
	public FinanceDashboardDTO getFinance(@RequestParam String month) {

		return ownerService.getFinanceDashboard(month);
	}

	@PutMapping("/rooms/{roomId}/status")
	public void updateRoomStatus(@PathVariable Long roomId, @RequestParam RoomStatus status) {

		ownerService.updateRoomStatus(roomId, status);
	}

	@PutMapping("/beds/{bedId}/status")
	public void updateBedStatus(@PathVariable Long bedId, @RequestParam BedStatus status) {

		ownerService.updateBedStatus(bedId, status);
	}
	
	/* -------------------- Rents Logic -------------------- */
	@GetMapping("/rents")
	public List<OwnerRentResponseDTO> getRents( 
	        @RequestParam(required = false) String month,
	        @RequestParam(required = false) Rent.RentStatus status,
	        @RequestParam(required = false) Rent.RentType type,
	        @RequestParam(required = false) Tenant.TenantType tenantType) {

	    return ownerService.getRents(month, status, type, tenantType);
	}

	@PutMapping("/rents/{rentId}/review")
	public void reviewPayment(@PathVariable Long rentId, @RequestParam PaymentReviewAction action) {

		ownerService.reviewRentPayment(rentId, action);
	}
	
	@PutMapping("/rents/{rentId}/final-settlement-review")
	public void reviewFinalSettlement(@PathVariable Long rentId, @RequestParam FinalSettlementAction action) {

		ownerService.reviewFinalSettlement(rentId, action);
	}

	@PutMapping("/rents/{rentId}/refund-proof")
	public void completeRefund(@PathVariable Long rentId, @RequestParam MultipartFile file) {

		ownerService.completeRefundWithProof(rentId, file);
	}
	
	@GetMapping("/audit-logs")
	public List<AuditLog> getAuditLogs() {
	    return auditLogRepository.findAll();
	}


}
