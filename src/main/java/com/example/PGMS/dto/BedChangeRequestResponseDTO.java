package com.example.PGMS.dto;

import java.time.LocalDate;
import java.time.YearMonth;

import lombok.Data;

@Data
public class BedChangeRequestResponseDTO {

    private Long requestId;
    private String tenantName;
    private String currentRoom;
    private String currentBed;
    private String reason;
    private Integer preferredSharing;
    private String status;
    private LocalDate createdDate;
    private String rejectionReason;
    private String approvalComment;
    private YearMonth effectiveMonth;


}

