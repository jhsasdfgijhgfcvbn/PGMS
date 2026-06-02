package com.example.PGMS.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class PricingConfigRequestDTO {

	@NotBlank
	private String billingMonth;

	@Positive
	private Double dailyFoodRate;

	@Positive
	private Integer noticePeriodDays;

	@Positive
	private Double advanceAmount;
	
	@Positive
	private Double dailyRatePerPerson;
}
