package com.example.PGMS.dto;

import lombok.Data;

@Data
public class OwnerHomeDTO {
    private long tenants;
    private long wardens;
    private long rooms;
    private double pendingAmount; // from finance
}

