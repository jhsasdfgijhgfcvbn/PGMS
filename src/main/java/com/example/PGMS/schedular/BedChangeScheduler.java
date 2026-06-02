package com.example.PGMS.schedular;

import java.time.YearMonth;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.example.PGMS.model.BedChangeRequest;
import com.example.PGMS.model.SystemAlert;
import com.example.PGMS.model.User.Role;
import com.example.PGMS.repository.BedChangeRequestRepository;
import com.example.PGMS.repository.RentRepository;
import com.example.PGMS.repository.SystemAlertRepository;
import com.example.PGMS.repository.UserRepository;
import com.example.PGMS.service.NotificationService;
import com.example.PGMS.service.WardenService;

@Component
public class BedChangeScheduler {

    private static final Logger log = LoggerFactory.getLogger(BedChangeScheduler.class);

    private final BedChangeRequestRepository bedChangeRequestRepository;
    private final WardenService wardenService;
    private final RentRepository rentRepository;
    private final SystemAlertRepository systemAlertRepository;
    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public BedChangeScheduler(
            BedChangeRequestRepository bedChangeRequestRepository,
            WardenService wardenService,
            RentRepository rentRepository,
            SystemAlertRepository systemAlertRepository,
            NotificationService notificationService,
            UserRepository userRepository) {

        this.bedChangeRequestRepository = bedChangeRequestRepository;
        this.wardenService = wardenService;
        this.rentRepository = rentRepository;
        this.systemAlertRepository = systemAlertRepository;
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    // runs on 1st of every month at 1:15 AM
    @Scheduled(cron = "0 15 1 1 * ?", zone = "Asia/Kolkata")
    @Transactional
    public void processScheduledBedChanges() {

        YearMonth currentMonth = YearMonth.now();

        log.info("BedChangeScheduler triggered for month: {}", currentMonth);

        List<BedChangeRequest> requests = bedChangeRequestRepository
                .findByStatusAndEffectiveMonth(
                        BedChangeRequest.Status.APPROVED, currentMonth);

        if (requests.isEmpty()) {
            log.info("No approved bed change requests for {}", currentMonth);
            return;
        }

        for (BedChangeRequest req : requests) {

            try {
                // block if rent already generated for this month
                boolean rentGenerated = rentRepository.existsByTenantIdAndBillingMonth(
                        req.getTenant().getId(), currentMonth.toString());

                if (rentGenerated) {
                    log.warn("Skipping bed change for request {} — " +
                            "rent already generated for tenant {}",
                            req.getId(), req.getTenant().getId());

                    // alert warden
                    createAlert(req, currentMonth,
                            "Bed change skipped for tenant " +
                            req.getTenant().getName() +
                            " — rent already generated for " + currentMonth +
                            ". Manual action required");
                    
                    
                    continue;
                }

                wardenService.changeBed(
                        req.getTenant().getId(), req.getApprovedBedId());

                // mark completed after successful move
                req.setStatus(BedChangeRequest.Status.COMPLETED);
                bedChangeRequestRepository.save(req);

                log.info("Bed change completed for tenant {} request {}",
                        req.getTenant().getId(), req.getId());

            } catch (Exception e) {

                log.error("Bed change failed for request {} reason: {}",
                        req.getId(), e.getMessage());

                // alert warden for manual action
                createAlert(req, currentMonth,
                        "Bed change failed for tenant " +
                        req.getTenant().getName() +
                        " — reason: " + e.getMessage() +
                        ". Manual action required");
            }
        }
    }

    private void createAlert(BedChangeRequest req, YearMonth month, String message) {
    	 
        Long roomId = req.getTenant().getLastRoomId() != null
                ? req.getTenant().getLastRoomId()
                : (req.getTenant().getBed() != null
                        ? req.getTenant().getBed().getRoom().getId()
                        : null);
     
        if (roomId == null) return;
     
        if (!systemAlertRepository.existsByRoomIdAndMonth(roomId, month.toString())) {
     
            // Save system alert to DB (existing logic — unchanged)
            SystemAlert alert = new SystemAlert();
            alert.setMessage(message);
            alert.setMonth(month.toString());
            alert.setRoomId(roomId);
            systemAlertRepository.save(alert);
     
            // NEW: Also push notification to every active warden
            final Long finalRoomId = roomId;
            userRepository.findByRole(Role.WARDEN).forEach(w ->
                notificationService.notifySystemAlert(w.getId(), message, finalRoomId)
            );
        }
    }
}