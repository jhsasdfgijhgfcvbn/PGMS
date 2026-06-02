package com.example.PGMS.schedular;

import java.time.YearMonth;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.example.PGMS.service.RentCalculationService;

@Component
public class RentScheduler {

	private static final Logger log = LoggerFactory.getLogger(RentScheduler.class);

	private final RentCalculationService rentCalculationService;

	public RentScheduler(RentCalculationService rentCalculationService) {
		this.rentCalculationService = rentCalculationService;
	}

	// runs on 6th of every month at 2:00 AM
	// utility bill window is 1st-5th so by 6th all bills are in
	@Scheduled(cron = "0 0 2 6 * ?", zone = "Asia/Kolkata")
	public void generateMonthlyRent() {

		String currentMonth = YearMonth.now().toString();
		String previousMonth = YearMonth.now().minusMonths(1).toString();

		log.info("RentScheduler triggered for month: {}", currentMonth);

		int count = rentCalculationService.generateMonthlyRent(currentMonth, previousMonth);

		log.info("RentScheduler completed — {} rents generated for {}", count, currentMonth);
	}
}