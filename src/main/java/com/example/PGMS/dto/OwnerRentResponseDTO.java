package com.example.PGMS.dto;

import lombok.Data;

@Data
public class OwnerRentResponseDTO {
    private Long rentId;
    private String tenantName;
    private String roomNumber;
    private String bedNumber;
    private String billingMonth;
    private double totalAmount;
    private String status;
    private String paymentProofPath;
}

