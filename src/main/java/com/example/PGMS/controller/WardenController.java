package com.example.PGMS.controller;

import java.util.List;
import java.util.Map;

import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.PGMS.dto.AbsenceResponseDTO;
import com.example.PGMS.dto.AvailableBedResponseDTO;
import com.example.PGMS.dto.BedChangeRequestResponseDTO;
import com.example.PGMS.dto.BedChangeStatusUpdateDTO;
import com.example.PGMS.dto.BedResponseDTO;
import com.example.PGMS.dto.ComplaintResponseDTO;
import com.example.PGMS.dto.ComplaintStatusUpdateDTO;
import com.example.PGMS.dto.CreateTenantAccountRequestDTO;
import com.example.PGMS.dto.RoomResponseDTO;
import com.example.PGMS.dto.TenantResponseDTO;
import com.example.PGMS.dto.UtilityBillRequestDTO;
import com.example.PGMS.dto.UtilityResponseDTO;
import com.example.PGMS.dto.WardenHomeDTO;
import com.example.PGMS.model.Absence;
import com.example.PGMS.model.BedChangeRequest;
import com.example.PGMS.model.Complaint;
import com.example.PGMS.model.Tenant;
import com.example.PGMS.service.AbsenceService;
import com.example.PGMS.service.ComplaintService;
import com.example.PGMS.service.UtilityBillService;
import com.example.PGMS.service.WardenService;

import jakarta.validation.Valid;

@RestController
@Validated
@RequestMapping("/api/warden")
public class WardenController {

	private final UtilityBillService utilityBillService;
	private final ComplaintService complaintService;
	private final AbsenceService absenceService;
	private final WardenService wardenService;

	public WardenController(UtilityBillService utilityBillService, ComplaintService complaintService,
			AbsenceService absenceService, WardenService wardenService) {

		this.utilityBillService = utilityBillService;
		this.complaintService = complaintService;
		this.absenceService = absenceService;
		this.wardenService = wardenService;
	}

	@GetMapping("/home")
	public WardenHomeDTO getHome() {
		return wardenService.getWardenHome();
	}

	// View all rooms
	@GetMapping("/rooms")
	public List<RoomResponseDTO> getRooms() {
	    return wardenService.getAllRooms();
	}

	@GetMapping("/rooms/{roomId}/available-beds")
	public List<AvailableBedResponseDTO> getAvailableBeds(@PathVariable Long roomId) {
		return wardenService.getAvailableBedsByRoom(roomId);
	}

	@GetMapping("/available-beds")
	public List<AvailableBedResponseDTO> getAvailableBedsBySharing(@RequestParam Integer sharing) {

		return wardenService.getAvailableBedsBySharing(sharing);
	}

	@GetMapping("/rooms/{roomId}/beds")
	public List<BedResponseDTO> getAllBeds(@PathVariable Long roomId) {
		return wardenService.getBedsByRoom(roomId);
	}

	@PostMapping("/tenants")
	public Map<String, Long> createTenantAccount(@Valid @RequestBody CreateTenantAccountRequestDTO request) {

		Tenant tenant = wardenService.createTenantWithUser(request.getUsername(), request.getPassword(),
				request.getEmail(), request.getTenantName(), request.getPhone(), request.getAdvanceAmount(),
				request.getTenantType());

		return Map.of("tenantId", tenant.getId());
	}

	// Assign bed to tenant
	@PostMapping("/tenants/{tenantId}/beds/{bedId}")
	public void assignBed(@PathVariable Long tenantId, @PathVariable Long bedId) {

		wardenService.assignBedToTenant(tenantId, bedId);
	}

	// Add room-level utility bill
	@PostMapping("/rooms/{roomId}/utility")
	public void addUtilityBill(@PathVariable Long roomId, @Valid @RequestBody UtilityBillRequestDTO request) {

		utilityBillService.addUtilityBill(roomId, request.getBillingMonth(), request.getUtilityType(),
				request.getUnitsConsumed(), request.getPricePerUnit());
	}

	@GetMapping("/rooms/{roomId}/utility")
	public List<UtilityResponseDTO> getUtilities(@PathVariable Long roomId, @RequestParam String month) {
		return utilityBillService.getUtilityBillsForRoom(roomId, month);
	}

	@GetMapping("/complaints")
	public List<ComplaintResponseDTO> getComplaints(@RequestParam(required = false) Complaint.ComplaintStatus status) {

		return complaintService.getComplaints(status);
	}

	// Update complaint status
	@PutMapping("/complaints/{complaintId}/status")
	public void updateComplaintStatus(@PathVariable Long complaintId,
			@Valid @RequestBody ComplaintStatusUpdateDTO request) {

		complaintService.updateComplaintStatus(complaintId, request.getStatus(), request.getNote());
	}

	@GetMapping("/absences")
	public List<AbsenceResponseDTO> getAbsences(@RequestParam Absence.AbsenceStatus status) {

		return absenceService.getAbsencesByStatus(status);
	}

	@PutMapping("/absences/{absenceId}")
	public void updateAbsenceStatus(@PathVariable Long absenceId, @RequestParam Absence.AbsenceStatus status,
			@RequestBody(required = false) Map<String, String> body) {

		String reason = body != null ? body.get("rejectionReason") : null;

		absenceService.updateAbsenceStatus(absenceId, status, reason);
	}

	@GetMapping("/bed-change-requests")
	public List<BedChangeRequestResponseDTO> getRequests(@RequestParam BedChangeRequest.Status status) {

		return wardenService.getBedChangeRequestByStatus(status);
	}

	@PutMapping("/bed-change-requests/{requestId}")
	public void updateBedChangeRequest(@PathVariable Long requestId,
			@Valid @RequestBody BedChangeStatusUpdateDTO request) {
		wardenService.updateBedChangeRequestStatus(requestId, request.getStatus(), request.getNewBedId(),
				request.getRejectionReason());
	}

	@GetMapping("/tenants")
	public List<TenantResponseDTO> getTenantsByStatus(@RequestParam Tenant.TenantStatus status) {

		return wardenService.getTenantsByStatus(status);
	}

	@PutMapping("/tenants/{tenantId}/finalize-exit")
	public void finalizeExit(@PathVariable Long tenantId) {
		wardenService.finalizeTenantExit(tenantId);
	}

	@PostMapping("/bed-change-requests/{requestId}/execute")
	public void executeBedChange(@PathVariable Long requestId) {
	    wardenService.executeBedChangeRequest(requestId);
	}
}
