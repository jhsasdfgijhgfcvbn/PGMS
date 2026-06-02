package com.example.PGMS.service;

import java.time.LocalDate;
import java.time.YearMonth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.PGMS.dto.PricingConfigRequestDTO;
import com.example.PGMS.dto.PricingDisplayProjection;
import com.example.PGMS.dto.PricingUpdateRequestDTO;
import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.model.PricingConfig;
import com.example.PGMS.repository.PricingConfigRepository;

@Service
public class PricingConfigService {
	
	@Value("${pricing.lock.day}")
	private int lockDay;


	private final PricingConfigRepository pricingConfigRepository;

	public PricingConfigService(PricingConfigRepository pricingConfigRepository) {
		this.pricingConfigRepository = pricingConfigRepository;
	}

	// ======================================================
	// SEMI-AUTOMATIC GET
	// ======================================================
	@Transactional
	public PricingConfig getConfigForMonth(String billingMonth) {

		YearMonth requested = parseMonth(billingMonth);
		YearMonth current = YearMonth.now();

		// If exists → return
		PricingConfig existing = pricingConfigRepository.findByBillingMonth(requested.toString()).orElse(null);

		if (existing != null) {

			// Auto-lock current month after 5th
			if (requested.equals(current) && LocalDate.now().getDayOfMonth() > 5 && !existing.isLocked()) {

				existing.setLocked(true);
				pricingConfigRepository.save(existing);
			}
			return existing;
		}

		// If not exists → Semi-automatic logic
		if (requested.equals(current)) {

			if (LocalDate.now().getDayOfMonth() <= lockDay) {
				return autoCreateFromPrevious(requested);
			} else {
				throw new InvalidOperationException(
						"Pricing missing for current month and cannot auto-create after 5th");
			}
		}

		// Future month → do NOT auto-create
		throw new InvalidOperationException("Pricing not found for month " + billingMonth);
	}

	// ======================================================
	// AUTO CREATE FROM PREVIOUS (ONLY BEFORE 5TH)
	// ======================================================
	private PricingConfig autoCreateFromPrevious(YearMonth requested) {

		PricingConfig config = new PricingConfig();
		config.setBillingMonth(requested.toString());
		config.setLocked(false);

		YearMonth prev = requested.minusMonths(1);

		pricingConfigRepository.findByBillingMonth(prev.toString()).ifPresentOrElse(prevConfig -> {
			config.setDailyFoodRate(prevConfig.getDailyFoodRate());
			config.setNoticePeriodDays(prevConfig.getNoticePeriodDays());
			config.setAdvanceAmount(prevConfig.getAdvanceAmount());
			config.setDailyRatePerPerson(prevConfig.getDailyRatePerPerson());
		}, () -> {
			config.setDailyFoodRate(120);
			config.setNoticePeriodDays(30);
			config.setAdvanceAmount(3000);
			config.setDailyRatePerPerson(400);
		});

		return pricingConfigRepository.save(config);
	}

	// ======================================================
	// CREATE (OWNER MANUAL)
	// ======================================================
	@Transactional
	public PricingConfig createPricing(PricingConfigRequestDTO request) {

		YearMonth requested = parseMonth(request.getBillingMonth());
		YearMonth current = YearMonth.now();

		if (requested.isBefore(current)) {
			throw new InvalidOperationException("Cannot create pricing for past months");
		}

		if (pricingConfigRepository.existsByBillingMonth(requested.toString())) {
			throw new InvalidOperationException("Pricing already exists");
		}

		validateCreate(request);

		PricingConfig config = new PricingConfig();
		config.setBillingMonth(requested.toString());
		config.setDailyFoodRate(request.getDailyFoodRate());
		config.setNoticePeriodDays(request.getNoticePeriodDays());
		config.setAdvanceAmount(request.getAdvanceAmount());
		config.setDailyRatePerPerson(request.getDailyRatePerPerson());

		if (requested.equals(current) && LocalDate.now().getDayOfMonth() > lockDay) {
			config.setLocked(true);
		} else {
			config.setLocked(false);
		}

		return pricingConfigRepository.save(config);
	}

	// ======================================================
	// UPDATE
	// ======================================================
	@Transactional
	public PricingConfig updatePricing(String billingMonth, PricingUpdateRequestDTO request) {

		YearMonth requested = parseMonth(billingMonth);
		YearMonth current = YearMonth.now();

		PricingConfig existing = pricingConfigRepository.findByBillingMonth(requested.toString())
				.orElseThrow(() -> new InvalidOperationException("Pricing not found"));
		
		if (requested.equals(current) && LocalDate.now().getDayOfMonth() > lockDay) {
			throw new InvalidOperationException("Cannot modify pricing after 5th");
		}

		if (existing.isLocked()) {
			throw new InvalidOperationException("Pricing is locked");
		}

		if (request.getDailyFoodRate() != null)
			existing.setDailyFoodRate(request.getDailyFoodRate());

		if (request.getNoticePeriodDays() != null)
			existing.setNoticePeriodDays(request.getNoticePeriodDays());

		if (request.getAdvanceAmount() != null)
			existing.setAdvanceAmount(request.getAdvanceAmount());
		
		// missing this
		if (request.getDailyRatePerPerson() != null)
		    existing.setDailyRatePerPerson(request.getDailyRatePerPerson());

		return pricingConfigRepository.save(existing);
	}

	// ======================================================
	// MONTH PARSER
	// ======================================================
	private YearMonth parseMonth(String billingMonth) {
		try {
			return YearMonth.parse(billingMonth);
		} catch (Exception ex) {
			throw new InvalidOperationException("Invalid billing month format. Expected yyyy-MM");
		}
	}

	private void validateCreate(PricingConfigRequestDTO request) {

		if (request.getDailyFoodRate() == null || request.getDailyFoodRate() <= 0)
			throw new InvalidOperationException("Food rate must be positive");

		if (request.getNoticePeriodDays() == null || request.getNoticePeriodDays() <= 0)
			throw new InvalidOperationException("Notice period invalid");

		if (request.getAdvanceAmount() == null || request.getAdvanceAmount() < 0)
			throw new InvalidOperationException("Advance amount invalid");
		
		if (request.getDailyRatePerPerson() == null || request.getDailyRatePerPerson() <= 0)
		    throw new InvalidOperationException("Daily rate per person must be positive");
	}

	public PricingDisplayProjection getPricingForDisplay(String billingMonth) {

		YearMonth parsed = parseMonth(billingMonth);

		return pricingConfigRepository.findProjectedByBillingMonth(parsed.toString())
				.orElseThrow(() -> new InvalidOperationException("Pricing not configured for month " + billingMonth));
	}

}
