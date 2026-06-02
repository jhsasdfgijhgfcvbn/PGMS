package com.example.PGMS.dto;

import java.time.LocalDate;
import lombok.Data;

@Data
public class ProfileResponseDTO {
	
	private String username;

	private String name;
	private String role;

	// Only for TENANT & WARDEN
	private String status;

	// Only for TENANT
	private LocalDate joinedDate;

	private String email;
	private String phone;
	private String profileImage;
}
