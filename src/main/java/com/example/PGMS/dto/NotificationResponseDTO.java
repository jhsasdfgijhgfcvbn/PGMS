package com.example.PGMS.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class NotificationResponseDTO {

    private Long id;
    private String type;
    private String title;
    private String message;
    private boolean read;
    private LocalDateTime createdAt;
    private Long relatedEntityId;
    private String relatedEntityType;
}