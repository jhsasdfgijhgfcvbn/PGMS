package com.example.PGMS.dto;

import lombok.Data;

import java.time.LocalDate;
import java.time.YearMonth;

@Data
public class TenantBedChangeResponseDTO {

    private Long requestId;
    private String purpose;
    private Integer preferredSharing;
    private String status;
    private String rejectionReason;
    private LocalDate createdDate;
    private String approvalComment;
    private YearMonth effectiveMonth;
}
