package com.example.PGMS.dto;

import com.example.PGMS.model.Tenant.TenantType;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateTenantAccountRequestDTO {

	@NotBlank
	private String username;

	@NotBlank
	@Size(min = 8)
	private String password;

	@NotBlank
	@Email
	private String email;

	@NotBlank
	private String tenantName;

	@Pattern(regexp = "^[0-9]{10}$")
	@NotBlank
	private String phone;

	@Positive
	private Double advanceAmount;

	@NotNull
	private TenantType tenantType;
}
