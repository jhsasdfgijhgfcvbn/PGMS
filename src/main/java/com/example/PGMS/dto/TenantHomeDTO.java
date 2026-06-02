package com.example.PGMS.dto;

import lombok.Data;
import java.util.List;

@Data
public class TenantHomeDTO {

    // ===== BASIC =====
    private String tenantStatus;
    private String roomNumber;
    private String bedNumber;
    private String rentStatus;

    // ===== COUNTS =====
    private int totalComplaints;
    private int totalAbsences;
    private int pendingBedRequests;

    // ===== RECENT =====
    private List<ComplaintResponseDTO> recentComplaints;
    private List<TenantAbsenceResponseDTO> recentAbsences;
    
    // ===== EXIT FIELDS ====
    private String noticeGivenDate;
    private String exitDate;
    private String lastRevokeDate;
    private String lastRevokeReason;
}

