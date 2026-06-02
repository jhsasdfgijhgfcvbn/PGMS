package com.example.PGMS.dto;

import lombok.Data;

@Data
public class PricingUpdateRequestDTO {

    private Double dailyFoodRate;
    private Integer noticePeriodDays;
    private Double advanceAmount;
    private Double dailyRatePerPerson;
}
