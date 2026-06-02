package com.example.PGMS.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TenantResponseDTO {
	private Long id;
    private String name;
    private String phone;
    private String status;
    private String joinDate;
    private String bedNumber;
    private String roomNumber;
    private Integer sharingCapacity;
    private String tenantType;
}
