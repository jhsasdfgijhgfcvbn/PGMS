package com.example.PGMS.dto;

import lombok.Data;

@Data
public class WardenHomeDTO {

    private TenantSummary tenants;
    private RoomSummary rooms;
    private RequestSummary requests;

    @Data
    public static class TenantSummary {
        private long total;
        private long active;
        private long notice;
    }

    @Data
    public static class RoomSummary {
        private long totalRooms;
        private long occupiedBeds;
        private long availableBeds;
    }

    @Data
    public static class RequestSummary {
        private long absences;
        private long complaints;
        private long bedChanges;
        private long total;
    }
}

