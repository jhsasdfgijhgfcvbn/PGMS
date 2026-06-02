package com.example.PGMS.service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.PGMS.dto.AbsenceResponseDTO;
import com.example.PGMS.dto.TenantAbsenceResponseDTO;
import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.exception.ResourceNotFoundException;
import com.example.PGMS.model.Absence;
import com.example.PGMS.model.Rent;
import com.example.PGMS.model.Tenant;
import com.example.PGMS.model.Tenant.TenantStatus;
import com.example.PGMS.repository.AbsenceRepository;
import com.example.PGMS.repository.TenantRepository;
import com.example.PGMS.security.LoggedInUserProvider;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class AbsenceService {

	private final AbsenceRepository absenceRepository;
	private final TenantRepository tenantRepository;
	private final RentCalculationService rentCalculationService;
	private final AuditService auditService;
	private final LoggedInUserProvider loggedInUserProvider;
	private final PricingConfigService pricingConfigService;
	private final NotificationService notificationService;
	private final EmailService emailService;

	public AbsenceService(AbsenceRepository absenceRepository, TenantRepository tenantRepository,
			RentCalculationService rentCalculationService, AuditService auditService,
			PricingConfigService pricingConfigService, LoggedInUserProvider loggedInUserProvider,
			NotificationService notificationService, EmailService emailService) {

		this.absenceRepository = absenceRepository;
		this.tenantRepository = tenantRepository;
		this.rentCalculationService = rentCalculationService;
		this.auditService = auditService;
		this.loggedInUserProvider = loggedInUserProvider;
		this.pricingConfigService = pricingConfigService;
		this.notificationService = notificationService;
		this.emailService = emailService;
	}

	// ===============================
	// TENANT → REQUEST ABSENCE
	// ===============================

	public Absence requestAbsence(Long tenantId, LocalDate fromDate, LocalDate toDate) {

		if (fromDate == null || toDate == null) {
			throw new InvalidOperationException("From and To dates are required");
		}

		if (fromDate.isAfter(toDate)) {
			throw new InvalidOperationException("From date cannot be after To date");
		}

		Tenant tenant = tenantRepository.findById(tenantId)
				.orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

		if (!tenant.getUser().getId().equals(loggedInUserProvider.getUserId())) {
			throw new InvalidOperationException("Unauthorized");
		}

		if (tenant.getStatus() != TenantStatus.ACTIVE && tenant.getStatus() != TenantStatus.NOTICE_PERIOD) {
			throw new InvalidOperationException("Tenant not eligible for absence");
		}

		// Daily tenants have all-inclusive daily rate — absence not applicable
		if (tenant.getTenantType() == Tenant.TenantType.DAILY) {
			throw new InvalidOperationException("Absence requests not applicable for daily tenants");
		}

		if (fromDate.isBefore(LocalDate.now())) {
			throw new InvalidOperationException("Cannot request past absence");
		}

		if (tenant.getExitDate() != null && toDate.isAfter(tenant.getExitDate())) {
			throw new InvalidOperationException("Absence cannot exceed exit date");
		}

		boolean overlap = absenceRepository.existsOverlappingAbsence(tenantId, fromDate, toDate);

		if (overlap) {
			throw new InvalidOperationException("Overlapping absence already exists");
		}

		int totalDays = (int) ChronoUnit.DAYS.between(fromDate, toDate) + 1;

		Absence absence = new Absence();
		absence.setTenant(tenant);
		absence.setFromDate(fromDate);
		absence.setToDate(toDate);
		absence.setTotalDays(totalDays);
		absence.setStatus(Absence.AbsenceStatus.REQUESTED);
		
		notificationService.notifyAbsenceRequested(tenant.getName(), fromDate.toString(), toDate.toString(), absence.getId());

		return absenceRepository.save(absence);
	}

	// ===============================
	// WARDEN → APPROVE / REJECT
	// ===============================

	public void updateAbsenceStatus(Long absenceId, Absence.AbsenceStatus status, String reason) {

		Absence absence = absenceRepository.findById(absenceId)
				.orElseThrow(() -> new ResourceNotFoundException("Absence not found"));

		Absence.AbsenceStatus oldStatus = absence.getStatus();

		if (oldStatus != Absence.AbsenceStatus.REQUESTED) {
			throw new InvalidOperationException("Absence already processed");
		}

		absence.setStatus(status);
		absenceRepository.save(absence);

		if (status == Absence.AbsenceStatus.APPROVED) {
			
			 notificationService.notifyAbsenceApproved(
				        absence.getTenant().getUser().getId(),
				        absence.getFromDate().toString(),
				        absence.getToDate().toString(),
				        absence.getId());
			 

			Tenant tenant = absence.getTenant();

			// safety — daily tenants should never have absence approved
			if (tenant.getTenantType() == Tenant.TenantType.DAILY)
				return;

			YearMonth startMonth = YearMonth.from(absence.getFromDate());
			YearMonth endMonth = YearMonth.from(absence.getToDate());

			YearMonth current = startMonth;

			while (!current.isAfter(endMonth)) {

				String month = current.toString();

				double dailyFood = pricingConfigService.getConfigForMonth(month).getDailyFoodRate();

				LocalDate start = current.atDay(1);
				LocalDate end = current.atEndOfMonth();

				LocalDate s = absence.getFromDate().isBefore(start) ? start : absence.getFromDate();

				LocalDate e = absence.getToDate().isAfter(end) ? end : absence.getToDate();

				int days = 0;

				if (!e.isBefore(s)) {
					days = (int) ChronoUnit.DAYS.between(s, e) + 1;
				}

				double deduction = days * dailyFood;

				Rent rent = rentCalculationService.getRentForTenant(tenant.getId(), month);

				if (rent != null && rent.getStatus() == Rent.RentStatus.PENDING) {
					rentCalculationService.recalculateIfPending(tenant.getId(), month);
				} else {
					tenant.setPendingDeduction(tenant.getPendingDeduction() + deduction);
				}

				current = current.plusMonths(1);
			}

			tenantRepository.save(tenant);
			
			emailService.sendAbsenceApproved(
				    absence.getTenant().getUser().getEmail(),
				    absence.getTenant().getName(),
				    absence.getFromDate().toString(),
				    absence.getToDate().toString(),
				    absence.getTotalDays()
				);
		}

		if (status == Absence.AbsenceStatus.REJECTED) {

			if (reason == null || reason.isBlank()) {
				throw new InvalidOperationException("Rejection reason is required");
			}
			
			absence.setRejectionReason(reason);
			
			notificationService.notifyAbsenceRejected(
			        absence.getTenant().getUser().getId(),
			        absence.getFromDate().toString(),
			        absence.getToDate().toString(),
			        reason,
			        absence.getId()
			    );
			
			emailService.sendAbsenceRejected(
				    absence.getTenant().getUser().getEmail(),
				    absence.getTenant().getName(),
				    absence.getFromDate().toString(),
				    absence.getToDate().toString(),
				    reason
				);
		}

		auditService.log("ABSENCE_UPDATE", "ABSENCE", absence.getId(), loggedInUserProvider.getUserId(), "WARDEN",
				oldStatus.name(), status.name(), absence.getTenant().getUser().getId());
	}

	// ===============================
	// WARDEN VIEW
	// ===============================

	public List<AbsenceResponseDTO> getAbsencesByStatus(Absence.AbsenceStatus status) {

		return absenceRepository.findByStatus(status).stream().map(a -> {

			AbsenceResponseDTO dto = new AbsenceResponseDTO();

			dto.setAbsenceId(a.getId());
			dto.setTenantName(a.getTenant().getName());

			if (a.getTenant().getBed() != null) {
				dto.setRoomNumber(a.getTenant().getBed().getRoom().getRoomNumber());
				dto.setBedNumber(a.getTenant().getBed().getBedNumber());
			}

			dto.setFromDate(a.getFromDate());
			dto.setToDate(a.getToDate());
			dto.setTotalDays(a.getTotalDays());
			dto.setStatus(a.getStatus().name());

			return dto;

		}).toList();
	}

	// ===============================
	// TENANT VIEW (FIXED)
	// ===============================

	public List<TenantAbsenceResponseDTO> getTenantAbsences(Long tenantId) {

		return absenceRepository.findByTenantIdOrderByCreatedDateDesc(tenantId).stream().map(a -> {

			TenantAbsenceResponseDTO dto = new TenantAbsenceResponseDTO();

			dto.setAbsenceId(a.getId());
			dto.setFromDate(a.getFromDate());
			dto.setToDate(a.getToDate());
			dto.setTotalDays(a.getTotalDays());
			dto.setStatus(a.getStatus().name());
			dto.setRejectionReason(a.getRejectionReason());
			dto.setCreatedDate(a.getCreatedDate());

			return dto;

		}).toList();
	}
}