package com.example.PGMS.repository;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import com.example.PGMS.model.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // All notifications for a user, newest first (paginated)
    List<Notification> findByRecipientUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    // All unread for a user
    List<Notification> findByRecipientUserIdAndIsReadFalseOrderByCreatedAtDesc(Long userId);

    // Unread count
    long countByRecipientUserIdAndIsReadFalse(Long userId);

    // Mark all read for a user
    @Modifying
    @Query("UPDATE Notification n SET n.isRead = true WHERE n.recipientUserId = :userId AND n.isRead = false")
    void markAllReadByUserId(Long userId);

    // Mark one read
    @Modifying
    @Query("UPDATE Notification n SET n.isRead = true WHERE n.id = :id AND n.recipientUserId = :userId")
    void markOneRead(Long id, Long userId);
}