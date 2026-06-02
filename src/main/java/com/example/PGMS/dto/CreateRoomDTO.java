package com.example.PGMS.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class CreateRoomDTO {
   
	@NotBlank
	private String roomNumber;

	@Positive
	private int sharingCapacity;

	@Positive
	private double rentPerBed;
}

