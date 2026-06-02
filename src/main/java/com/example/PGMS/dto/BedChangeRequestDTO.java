package com.example.PGMS.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class BedChangeRequestDTO {
	
	@NotBlank(message = "Reason is required")
	@Size(max = 300)
	private String reason;

	@NotNull(message = "Preferred sharing is required")
	@Min(1)
	@Max(7)
	private Integer preferredSharing;


}
