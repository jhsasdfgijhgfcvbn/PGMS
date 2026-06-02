package com.example.PGMS.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LoginResponseDTO {
    private String token;
    private String role;
    private boolean firstLogin;
    private String name;
    private String profileImage;
    private String tenantType;
    
}
