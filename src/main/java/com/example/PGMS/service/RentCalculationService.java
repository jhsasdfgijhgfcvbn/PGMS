package com.example.PGMS.service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.model.Absence;
import com.example.PGMS.model.Bed.BedStatus;
import com.example.PGMS.model.BedChangeRequest;
import com.example.PGMS.model.PricingConfig;
import com.example.PGMS.model.Rent;
import com.example.PGMS.model.Rent.RentType;
import com.example.PGMS.model.Room;
import com.example.PGMS.model.SystemAlert;
import com.example.PGMS.model.Tenant;
import com.example.PGMS.model.UtilityBill;
import com.example.PGMS.repository.AbsenceRepository;
import com.example.PGMS.repository.BedChangeRequestRepository;
import com.example.PGMS.repository.BedRepository;
import com.example.PGMS.repository.RentRepository;
import com.example.PGMS.repository.RoomRepository;
import com.example.PGMS.repository.SystemAlertRepository;
import com.example.PGMS.repository.TenantRepository;
import com.example.PGMS.repository.UtilityBillRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class RentCalculationService {

    private static final Logger log =
            LoggerFactory.getLogger(RentCalculationService.class);

    private final RentRepository rentRepository;
    private final UtilityBillRepository utilityBillRepository;
    private final AbsenceRepository absenceRepository;
    private final TenantRepository tenantRepository;
    private final SystemAlertRepository systemAlertRepository;
    private final PricingConfigService pricingConfigService;
    private final RoomRepository roomRepository;
    private final BedChangeRequestRepository bedChangeRequestRepository;
    private final BedRepository bedRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;

    public RentCalculationService(
            RentRepository rentRepository,
            UtilityBillRepository utilityBillRepository,
            AbsenceRepository absenceRepository,
            TenantRepository tenantRepository,
            PricingConfigService pricingConfigService,
            SystemAlertRepository systemAlertRepository,
            RoomRepository roomRepository,
            BedChangeRequestRepository bedChangeRequestRepository,
            BedRepository bedRepository,
            NotificationService notificationService,
            EmailService emailService) {

        this.rentRepository = rentRepository;
        this.utilityBillRepository = utilityBillRepository;
        this.absenceRepository = absenceRepository;
        this.tenantRepository = tenantRepository;
        this.pricingConfigService = pricingConfigService;
        this.systemAlertRepository = systemAlertRepository;
        this.roomRepository = roomRepository;
        this.bedChangeRequestRepository = bedChangeRequestRepository;
        this.bedRepository = bedRepository;
        this.notificationService = notificationService;
        this.emailService = emailService;
    }

    // ============================================================
    // HELPERS
    // ============================================================

    public double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private boolean hasUtilityForTenant(Tenant tenant, String previousMonth) {
        if (tenant.getBed() == null || tenant.getBed().getRoom() == null)
            return false;
        Long roomId = tenant.getBed().getRoom().getId();
        return utilityBillRepository.existsByRoomIdAndBillingMonth(
                roomId, previousMonth);
    }

    public Rent getRentForTenant(Long tenantId, String month) {
        return rentRepository.findByTenantIdAndBillingMonth(tenantId, month)
                .orElse(null);
    }

    private int getTenantStayDaysInMonth(Tenant tenant, YearMonth ym) {

        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        LocalDate join = tenant.getJoinDate();
        LocalDate exit = tenant.getExitDate();

        LocalDate actualStart = join.isAfter(start) ? join : start;
        LocalDate actualEnd = (exit != null && exit.isBefore(end))
                ? exit : end;

        if (actualEnd.isBefore(actualStart))
            return 0;

        return (int) ChronoUnit.DAYS.between(actualStart, actualEnd) + 1;
    }

    private boolean shouldSkipTenant(Tenant tenant,
            String currentMonth, YearMonth currentYm) {

        if (tenant.getBed() == null)
            return true;

        if (rentRepository.existsByTenantIdAndBillingMonthAndRentType(
                tenant.getId(), currentMonth, RentType.NORMAL))
            return true;

        if (rentRepository.existsByTenantIdAndBillingMonthAndRentType(
                tenant.getId(), currentMonth, RentType.FINAL_SETTLEMENT))
            return true;

        if (tenant.getExitDate() != null
                && YearMonth.from(tenant.getExitDate()).equals(currentYm))
            return true;

        return false;
    }

    private boolean ensureUtilityPresent(Tenant tenant, String previousMonth) {

        if (tenant.getTenantType() == Tenant.TenantType.DAILY)
            return true;

        if (tenant.getBed() == null || tenant.getBed().getRoom() == null)
            return false;

        if (hasUtilityForTenant(tenant, previousMonth))
            return true;

        log.warn("Skipping rent for tenant {} — missing utility for {}",
                tenant.getId(), previousMonth);

        long roomId = tenant.getBed().getRoom().getId();

        if (!systemAlertRepository.existsByRoomIdAndMonth(
                roomId, previousMonth)) {
            SystemAlert alert = new SystemAlert();
            alert.setMessage("Utility bill missing for Room "
                    + tenant.getBed().getRoom().getRoomNumber()
                    + " for month " + previousMonth);
            alert.setMonth(previousMonth);
            alert.setRoomId(roomId);
            systemAlertRepository.save(alert);
        }

        return false;
    }
    
    public boolean hasRentsForMonth(String month) {
        return rentRepository.existsByBillingMonthAndRentType(
            month, Rent.RentType.NORMAL
        );
    }

    private double[] calculateBaseAndFood(Tenant tenant,
            PricingConfig pricing, YearMonth currentYm, int days) {

        if (tenant.getTenantType() == Tenant.TenantType.DAILY) {

            int stayDays = getTenantStayDaysInMonth(tenant, currentYm);
            if (stayDays == 0)
                return null;

            double baseRent = pricing.getDailyRatePerPerson() * stayDays;
            return new double[] { baseRent, 0 };

        } else {

            double baseRent = tenant.getBed().getRoom().getRentPerBed();
            double food = pricing.getDailyFoodRate() * days;
            return new double[] { baseRent, food };
        }
    }

    // ============================================================
    // JOIN MONTH RENT
    // ============================================================
    public void createJoinMonthRent(Tenant tenant) {

        if (tenant.getBed() == null || tenant.getBed().getRoom() == null)
            throw new InvalidOperationException("Tenant bed not assigned");

        // daily tenants — no upfront rent, calculated entirely at exit
        if (tenant.getTenantType() == Tenant.TenantType.DAILY)
            return;

        LocalDate joinDate = tenant.getJoinDate();
        YearMonth ym = YearMonth.from(joinDate);
        String billingMonth = ym.toString();

        if (rentRepository.existsByTenantIdAndBillingMonth(
                tenant.getId(), billingMonth))
            return;

        PricingConfig pricing = pricingConfigService
                .getConfigForMonth(billingMonth);

        int totalDays = ym.lengthOfMonth();
        int remainingDays = totalDays - joinDate.getDayOfMonth() + 1;

        double perDayRent =
                tenant.getBed().getRoom().getRentPerBed() / totalDays;
        double baseRent = perDayRent * remainingDays;
        double food = pricing.getDailyFoodRate() * remainingDays;
        double deduction = calculateFoodDeduction(tenant.getId(), billingMonth);
        double total = baseRent + food - deduction + tenant.getAdvanceAmount();

        Rent rent = new Rent();
        rent.setTenant(tenant);
        rent.setBillingMonth(billingMonth);
        rent.setRentType(RentType.NORMAL);
        rent.setStatus(Rent.RentStatus.PENDING);
        rent.setUtilityCharges(0);
        rent.setBaseRent(round(baseRent));
        rent.setFoodCharges(round(food));
        rent.setFoodDeduction(round(deduction));
        rent.setTotalAmount(round(total));

        rentRepository.save(rent);
    }

    // ============================================================
    // MONTHLY RENT GENERATION
    // ============================================================
    public int generateMonthlyRent(String currentMonth, String previousMonth) {

        int createdCount = 0;

        YearMonth currentYm = YearMonth.parse(currentMonth);
        int days = currentYm.lengthOfMonth();

        PricingConfig pricing;
        try {
            pricing = pricingConfigService.getConfigForMonth(currentMonth);
        } catch (Exception ex) {
            log.error("Pricing missing for month {}", currentMonth);
            return createdCount;
        }

        List<Tenant> tenants = tenantRepository.findByStatusIn(
                List.of(Tenant.TenantStatus.ACTIVE,
                        Tenant.TenantStatus.NOTICE_PERIOD));

        for (Tenant tenant : tenants) {

            if (shouldSkipTenant(tenant, currentMonth, currentYm))
                continue;

            if (tenant.getTenantType() == Tenant.TenantType.MONTHLY) {
                if (!ensureUtilityPresent(tenant, previousMonth))
                    continue;
            }

            double[] values = calculateBaseAndFood(
                    tenant, pricing, currentYm, days);

            if (values == null)
                continue;

            double baseRent = values[0];
            double food = values[1];
            double deduction = 0;
            double utility = 0;

            if (tenant.getTenantType() == Tenant.TenantType.MONTHLY) {

                deduction = calculateFoodDeduction(
                        tenant.getId(), currentMonth);

                double pending = tenant.getPendingDeduction();
                if (pending > 0) {
                    deduction += pending;
                    tenant.setPendingDeduction(0);
                    tenantRepository.save(tenant);
                }

                utility = calculateUtilityShare(tenant, previousMonth);
            }

            double total = baseRent + food - deduction + utility;

            Rent rent = new Rent();
            rent.setTenant(tenant);
            rent.setBillingMonth(currentMonth);
            rent.setBaseRent(round(baseRent));
            rent.setFoodCharges(round(food));
            rent.setFoodDeduction(round(deduction));
            rent.setUtilityCharges(round(utility));
            rent.setTotalAmount(round(total));
            rent.setRentType(RentType.NORMAL);
            rent.setStatus(Rent.RentStatus.PENDING);

            rentRepository.save(rent);
            
            notificationService.notifyRentGenerated(
            	    tenant.getUser().getId(),
            	    currentMonth,
            	    rent.getTotalAmount(),
            	    rent.getId()
            	);
            
            emailService.sendRentGenerated(
            	    tenant.getUser().getEmail(),
            	    tenant.getName(),
            	    currentMonth,
            	    rent.getTotalAmount()
            	);
            
            createdCount++;
        }

        return createdCount;
    }

    // ============================================================
    // FINAL SETTLEMENT
    // ============================================================
    @Transactional
    public void generateFinalSettlement(Long tenantId) {

        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        if (tenant.getStatus() != Tenant.TenantStatus.EXIT_PENDING_SETTLEMENT)
            throw new InvalidOperationException(
                    "Tenant not eligible for settlement");

        if (tenant.getExitDate() == null)
            throw new InvalidOperationException("Exit date missing");

        if (tenant.getBed() == null)
            throw new InvalidOperationException("Tenant bed not assigned");

        YearMonth exitMonth = YearMonth.from(tenant.getExitDate());
        String billingMonth = exitMonth.toString();

        if (rentRepository.existsByTenantIdAndBillingMonthAndRentType(
                tenantId, billingMonth, RentType.FINAL_SETTLEMENT))
            throw new InvalidOperationException(
                    "Final settlement already generated");

        PricingConfig pricing = pricingConfigService
                .getConfigForMonth(billingMonth);

        int daysInMonth = exitMonth.lengthOfMonth();
        int monthlyStayDays = tenant.getExitDate().getDayOfMonth();
        int dailyStayDays = (int) ChronoUnit.DAYS.between(
                tenant.getJoinDate(), tenant.getExitDate()) + 1;

        double baseRent;
        double food;
        double deduction;
        double utility;

        if (tenant.getTenantType() == Tenant.TenantType.DAILY) {

            baseRent = pricing.getDailyRatePerPerson() * dailyStayDays;
            food = 0;
            deduction = 0;
            utility = 0;

        } else {

            double perDayRent =
                    tenant.getBed().getRoom().getRentPerBed() / daysInMonth;
            baseRent = perDayRent * monthlyStayDays;
            food = pricing.getDailyFoodRate() * monthlyStayDays;
            deduction = calculateFoodDeduction(tenantId, billingMonth);

            double pending = tenant.getPendingDeduction();
            if (pending > 0) {
                deduction += pending;
                tenant.setPendingDeduction(0);
            }

            utility = calculateUtilityShare(tenant, billingMonth);
        }

        double gross = baseRent + food - deduction + utility;

        double eligibleRefund = 0;
        if (tenant.getTenantType() == Tenant.TenantType.MONTHLY) {
            eligibleRefund = tenant.getRefundableAdvance();
        }

        double finalAmount = gross - eligibleRefund;

        // ─── cancel same month normal rent + capture its amount ───
        double sameMonthNormalAmount = 0;

        Optional<Rent> sameMonthNormal = rentRepository
                .findByTenantIdAndBillingMonthAndRentType(
                        tenantId, billingMonth, RentType.NORMAL);

        if (sameMonthNormal.isPresent()) {
            Rent existingNormal = sameMonthNormal.get();
            if (existingNormal.getStatus() == Rent.RentStatus.PENDING
                    || existingNormal.getStatus()
                            == Rent.RentStatus.PAYMENT_SUBMITTED) {

                // capture amount before cancelling
                sameMonthNormalAmount = existingNormal.getTotalAmount();
                existingNormal.setStatus(Rent.RentStatus.CANCELLED);
                rentRepository.save(existingNormal);

                log.info("Cancelled normal rent for tenant {} month {} "
                        + "amount {} — replaced by final settlement",
                        tenantId, billingMonth, sameMonthNormalAmount);
            }
        }

        // ─── absorb all unpaid previous month rents ───
        // start pendingDues with same month normal amount already captured
        double pendingDues = sameMonthNormalAmount;

        List<Rent> unpaidRents = rentRepository.findByTenantIdAndStatusIn(
                tenantId,
                List.of(Rent.RentStatus.PENDING,
                        Rent.RentStatus.PAYMENT_SUBMITTED));

        for (Rent unpaid : unpaidRents) {

            // skip exit month — already handled above
            if (unpaid.getBillingMonth().equals(billingMonth))
                continue;

            // skip final settlement type
            if (unpaid.getRentType() == RentType.FINAL_SETTLEMENT)
                continue;

            pendingDues += unpaid.getTotalAmount();
            unpaid.setStatus(Rent.RentStatus.CANCELLED);
            rentRepository.save(unpaid);

            log.info("Absorbed unpaid rent {} month {} amount {} "
                    + "into final settlement for tenant {}",
                    unpaid.getId(), unpaid.getBillingMonth(),
                    unpaid.getTotalAmount(), tenantId);
        }

        finalAmount += pendingDues;

        // ─── build settlement rent ───
        Rent rent = new Rent();
        rent.setTenant(tenant);
        rent.setBillingMonth(billingMonth);
        rent.setBaseRent(round(baseRent));
        rent.setFoodCharges(round(food));
        rent.setFoodDeduction(round(deduction));
        rent.setUtilityCharges(round(utility));
        rent.setPendingDuesAbsorbed(round(pendingDues));
        rent.setTotalAmount(round(finalAmount));
        rent.setRentType(RentType.FINAL_SETTLEMENT);

        if (finalAmount > 0) {
            rent.setStatus(Rent.RentStatus.PENDING);
            tenant.setStatus(Tenant.TenantStatus.EXIT_WITH_DUES);
        } else if (finalAmount < 0) {
            rent.setStatus(Rent.RentStatus.REFUND_PENDING);
            tenant.setStatus(Tenant.TenantStatus.EXIT_WITH_DUES);
        } else {
            rent.setStatus(Rent.RentStatus.PAID);
            tenant.setStatus(Tenant.TenantStatus.EXITED);
        }

        // ─── cancel approved bed change if any ───
        bedChangeRequestRepository
                .findByTenantIdAndStatus(
                        tenant.getId(), BedChangeRequest.Status.APPROVED)
                .ifPresent(pendingBedChange -> {
                    if (pendingBedChange.getApprovedBedId() != null) {
                        bedRepository
                                .findById(pendingBedChange.getApprovedBedId())
                                .ifPresent(reservedBed -> {
                                    if (reservedBed.getStatus()
                                            == BedStatus.RESERVED) {
                                        reservedBed.setStatus(
                                                BedStatus.AVAILABLE);
                                        bedRepository.save(reservedBed);
                                        log.info("Released reserved bed {} "
                                                + "due to tenant {} exit",
                                                reservedBed.getId(),
                                                tenant.getId());
                                    }
                                });
                        pendingBedChange.setStatus(
                                BedChangeRequest.Status.CANCELLED);
                        bedChangeRequestRepository.save(pendingBedChange);
                        log.info("Cancelled bed change request {} "
                                + "for tenant {}",
                                pendingBedChange.getId(), tenant.getId());
                    }
                });

        // ─── save lastRoomId before clearing bed ───
        tenant.setLastRoomId(tenant.getBed().getRoom().getId());
        tenant.getBed().setStatus(BedStatus.AVAILABLE);
        tenant.setBed(null);

        tenant.setAdvanceAmount(0);
        tenant.setRefundableAdvance(0);

        rentRepository.save(rent);
        tenantRepository.save(tenant);
    }

    // ============================================================
    // FOOD DEDUCTION
    // ============================================================
    public double calculateFoodDeduction(Long tenantId, String billingMonth) {

        Tenant tenant = tenantRepository.findById(tenantId).orElse(null);

        if (tenant == null
                || tenant.getTenantType() == Tenant.TenantType.DAILY)
            return 0.0;

        PricingConfig pricing = pricingConfigService
                .getConfigForMonth(billingMonth);

        YearMonth ym = YearMonth.parse(billingMonth);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<Absence> absences = absenceRepository
                .findApprovedAbsencesForMonth(tenantId, start, end);

        int absentDays = 0;

        for (Absence a : absences) {
            LocalDate s = a.getFromDate().isBefore(start)
                    ? start : a.getFromDate();
            LocalDate e = a.getToDate().isAfter(end)
                    ? end : a.getToDate();
            absentDays += ChronoUnit.DAYS.between(s, e) + 1;
        }

        return absentDays * pricing.getDailyFoodRate();
    }

    // ============================================================
    // UTILITY SPLIT
    // ============================================================
    public double calculateUtilityShare(Tenant tenant, String billingMonth) {

        if (tenant.getTenantType() == Tenant.TenantType.DAILY)
            return 0.0;

        Long roomId;

        if (tenant.getBed() != null
                && tenant.getBed().getRoom() != null) {
            roomId = tenant.getBed().getRoom().getId();
        } else if (tenant.getLastRoomId() != null) {
            roomId = tenant.getLastRoomId();
        } else {
            return 0.0;
        }

        Room room = roomRepository.findById(roomId).orElse(null);
        if (room == null)
            return 0.0;

        List<UtilityBill> bills = utilityBillRepository
                .findByRoomIdAndBillingMonth(roomId, billingMonth);

        if (bills.isEmpty())
            return 0.0;

        double total = bills.stream()
                .mapToDouble(UtilityBill::getTotalAmount).sum();

        YearMonth ym = YearMonth.parse(billingMonth);
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();

        List<Tenant> tenants = tenantRepository
                .findTenantsStayedInMonth(room.getId(), start, end)
                .stream()
                .filter(t -> t.getTenantType() == Tenant.TenantType.MONTHLY)
                .toList();

        int totalStayDays = 0;
        int tenantStayDays = 0;

        for (Tenant t : tenants) {
            LocalDate s = t.getJoinDate().isAfter(start)
                    ? t.getJoinDate() : start;
            LocalDate e = (t.getExitDate() != null
                    && t.getExitDate().isBefore(end))
                    ? t.getExitDate() : end;
            int stayDays = Math.max(0,
                    (int) ChronoUnit.DAYS.between(s, e) + 1);
            totalStayDays += stayDays;
            if (t.getId().equals(tenant.getId()))
                tenantStayDays = stayDays;
        }

        if (totalStayDays == 0)
            return 0.0;

        return round((total / totalStayDays) * tenantStayDays);
    }

    // ============================================================
    // RECALCULATE NORMAL RENT
    // ============================================================
    public void recalculateIfPending(Long tenantId, String month) {

        Rent rent = rentRepository
                .findByTenantIdAndBillingMonth(tenantId, month)
                .orElse(null);

        if (rent == null
                || rent.getRentType() != RentType.NORMAL
                || rent.getStatus() != Rent.RentStatus.PENDING)
            return;

        Tenant tenant = rent.getTenant();

        double deduction = calculateFoodDeduction(tenantId, month);

        YearMonth ym = YearMonth.parse(month);
        YearMonth prev = ym.minusMonths(1);

        double utility = calculateUtilityShare(tenant, prev.toString());

        double total = rent.getBaseRent() + rent.getFoodCharges()
                - deduction + utility;

        rent.setFoodDeduction(round(deduction));
        rent.setUtilityCharges(round(utility));
        rent.setTotalAmount(round(total));

        rentRepository.save(rent);
    }
}