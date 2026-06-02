package com.example.PGMS.dto;

import lombok.Data;

@Data
public class UtilityResponseDTO {
    private String utilityType;
    private int unitsConsumed;
    private int pricePerUnit;
    private double totalAmount;
}
