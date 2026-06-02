package com.example.PGMS.service;

import java.time.YearMonth;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.PGMS.dto.UtilityResponseDTO;
import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.exception.ResourceNotFoundException;
import com.example.PGMS.model.Rent;
import com.example.PGMS.model.Rent.RentType;
import com.example.PGMS.model.Room;
import com.example.PGMS.model.Tenant;
import com.example.PGMS.model.Tenant.TenantStatus;
import com.example.PGMS.model.Tenant.TenantType;
import com.example.PGMS.model.UtilityBill;
import com.example.PGMS.model.UtilityBill.UtilityType;
import com.example.PGMS.repository.RentRepository;
import com.example.PGMS.repository.RoomRepository;
import com.example.PGMS.repository.SystemAlertRepository;
import com.example.PGMS.repository.TenantRepository;
import com.example.PGMS.repository.UtilityBillRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class UtilityBillService {

    private final UtilityBillRepository utilityBillRepository;
    private final RoomRepository roomRepository;
    private final SystemAlertRepository systemAlertRepository;
    private final RentRepository rentRepository;
    private final TenantRepository tenantRepository;
    private final RentCalculationService rentCalculationService;

    public UtilityBillService(
            UtilityBillRepository utilityBillRepository,
            RoomRepository roomRepository,
            SystemAlertRepository systemAlertRepository,
            RentRepository rentRepository,
            TenantRepository tenantRepository,
            RentCalculationService rentCalculationService) {

        this.utilityBillRepository = utilityBillRepository;
        this.roomRepository = roomRepository;
        this.systemAlertRepository = systemAlertRepository;
        this.rentRepository = rentRepository;
        this.tenantRepository = tenantRepository;
        this.rentCalculationService = rentCalculationService;
    }

    public UtilityBill addUtilityBill(Long roomId, String billingMonth, UtilityType utilityType,
            int unitsConsumed, int pricePerUnit) {

        YearMonth billMonth = YearMonth.parse(billingMonth);
        YearMonth currentMonth = YearMonth.now();
        YearMonth previousMonth = currentMonth.minusMonths(1);

        // only previous month allowed
        if (!billMonth.equals(previousMonth)) {
            throw new InvalidOperationException(
                    "Utility bill can only be added for previous month: " + previousMonth);
        }

        // only before or on 5th
        int today = java.time.LocalDate.now().getDayOfMonth();
        if (today > 5) {
            throw new InvalidOperationException("Utility bill entry closed after 5th of the month");
        }

        if (utilityBillRepository.existsByRoomIdAndBillingMonthAndUtilityType(
                roomId, billingMonth, utilityType)) {
            throw new InvalidOperationException(
                    "Utility bill already added for this room and month");
        }

        if (unitsConsumed <= 0 || pricePerUnit <= 0) {
            throw new InvalidOperationException("Invalid utility values");
        }

        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found"));

        double totalAmount = unitsConsumed * pricePerUnit;

        UtilityBill bill = new UtilityBill();
        bill.setRoom(room);
        bill.setBillingMonth(billingMonth);
        bill.setUtilityType(utilityType);
        bill.setUnitsConsumed(unitsConsumed);
        bill.setPricePerUnit(pricePerUnit);
        bill.setTotalAmount(rentCalculationService.round(totalAmount));

        UtilityBill saved = utilityBillRepository.save(bill);

        // resolve system alert if any
        systemAlertRepository.markResolved(roomId, billingMonth);

        // recalculate pending normal rents for this room + month
        recalculatePendingRentsForRoom(roomId, billingMonth);

        // recalculate final settlements for exited tenants in this room + month
        recalculateExitedTenantSettlements(roomId, billingMonth);

        return saved;
    }

    // ============================================================
    // RECALCULATE PENDING NORMAL RENTS WHEN UTILITY BILL ADDED
    // ============================================================
    private void recalculatePendingRentsForRoom(Long roomId, String billingMonth) {

        // utility added is for previousMonth, current month rents use it
        // billingMonth here is previousMonth (e.g. 2025-04)
        // rents that used previousMonth utility are current month rents (2025-05)
        YearMonth utilityMonth = YearMonth.parse(billingMonth);
        String rentMonth = utilityMonth.plusMonths(1).toString();

        List<Tenant> tenants = tenantRepository.findTenantsInRoom(roomId);

        for (Tenant tenant : tenants) {

            // only monthly tenants have utility in rent
            if (tenant.getTenantType() != TenantType.MONTHLY)
                continue;

            rentCalculationService.recalculateIfPending(tenant.getId(), rentMonth);
        }
    }

    // ============================================================
    // RECALCULATE FINAL SETTLEMENT FOR EXITED TENANTS
    // ============================================================
    private void recalculateExitedTenantSettlements(Long roomId, String billingMonth) {

        List<Tenant> exitedTenants = tenantRepository
            .findByStatusAndLastRoomIdAndTenantType(
                TenantStatus.EXIT_WITH_DUES,
                roomId,
                TenantType.MONTHLY
            );

        for (Tenant tenant : exitedTenants) {

            Rent settlement = rentRepository
                .findByTenantIdAndBillingMonthAndRentType(
                    tenant.getId(), billingMonth, RentType.FINAL_SETTLEMENT)
                .orElse(null);

            if (settlement == null || settlement.getUtilityCharges() != 0)
                continue;

            double utility = rentCalculationService.calculateUtilityShare(tenant, billingMonth);
            if (utility == 0) continue;

            double newTotal = settlement.getTotalAmount() + utility;
            settlement.setUtilityCharges(rentCalculationService.round(utility));
            settlement.setTotalAmount(rentCalculationService.round(newTotal));

            if (settlement.getStatus() == Rent.RentStatus.PAID && newTotal > 0)
                settlement.setStatus(Rent.RentStatus.PENDING);

            rentRepository.save(settlement);
        }
    }

    public List<UtilityResponseDTO> getUtilityBillsForRoom(Long roomId, String billingMonth) {

        List<UtilityBill> bills = utilityBillRepository.findByRoomIdAndBillingMonth(roomId, billingMonth);

        return bills.stream().map(u -> {
            UtilityResponseDTO dto = new UtilityResponseDTO();
            dto.setUtilityType(u.getUtilityType().name());
            dto.setUnitsConsumed(u.getUnitsConsumed());
            dto.setPricePerUnit(u.getPricePerUnit());
            return dto;
        }).toList();
    }
}