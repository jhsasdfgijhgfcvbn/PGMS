package com.example.PGMS.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class TenantAbsenceResponseDTO {

    private Long absenceId;
    private LocalDate fromDate;
    private LocalDate toDate;
    private int totalDays;
    private String status;
    private String rejectionReason; // IMPORTANT
    private LocalDate createdDate;
}