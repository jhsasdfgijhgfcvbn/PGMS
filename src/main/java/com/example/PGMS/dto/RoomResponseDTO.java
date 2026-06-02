package com.example.PGMS.dto;

import lombok.Data;

@Data
public class RoomResponseDTO {

    private Long roomId;
    private String roomNumber;
    private int sharingCapacity;
    private double rentPerBed;
    private String status;
    
    
}
