package com.example.PGMS.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateComplaintRequestDTO {
	
	@NotBlank
	@Size(max = 100)
	private String title;

	@NotBlank
	@Size(max = 500)
	private String description;
   
}
