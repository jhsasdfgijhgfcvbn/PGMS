package com.example.PGMS.dto;

import lombok.Data;

@Data
public class BedResponseDTO {
    private Long bedId;
    private String bedNumber;
    private String status;     
    private double rentPerBed;
}
