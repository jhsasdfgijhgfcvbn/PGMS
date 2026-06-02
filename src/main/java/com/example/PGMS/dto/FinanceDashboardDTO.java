package com.example.PGMS.dto;

import lombok.Data;

@Data
public class FinanceDashboardDTO {

    private double totalRent;
    private double paidAmount;
    private double pendingAmount;

    private long tenantsPaid;
    private long tenantsPending;

    private double foodTotal;
    private double utilityTotal;

}

