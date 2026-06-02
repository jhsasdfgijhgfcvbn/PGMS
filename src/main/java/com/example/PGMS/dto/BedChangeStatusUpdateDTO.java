package com.example.PGMS.dto;

import com.example.PGMS.model.BedChangeRequest.Status;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class BedChangeStatusUpdateDTO {
	
	@NotNull
    private Status status;
    private Long newBedId;
    private String rejectionReason;
}

