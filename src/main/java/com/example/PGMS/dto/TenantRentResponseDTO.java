package com.example.PGMS.dto;

import lombok.Data;
import java.util.List;

@Data
public class TenantRentResponseDTO {

    private String billingMonth;

    private String roomNumber;
    private String bedNumber;

    private double baseRent;
    private double foodCharges;
    private double foodDeduction;
    private double utilityCharges;
    private Long rentId;

    private double totalAmount;
    private String status;
    private String paymentProofPath;

    private List<UtilityResponseDTO> utilities;

	
}
