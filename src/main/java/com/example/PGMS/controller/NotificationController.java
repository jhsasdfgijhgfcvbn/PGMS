package com.example.PGMS.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.PGMS.dto.NotificationResponseDTO;
import com.example.PGMS.dto.NotificationSummaryDTO;
import com.example.PGMS.security.LoggedInUserProvider;
import com.example.PGMS.service.NotificationService;

@RestController
@RequestMapping("/api/notifications")
@PreAuthorize("isAuthenticated()")
public class NotificationController {

	private final NotificationService notificationService;
	private final LoggedInUserProvider loggedInUserProvider;

	public NotificationController(NotificationService notificationService, LoggedInUserProvider loggedInUserProvider) {
		this.notificationService = notificationService;
		this.loggedInUserProvider = loggedInUserProvider;
	}

	/**
	 * GET /api/notifications/summary Bell icon — unread count + latest 20
	 * notifications
	 */
	@GetMapping("/summary")
	public NotificationSummaryDTO getSummary() {
		Long userId = loggedInUserProvider.getUserId();
		return notificationService.getSummary(userId);
	}

	/**
	 * GET /api/notifications?page=0 Full paginated notification list
	 */
	@GetMapping
	public List<NotificationResponseDTO> getAll(@RequestParam(defaultValue = "0") int page) {
		Long userId = loggedInUserProvider.getUserId();
		return notificationService.getAll(userId, page);
	}

	/**
	 * GET /api/notifications/unread Only unread notifications
	 */
	@GetMapping("/unread")
	public List<NotificationResponseDTO> getUnread() {
		Long userId = loggedInUserProvider.getUserId();
		return notificationService.getUnread(userId);
	}

	/**
	 * PUT /api/notifications/read-all Mark all notifications as read
	 */
	@PutMapping("/read-all")
	public void markAllRead() {
		Long userId = loggedInUserProvider.getUserId();
		notificationService.markAllRead(userId);
	}

	/**
	 * PUT /api/notifications/{id}/read Mark a single notification as read
	 */
	@PutMapping("/{id}/read")
	public void markOneRead(@PathVariable Long id) {
		Long userId = loggedInUserProvider.getUserId();
		notificationService.markOneRead(id, userId);
	}
}