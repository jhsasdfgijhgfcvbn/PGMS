package com.example.PGMS.dto;

import lombok.Data;

@Data
public class AvailableBedResponseDTO {
    private Long bedId;
    private String bedNumber;
    private Long roomId;
    private String roomNumber;
    private double rentPerBed;
}
