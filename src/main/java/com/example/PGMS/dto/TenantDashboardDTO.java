package com.example.PGMS.dto;

import java.util.List;

import lombok.Data;

@Data
public class TenantDashboardDTO {

    private long total;
    private long active;
    private long notice;
    private long exited;

    private List<TenantRow> data;
    
    @Data
    public static class TenantRow {
        private String name;
        private String room;
        private String bed;
        private String status;
        private double rent;
        private String rentStatus;
    }
}
