package com.example.PGMS.dto;

import com.example.PGMS.model.WardenProfile.Status;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class CreateWardenRequestDTO {

	@NotBlank
	private String username;

	@NotBlank
	private String password;

	@NotBlank
	@Email
	private String email;

	@NotBlank
	private String name;

	@Pattern(regexp = "^[0-9]{10}$")
	private String phone;

	@NotNull
	private Status status;

}
