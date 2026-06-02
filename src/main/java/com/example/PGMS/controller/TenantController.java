package com.example.PGMS.controller;

import java.io.IOException;
import java.time.LocalDate;
import java.util.List;

import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import org.springframework.web.multipart.MultipartFile;

import com.example.PGMS.dto.*;
import com.example.PGMS.security.LoggedInUserProvider;
import com.example.PGMS.service.AbsenceService;
import com.example.PGMS.service.ComplaintService;
import com.example.PGMS.service.TenantService;

import jakarta.validation.Valid;

@RestController
@Validated
@RequestMapping("/api/tenant")
public class TenantController {

    private final AbsenceService absenceService;
    private final ComplaintService complaintService;
    private final LoggedInUserProvider loggedInUserProvider;
    private final TenantService tenantService;

    public TenantController(
            AbsenceService absenceService,
            ComplaintService complaintService,
            LoggedInUserProvider loggedInUserProvider,
            TenantService tenantService) {

        this.absenceService = absenceService;
        this.complaintService = complaintService;
        this.loggedInUserProvider = loggedInUserProvider;
        this.tenantService = tenantService;
    }

    private Long getTenantId() {
        return tenantService
                .findByUserId(loggedInUserProvider.getUserId())
                .getId();
    }

    // HOME
    @GetMapping("/dashboard")
    public TenantHomeDTO getDashboard() {
        return tenantService.getTenantDashboard(loggedInUserProvider.getUserId());
    }

    // RENTS
    @GetMapping("/rents")
    public List<TenantRentResponseDTO> getRents(
            @RequestParam(required = false) String month) {

        return tenantService.getTenantRents(getTenantId(), month);
    }

    // ABSENCE
    @PostMapping("/absence")
    public void requestAbsence(@Valid @RequestBody AbsenceRequestDTO request) {
        absenceService.requestAbsence(
                getTenantId(),
                request.getFromDate(),
                request.getToDate()
        );
    }

    @GetMapping("/absences")
    public List<TenantAbsenceResponseDTO> getMyAbsences() {
        return absenceService.getTenantAbsences(getTenantId());
    }

    // COMPLAINT
    @PostMapping("/complaint")
    public ComplaintResponseDTO createComplaint(
            @Valid @RequestBody CreateComplaintRequestDTO request) {

        return complaintService.createComplaint(
                getTenantId(),
                request.getTitle(),
                request.getDescription()
        );
    }

    @GetMapping("/complaints")
    public List<ComplaintResponseDTO> getComplaints() {
        return complaintService.getComplaintsForTenant(getTenantId());
    }

    // BED CHANGE
    @PostMapping("/bed-change-request")
    public void requestBedChange(@Valid @RequestBody BedChangeRequestDTO dto) {
        tenantService.requestBedChange(
                getTenantId(),
                dto.getReason(),
                dto.getPreferredSharing()
        );
    }

    @GetMapping("/bed-change-requests")
    public List<TenantBedChangeResponseDTO> getMyBedChangeRequests() {
        return tenantService.getTenantBedChangeRequests(getTenantId());
    }

    // EXIT
    @PostMapping("/exit-notice")
    public void submitExitNotice(@RequestParam LocalDate exitDate) {
        tenantService.markExitNotice(getTenantId(), exitDate);
    }

    @PostMapping("/revoke-exit")
    public void revokeExit(@RequestParam String reason) {
        tenantService.revokeExit(getTenantId(), reason);
    }

    // PAYMENT (moved logic to service)
    @PostMapping("/rents/{rentId}/payment-proof")
    public void uploadPaymentProof(
            @PathVariable Long rentId,
            @RequestParam MultipartFile file) throws IOException {

        tenantService.uploadPaymentProof(getTenantId(), rentId, file);
    }

    // FINAL SETTLEMENT
    @GetMapping("/final-settlement")
    public FinalSettlementResponseDTO viewFinalSettlement() {
        return tenantService.getFinalSettlement(getTenantId());
    }
}
