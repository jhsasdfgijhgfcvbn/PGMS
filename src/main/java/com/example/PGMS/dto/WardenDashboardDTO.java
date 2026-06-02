package com.example.PGMS.dto;

import java.time.LocalDate;
import java.util.List;

import lombok.Data;

@Data
public class WardenDashboardDTO {

    private long totalWardens;
    private long activeWardens;
    private long inactiveWardens;

    private List<WardenRow> wardens;
    
    @Data
    public static class WardenRow {
        private String name;
        private String phone;
        private String status;
        private LocalDate joinDate;
    }
}

