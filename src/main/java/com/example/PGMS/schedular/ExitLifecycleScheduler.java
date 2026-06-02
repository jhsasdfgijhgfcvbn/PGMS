package com.example.PGMS.schedular;

import java.time.LocalDate;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.example.PGMS.model.Tenant;
import com.example.PGMS.model.Tenant.TenantStatus;
import com.example.PGMS.repository.TenantRepository;
import com.example.PGMS.service.NotificationService;

@Component
public class ExitLifecycleScheduler {

    private static final Logger log = LoggerFactory
            .getLogger(ExitLifecycleScheduler.class);

    private final TenantRepository tenantRepository;
    private final NotificationService notificationService;

    public ExitLifecycleScheduler(TenantRepository tenantRepository,  NotificationService notificationService) {
        this.tenantRepository = tenantRepository;
        this.notificationService = notificationService;
    }

    // runs every day at 1:00 AM
    @Scheduled(cron = "0 0 1 * * ?", zone = "Asia/Kolkata")
    @Transactional
    public void moveNoticeToPendingSettlement() {

        LocalDate today = LocalDate.now();

        log.info("ExitLifecycleScheduler triggered on {}", today);

        List<Tenant> tenants = tenantRepository
                .findByStatus(TenantStatus.NOTICE_PERIOD);

        int count = 0;

        for (Tenant tenant : tenants) {

            if (tenant.getExitDate() != null
                    && !tenant.getExitDate().isAfter(today)) {

                tenant.setStatus(TenantStatus.EXIT_PENDING_SETTLEMENT);
                tenantRepository.save(tenant);
                notificationService.notifyExitMovedToSettlement(
                	    tenant.getUser().getId(),
                	    tenant.getId()
                	);

                log.info("Tenant {} moved to EXIT_PENDING_SETTLEMENT",
                        tenant.getId());
                count++;
            }
        }

        log.info("ExitLifecycleScheduler completed — {} tenants moved", count);
    }
}