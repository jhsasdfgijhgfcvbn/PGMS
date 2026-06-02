package com.example.PGMS.schedular;

import java.time.YearMonth;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.example.PGMS.model.Bed.BedStatus;
import com.example.PGMS.model.BedChangeRequest;
import com.example.PGMS.repository.BedChangeRequestRepository;
import com.example.PGMS.repository.BedRepository;
import com.example.PGMS.service.NotificationService;

@Component
public class BedReservationCleanupScheduler {

    private static final Logger log = LoggerFactory
            .getLogger(BedReservationCleanupScheduler.class);

    private final BedChangeRequestRepository requestRepository;
    private final BedRepository bedRepository;
    private final NotificationService notificationService;

    public BedReservationCleanupScheduler(
            BedChangeRequestRepository requestRepository,
            BedRepository bedRepository,
            NotificationService notificationService) {
        this.requestRepository = requestRepository;
        this.bedRepository = bedRepository;
        this.notificationService = notificationService;
    }

    // runs on 2nd of every month at 2:00 AM
    // by this time BedChangeScheduler on 1st has already run
    // anything still APPROVED + past effectiveMonth is truly stale
    @Scheduled(cron = "0 0 2 2 * ?", zone = "Asia/Kolkata")
    @Transactional
    public void releaseStaleReservations() {

        YearMonth currentMonth = YearMonth.now();

        log.info("BedReservationCleanupScheduler triggered for month: {}",
                currentMonth);

        List<BedChangeRequest> staleRequests = requestRepository
                .findApprovedBeforeMonth(currentMonth);

        if (staleRequests.isEmpty()) {
            log.info("No stale reservations found");
            return;
        }

        for (BedChangeRequest req : staleRequests) {

            if (req.getApprovedBedId() == null) {
                req.setStatus(BedChangeRequest.Status.CANCELLED);
                requestRepository.save(req);
                continue;
            }

            bedRepository.findById(req.getApprovedBedId()).ifPresent(bed -> {
                if (bed.getStatus() == BedStatus.RESERVED) {
                    bed.setStatus(BedStatus.AVAILABLE);
                    bedRepository.save(bed);
                    log.info("Released stale reserved bed {} for request {}",
                            bed.getId(), req.getId());
                }
            });

           
            req.setStatus(BedChangeRequest.Status.CANCELLED);
            requestRepository.save(req);
            
            notificationService.notifyBedReservationCancelled(
            	    req.getTenant().getUser().getId(), req.getId()
            	);

            log.info("Cancelled stale bed change request {}", req.getId());
        }
    }
}