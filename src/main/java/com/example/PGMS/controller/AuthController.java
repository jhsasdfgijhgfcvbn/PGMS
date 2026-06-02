package com.example.PGMS.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.PGMS.dto.ChangePasswordDTO;
import com.example.PGMS.dto.LoginRequestDTO;
import com.example.PGMS.dto.LoginResponseDTO;
import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.model.User;
import com.example.PGMS.security.JwtUtil;
import com.example.PGMS.security.LoggedInUserProvider;
import com.example.PGMS.service.UserService;

import jakarta.validation.Valid;

@RestController
@Validated
@RequestMapping("/api/auth")
public class AuthController {

	private final UserService userService;
	private final JwtUtil jwtUtil;
	private final PasswordEncoder passwordEncoder;
	private final LoggedInUserProvider loggedInUserProvider;

	public AuthController(UserService userService, JwtUtil jwtUtil, PasswordEncoder passwordEncoder, LoggedInUserProvider loggedInUserProvider) {
		this.userService = userService;
		this.jwtUtil = jwtUtil;
		this.passwordEncoder = passwordEncoder;
		this.loggedInUserProvider = loggedInUserProvider;
	}

	@PostMapping("/login")
	public ResponseEntity<LoginResponseDTO> login(@Valid @RequestBody LoginRequestDTO request) {

		User user = userService.findByUsername(request.getUsername())
				.orElseThrow(() -> new InvalidOperationException("Invalid username or password"));

		if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {

			throw new InvalidOperationException("Invalid username or password");
		}
		
		if (user.getRole() == User.Role.TENANT) {
		    userService.checkTenantNotExited(user);
		}

		String token = jwtUtil.generateToken(user);
		
		String name = userService.getDisplayName(user);
		
		String tenantType = userService.getTenantType(user);

		LoginResponseDTO response = new LoginResponseDTO(token, user.getRole().name(), user.isFirstLogin(), name, user.getProfileImage(), tenantType);

		return ResponseEntity.ok(response);
	}
	
	@PreAuthorize("isAuthenticated()")
	@PostMapping("/change-password")
	public void changePassword(@Valid @RequestBody ChangePasswordDTO request) {

	    Long userId = loggedInUserProvider.getUserId();
	    
	    if (!request.getNewPassword().equals(request.getConfirmPassword())) {
	        throw new InvalidOperationException("Passwords do not match");
	    }

	    userService.changePassword(
	            userId,
	            request.getOldPassword(),
	            request.getNewPassword()
	    );
	}



}
