package com.example.PGMS.schedular;

import java.time.YearMonth;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.example.PGMS.model.Notification.NotificationType;
import com.example.PGMS.model.User;
import com.example.PGMS.repository.PricingConfigRepository;
import com.example.PGMS.repository.UserRepository;
import com.example.PGMS.repository.WardenProfileRepository;
import com.example.PGMS.service.EmailService;
import com.example.PGMS.service.NotificationService;

@Component
public class ReminderScheduler {

    private static final Logger log = LoggerFactory.getLogger(ReminderScheduler.class);

    private final PricingConfigRepository pricingConfigRepository;
    private final UserRepository userRepository;
    private final WardenProfileRepository wardenProfileRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;

    public ReminderScheduler(
            PricingConfigRepository pricingConfigRepository,
            UserRepository userRepository,
            WardenProfileRepository wardenProfileRepository,
            NotificationService notificationService,
            EmailService emailService) {

        this.pricingConfigRepository = pricingConfigRepository;
        this.userRepository = userRepository;
        this.wardenProfileRepository = wardenProfileRepository;
        this.notificationService = notificationService;
        this.emailService = emailService;
    }

    // ─────────────────────────────────────────────────────────────
    // PRICING CONFIG REMINDER
    // Runs on 1st of every month at 9:00 AM
    // Notifies OWNER if pricing config for current month is missing
    // ─────────────────────────────────────────────────────────────
    @Scheduled(cron = "0 0 9 1 * ?", zone = "Asia/Kolkata")
    public void remindOwnerForPricingConfig() {

        String currentMonth = YearMonth.now().toString();

        log.info("ReminderScheduler: checking pricing config for {}", currentMonth);

        boolean exists = pricingConfigRepository.existsByBillingMonth(currentMonth);

        if (exists) {
            log.info("Pricing config already exists for {} — no reminder needed", currentMonth);
            return;
        }

        // Notify all OWNER users
        List<User> owners = userRepository.findByRole(User.Role.OWNER);

        for (User owner : owners) {
            // In-app notification
            notificationService.create(
                    owner.getId(),
                    NotificationType.PRICING_CONFIG_REMINDER,
                    "⚠️ Add Pricing Config for " + currentMonth,
                    "Pricing configuration for " + currentMonth + " is not set. " +
                    "Please add it before the 5th to avoid auto-generation with last month's rates.",
                    null, "PRICING"
            );

            // Email notification
            emailService.sendPricingConfigReminder(owner.getEmail(), currentMonth);

            log.info("Pricing config reminder sent to owner userId={}", owner.getId());
        }
    }

    // ─────────────────────────────────────────────────────────────
    // PRICING CONFIG FOLLOW-UP REMINDER
    // Runs on 3rd of every month at 9:00 AM (last chance reminder)
    // ─────────────────────────────────────────────────────────────
    @Scheduled(cron = "0 0 9 3 * ?", zone = "Asia/Kolkata")
    public void remindOwnerForPricingConfigFinal() {

        String currentMonth = YearMonth.now().toString();
        boolean exists = pricingConfigRepository.existsByBillingMonth(currentMonth);

        if (exists) return;

        List<User> owners = userRepository.findByRole(User.Role.OWNER);

        for (User owner : owners) {
            notificationService.create(
                    owner.getId(),
                    NotificationType.PRICING_CONFIG_REMINDER,
                    "🚨 Last Chance — Pricing Config for " + currentMonth,
                    "Pricing config for " + currentMonth + " is STILL not set. " +
                    "After the 5th, the system will auto-generate using last month's rates.",
                    null, "PRICING"
            );

            emailService.sendPricingConfigReminder(owner.getEmail(), currentMonth);
        }
    }

    // ─────────────────────────────────────────────────────────────
    // UTILITY BILL REMINDER
    // Runs on 1st of every month at 10:00 AM
    // Notifies WARDENS to add utility bills for previous month
    // ─────────────────────────────────────────────────────────────
    @Scheduled(cron = "0 0 10 1 * ?", zone = "Asia/Kolkata")
    public void remindWardenForUtilityBills() {

        // Utility bills are for PREVIOUS month
        String previousMonth = YearMonth.now().minusMonths(1).toString();

        log.info("ReminderScheduler: checking utility bills for {}", previousMonth);

        // Notify all active WARDEN users
        List<User> wardens = userRepository.findByRole(User.Role.WARDEN);

        for (User warden : wardens) {

            // In-app notification
            notificationService.create(
                    warden.getId(),
                    NotificationType.UTILITY_BILL_REMINDER,
                    "⚠️ Add Utility Bills for " + previousMonth,
                    "Please add electricity, water, and gas bills for " + previousMonth +
                    " before the 5th. After that the window closes and rents will be generated without utility charges.",
                    null, "UTILITY"
            );

            // Email notification — fetch warden name from profile
            wardenProfileRepository.findByUserId(warden.getId()).ifPresent(profile ->
                emailService.sendUtilityBillReminder(warden.getEmail(), profile.getName(), previousMonth)
            );

            log.info("Utility bill reminder sent to warden userId={}", warden.getId());
        }
    }

    // ─────────────────────────────────────────────────────────────
    // UTILITY BILL FOLLOW-UP REMINDER
    // Runs on 3rd of every month at 10:00 AM
    // ─────────────────────────────────────────────────────────────
    @Scheduled(cron = "0 0 10 3 * ?", zone = "Asia/Kolkata")
    public void remindWardenForUtilityBillsFinal() {

        String previousMonth = YearMonth.now().minusMonths(1).toString();

        List<User> wardens = userRepository.findByRole(User.Role.WARDEN);

        for (User warden : wardens) {

            notificationService.create(
                    warden.getId(),
                    NotificationType.UTILITY_BILL_REMINDER,
                    "🚨 Last Chance — Utility Bills for " + previousMonth,
                    "Utility bills for " + previousMonth + " are STILL missing. " +
                    "After the 5th, rents will be generated without utility charges.",
                    null, "UTILITY"
            );

            wardenProfileRepository.findByUserId(warden.getId()).ifPresent(profile ->
                emailService.sendUtilityBillReminder(warden.getEmail(), profile.getName(), previousMonth)
            );
        }
    }
}