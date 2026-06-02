package com.example.PGMS.dto;


import java.time.LocalDateTime;

import lombok.Data;

@Data
public class ComplaintResponseDTO {

	private Long complaintId;
    private String title;
    private String description;
    private String status;
    private LocalDateTime createdAt;
    private String resolutionNote;
    private LocalDateTime updatedAt;
    // Warden view extras
    private String tenantName;
    private String roomNumber;
    private String bedNumber;
}
