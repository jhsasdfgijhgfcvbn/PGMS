package com.example.PGMS.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class NotificationSummaryDTO {

    private long unreadCount;
    private List<NotificationResponseDTO> notifications;
}