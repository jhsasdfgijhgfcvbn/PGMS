package com.example.PGMS.dto;

import java.time.LocalDate;

import lombok.Data;
import java.util.List;


@Data
public class FinalSettlementResponseDTO {

    private String billingMonth;

    private double baseRent;
    private double foodCharges;
    private double foodDeduction;
    private double utilityCharges;

    private double totalAmount;

    private String settlementStatus;

    private LocalDate refundProcessedAt;

    private String refundProofUrl;

    private List<UtilityResponseDTO> utilities;
    
    private String utilityMonth;
    
    private double pendingDuesAbsorbed;
    
    private Long rentId;

}

