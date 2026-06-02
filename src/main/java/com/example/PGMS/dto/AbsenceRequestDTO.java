package com.example.PGMS.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AbsenceRequestDTO {

	@NotNull(message = "From date is required")
	private LocalDate fromDate;

	@NotNull(message = "To date is required")
	private LocalDate toDate;

}
