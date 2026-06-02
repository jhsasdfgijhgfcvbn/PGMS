package com.example.PGMS.dto;

import com.example.PGMS.model.UtilityBill.UtilityType;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class UtilityBillRequestDTO {

	@NotBlank
	private String billingMonth;

	@NotNull
	private UtilityType utilityType;

	@Positive(message = "Units must be greater than zero")
	private int unitsConsumed;

	@Positive(message = "Price must be greater than zero")
	private int pricePerUnit;

}
