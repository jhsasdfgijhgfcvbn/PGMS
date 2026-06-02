package com.example.PGMS.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    // ─────────────────────────────────────────────────
    // CORE SEND (async so it never blocks the request)
    // ─────────────────────────────────────────────────

    @Async
    public void sendHtml(String toEmail, String subject, String htmlBody) {
        try {
            MimeMessage mime = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mime, "UTF-8");
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(htmlBody, true); // true = HTML
            mailSender.send(mime);
            log.info("Email sent to {} — {}", toEmail, subject);
        } catch (Exception e) {
            log.error("Failed to send email to {} — {}", toEmail, e.getMessage());
            // Never throw — email failure must NOT break the main flow
        }
    }

    @Async
    public void sendPlain(String toEmail, String subject, String body) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setTo(toEmail);
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
            log.info("Email sent to {} — {}", toEmail, subject);
        } catch (Exception e) {
            log.error("Failed to send email to {} — {}", toEmail, e.getMessage());
        }
    }

    // ─────────────────────────────────────────────────
    // PAYMENT
    // ─────────────────────────────────────────────────

    public void sendPaymentApproved(String toEmail, String tenantName, String billingMonth, double amount) {
        String subject = "✅ Payment Confirmed — " + billingMonth;
        String body = buildHtml(
            "Payment Confirmed",
            "Hi " + tenantName + ",",
            "Your rent payment of <strong>₹" + String.format("%.0f", amount) + "</strong> " +
            "for <strong>" + billingMonth + "</strong> has been <strong>approved</strong>.",
            "No further action needed.",
            "#22c55e"
        );
        sendHtml(toEmail, subject, body);
    }

    public void sendPaymentRejected(String toEmail, String tenantName, String billingMonth) {
        String subject = "❌ Payment Rejected — " + billingMonth;
        String body = buildHtml(
            "Payment Rejected",
            "Hi " + tenantName + ",",
            "Your rent payment for <strong>" + billingMonth + "</strong> was <strong>rejected</strong>.",
            "Please re-upload a valid payment proof through the app.",
            "#ef4444"
        );
        sendHtml(toEmail, subject, body);
    }

    public void sendRefundProcessed(String toEmail, String tenantName, String billingMonth) {
        String subject = "💰 Refund Processed — " + billingMonth;
        String body = buildHtml(
            "Refund Processed",
            "Hi " + tenantName + ",",
            "Your refund for <strong>" + billingMonth + "</strong> has been processed.",
            "Please check your bank account or UPI within 2–3 business days.",
            "#3b82f6"
        );
        sendHtml(toEmail, subject, body);
    }

    // ─────────────────────────────────────────────────
    // FINAL SETTLEMENT
    // ─────────────────────────────────────────────────

    public void sendFinalSettlementApproved(String toEmail, String tenantName, String billingMonth) {
        String subject = "✅ Final Settlement Approved — " + billingMonth;
        String body = buildHtml(
            "Final Settlement Approved",
            "Hi " + tenantName + ",",
            "Your final settlement for <strong>" + billingMonth + "</strong> has been approved.",
            "Your refundable advance will be processed shortly.",
            "#22c55e"
        );
        sendHtml(toEmail, subject, body);
    }

    public void sendFinalSettlementRejected(String toEmail, String tenantName, String billingMonth) {
        String subject = "❌ Final Settlement Rejected — " + billingMonth;
        String body = buildHtml(
            "Final Settlement Rejected",
            "Hi " + tenantName + ",",
            "Your final settlement for <strong>" + billingMonth + "</strong> was rejected.",
            "Please re-submit your payment proof through the app.",
            "#ef4444"
        );
        sendHtml(toEmail, subject, body);
    }

    // ─────────────────────────────────────────────────
    // ABSENCE
    // ─────────────────────────────────────────────────

    public void sendAbsenceApproved(String toEmail, String tenantName, String fromDate, String toDate, int days) {
        String subject = "✅ Absence Approved (" + fromDate + " to " + toDate + ")";
        String body = buildHtml(
            "Absence Approved",
            "Hi " + tenantName + ",",
            "Your absence from <strong>" + fromDate + "</strong> to <strong>" + toDate +
            "</strong> (" + days + " days) has been approved.",
            "Food charges for these days will be deducted from your next rent.",
            "#22c55e"
        );
        sendHtml(toEmail, subject, body);
    }

    public void sendAbsenceRejected(String toEmail, String tenantName, String fromDate, String toDate, String reason) {
        String subject = "❌ Absence Rejected (" + fromDate + " to " + toDate + ")";
        String body = buildHtml(
            "Absence Rejected",
            "Hi " + tenantName + ",",
            "Your absence from <strong>" + fromDate + "</strong> to <strong>" + toDate + "</strong> was rejected.",
            "Reason: " + reason,
            "#ef4444"
        );
        sendHtml(toEmail, subject, body);
    }

    // ─────────────────────────────────────────────────
    // COMPLAINT
    // ─────────────────────────────────────────────────

    public void sendComplaintUpdated(String toEmail, String tenantName, String status, String note) {
        String subject = "🔔 Complaint Update — " + status;
        String body = buildHtml(
            "Complaint Status Updated",
            "Hi " + tenantName + ",",
            "Your complaint status has been updated to <strong>" + status + "</strong>.",
            "Note from warden: " + note,
            "#f59e0b"
        );
        sendHtml(toEmail, subject, body);
    }

    // ─────────────────────────────────────────────────
    // RENT GENERATED
    // ─────────────────────────────────────────────────

    public void sendRentGenerated(String toEmail, String tenantName, String billingMonth, double amount) {
        String subject = "📄 Rent Generated — " + billingMonth;
        String body = buildHtml(
            "Rent Generated for " + billingMonth,
            "Hi " + tenantName + ",",
            "Your rent for <strong>" + billingMonth + "</strong> has been generated. " +
            "Amount due: <strong>₹" + String.format("%.0f", amount) + "</strong>.",
            "Please upload your payment proof before the due date to avoid late fees.",
            "#6366f1"
        );
        sendHtml(toEmail, subject, body);
    }

    // ─────────────────────────────────────────────────
    // EXIT
    // ─────────────────────────────────────────────────

    public void sendExitNoticeRegistered(String toEmail, String tenantName, String exitDate) {
        String subject = "📋 Exit Notice Registered";
        String body = buildHtml(
            "Exit Notice Registered",
            "Hi " + tenantName + ",",
            "Your exit notice has been registered. Your exit date is <strong>" + exitDate + "</strong>.",
            "Please clear all dues before your exit date. Contact the warden for final settlement.",
            "#f59e0b"
        );
        sendHtml(toEmail, subject, body);
    }

    public void sendExitFinalized(String toEmail, String tenantName) {
        String subject = "🏁 Exit Finalized";
        String body = buildHtml(
            "Exit Finalized",
            "Hi " + tenantName + ",",
            "Your exit from the PG has been finalized by the warden.",
            "Thank you for staying with us. We wish you all the best!",
            "#6366f1"
        );
        sendHtml(toEmail, subject, body);
    }

    // ─────────────────────────────────────────────────
    // PRICING REMINDER (to Owner)
    // ─────────────────────────────────────────────────

    public void sendPricingConfigReminder(String ownerEmail, String billingMonth) {
        String subject = "⚠️ Action Required — Add Pricing Config for " + billingMonth;
        String body = buildHtml(
            "Pricing Config Reminder",
            "Hi Owner,",
            "Pricing configuration for <strong>" + billingMonth + "</strong> has not been set yet.",
            "Please log in and add the pricing config before the 5th to avoid auto-generation with previous month rates.",
            "#f59e0b"
        );
        sendHtml(ownerEmail, subject, body);
    }

    // ─────────────────────────────────────────────────
    // UTILITY BILL REMINDER (to Warden)
    // ─────────────────────────────────────────────────

    public void sendUtilityBillReminder(String wardenEmail, String wardenName, String billingMonth) {
        String subject = "⚠️ Action Required — Add Utility Bills for " + billingMonth;
        String body = buildHtml(
            "Utility Bill Reminder",
            "Hi " + wardenName + ",",
            "Utility bills for <strong>" + billingMonth + "</strong> have not been added yet.",
            "Please add electricity, water, and gas bills before the 5th. After 5th, the window closes and rents will be generated without utility charges.",
            "#f59e0b"
        );
        sendHtml(wardenEmail, subject, body);
    }

    // ─────────────────────────────────────────────────
    // PAYMENT PROOF SUBMITTED (to Owner)
    // ─────────────────────────────────────────────────

    public void sendPaymentProofSubmitted(String ownerEmail, String tenantName, String billingMonth) {
        String subject = "📎 Payment Proof Submitted — " + tenantName;
        String body = buildHtml(
            "Payment Proof Submitted",
            "Hi Owner,",
            "<strong>" + tenantName + "</strong> has uploaded payment proof for <strong>" + billingMonth + "</strong>.",
            "Please log in to review and confirm or reject the payment.",
            "#3b82f6"
        );
        sendHtml(ownerEmail, subject, body);
    }

    // ─────────────────────────────────────────────────
    // BED CHANGE
    // ─────────────────────────────────────────────────

    public void sendBedChangeApproved(String toEmail, String tenantName, String effectiveMonth) {
        String subject = "✅ Bed Change Approved — Effective " + effectiveMonth;
        String body = buildHtml(
            "Bed Change Approved",
            "Hi " + tenantName + ",",
            "Your bed change request has been approved.",
            "It will be effective from <strong>" + effectiveMonth + "</strong>. You will be notified once the change is executed.",
            "#22c55e"
        );
        sendHtml(toEmail, subject, body);
    }
    
    public void sendBedChangeRejected(String toEmail, String tenantName, String reason) {
        String subject = "❌ Bed Change Request Rejected";
        String body = buildHtml(
            "Bed Change Rejected",
            "Hi " + tenantName + ",",
            "Your bed change request has been <strong>rejected</strong>.",
            "Reason: <strong>" + reason + "</strong><br><br>" +
            "You may submit a new request through the app if needed.",
            "#ef4444"
        );
        sendHtml(toEmail, subject, body);
    }

    public void sendBedChangeExecuted(String toEmail, String tenantName, String newBed, String newRoom) {
        String subject = "🛏️ Bed Change Completed";
        String body = buildHtml(
            "Bed Change Completed",
            "Hi " + tenantName + ",",
            "You have been moved to <strong>Bed " + newBed + "</strong> in <strong>Room " + newRoom + "</strong>.",
            "Please update your belongings accordingly. Contact the warden if you face any issues.",
            "#22c55e"
        );
        sendHtml(toEmail, subject, body);
    }

    // ─────────────────────────────────────────────────
    // FIRST LOGIN / ACCOUNT CREATED
    // ─────────────────────────────────────────────────

    public void sendAccountCreated(String toEmail, String name, String username, String tempPassword) {
        String subject = "🏠 Welcome to PG Management System";
        String body = buildHtml(
            "Welcome to PGMS!",
            "Hi " + name + ",",
            "Your account has been created. Use the credentials below to log in:<br><br>" +
            "<strong>Username:</strong> " + username + "<br>" +
            "<strong>Temporary Password:</strong> " + tempPassword,
            "You will be prompted to change your password on first login. Keep your credentials safe.",
            "#6366f1"
        );
        sendHtml(toEmail, subject, body);
    }

    // ─────────────────────────────────────────────────
    // HTML TEMPLATE BUILDER
    // ─────────────────────────────────────────────────

    private String buildHtml(String heading, String greeting, String mainContent,
                              String footer, String accentColor) {
        return """
            <!DOCTYPE html>
            <html>
            <body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f3f4f6;">
              <table width="100%%" cellpadding="0" cellspacing="0">
                <tr><td align="center" style="padding:32px 16px;">
                  <table width="560" cellpadding="0" cellspacing="0"
                         style="background:#ffffff;border-radius:12px;overflow:hidden;
                                box-shadow:0 2px 8px rgba(0,0,0,0.08);">

                    <!-- Header -->
                    <tr>
                      <td style="background:%s;padding:24px 32px;">
                        <h2 style="margin:0;color:#ffffff;font-size:20px;">%s</h2>
                        <p style="margin:4px 0 0;color:rgba(255,255,255,0.85);font-size:13px;">
                          PG Management System
                        </p>
                      </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                      <td style="padding:32px;">
                        <p style="margin:0 0 16px;color:#374151;font-size:15px;">%s</p>
                        <p style="margin:0 0 24px;color:#374151;font-size:15px;line-height:1.6;">
                          %s
                        </p>
                        <hr style="border:none;border-top:1px solid #e5e7eb;margin:0 0 24px;">
                        <p style="margin:0;color:#6b7280;font-size:13px;">%s</p>
                      </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                      <td style="background:#f9fafb;padding:16px 32px;text-align:center;">
                        <p style="margin:0;color:#9ca3af;font-size:12px;">
                          This is an automated message from PG Management System.<br>
                          Please do not reply to this email.
                        </p>
                      </td>
                    </tr>

                  </table>
                </td></tr>
              </table>
            </body>
            </html>
            """.formatted(accentColor, heading, greeting, mainContent, footer);
    }
}