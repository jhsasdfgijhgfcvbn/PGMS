package com.example.PGMS.dto;

import java.time.LocalDate;

import lombok.Data;

@Data
public class AbsenceResponseDTO {

    private Long absenceId;
    private String tenantName;
    private String roomNumber;
    private String bedNumber;
    private LocalDate fromDate;
    private LocalDate toDate;
    private int totalDays;
    private String status;
    
}
