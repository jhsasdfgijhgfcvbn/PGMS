package com.example.PGMS.service;

import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.exception.ResourceNotFoundException;
import com.example.PGMS.model.Tenant;
import com.example.PGMS.model.User;
import com.example.PGMS.model.User.Role;
import com.example.PGMS.model.WardenProfile;
import com.example.PGMS.repository.TenantRepository;
import com.example.PGMS.repository.UserRepository;
import com.example.PGMS.repository.WardenProfileRepository;

import jakarta.transaction.Transactional;

@Service
@Transactional
public class UserService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final TenantRepository tenantRepository;
	private final WardenProfileRepository wardenProfileRepository;


	public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder,TenantRepository tenantRepository,WardenProfileRepository wardenProfileRepository) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.tenantRepository = tenantRepository;
		this.wardenProfileRepository = wardenProfileRepository;

	}

	public User createUser(User user) {
		return userRepository.save(user);
	}

	public Optional<User> findByUsername(String username) {
		return userRepository.findByUsername(username);
	}

	public User findById(Long userId) {
		return userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
	}
	
	public String getTenantType(User user) {
	    if (user.getRole() != Role.TENANT) return null;
	    return tenantRepository.findByUserId(user.getId())
	            .map(t -> t.getTenantType().name())
	            .orElse(null);
	}

	private void validatePasswordStrength(String password) {

	    if (password == null || password.length() < 8) {
	        throw new InvalidOperationException(
	            "Password must be at least 8 characters long"
	        );
	    }

	    if (!password.matches(".*[A-Z].*")) {
	        throw new InvalidOperationException(
	            "Password must contain at least one uppercase letter"
	        );
	    }

	    if (!password.matches(".*\\d.*")) {
	        throw new InvalidOperationException(
	            "Password must contain at least one number"
	        );
	    }
	}


	
	public void changePassword(
	        Long userId,
	        String oldPassword,
	        String newPassword) {

	    User user = userRepository.findById(userId)
	            .orElseThrow(() ->
	                new ResourceNotFoundException("User not found"));

	    if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
	        throw new InvalidOperationException("Old password incorrect");
	    }
	    

	    validatePasswordStrength(newPassword);
	    user.setPassword(passwordEncoder.encode(newPassword));
	    user.setFirstLogin(false);

	    userRepository.save(user);
	}
	
	public String getDisplayName(User user) {

	    if (user.getRole().name().equals("TENANT")) {
	        return tenantRepository.findByUserId(user.getId())
	                .map(Tenant::getName)
	                .orElse("Tenant");
	    }

	    if (user.getRole().name().equals("WARDEN")) {
	        return wardenProfileRepository.findByUserId(user.getId())
	                .map(WardenProfile::getName)
	                .orElse("Warden");
	    }

	    if (user.getRole().name().equals("OWNER")) {
	        return "Owner"; // or later fetch from owner table
	    }

	    return "User";
	}

	public void checkTenantNotExited(User user) {
	    tenantRepository.findByUserId(user.getId()).ifPresent(tenant -> {
	        if (tenant.getStatus() == Tenant.TenantStatus.EXITED) {
	            throw new InvalidOperationException(
	                "Your account has been deactivated. Please contact the management."
	            );
	        }
	    });
	}

}
