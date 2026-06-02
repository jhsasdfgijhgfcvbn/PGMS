package com.example.PGMS.service;

import java.io.File;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.example.PGMS.dto.ProfileResponseDTO;
import com.example.PGMS.dto.UpdateProfileDTO;
import com.example.PGMS.exception.InvalidOperationException;
import com.example.PGMS.exception.ResourceNotFoundException;
import com.example.PGMS.model.Tenant;
import com.example.PGMS.model.User;
import com.example.PGMS.model.WardenProfile;
import com.example.PGMS.repository.TenantRepository;
import com.example.PGMS.repository.UserRepository;
import com.example.PGMS.repository.WardenProfileRepository;

@Service
public class ProfileService {

	private final UserRepository userRepository;
	private final TenantRepository tenantRepository;
	private final WardenProfileRepository wardenRepository;

	public ProfileService(UserRepository userRepository, TenantRepository tenantRepository,
			WardenProfileRepository wardenRepository) {
		this.userRepository = userRepository;
		this.tenantRepository = tenantRepository;
		this.wardenRepository = wardenRepository;
	}

	public ProfileResponseDTO getProfile(Long userId) {

		User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));

		ProfileResponseDTO dto = new ProfileResponseDTO();

		// COMMON
		dto.setUsername(user.getUsername());
		dto.setRole(user.getRole().name());
		dto.setEmail(user.getEmail()); // ADD
		dto.setProfileImage(user.getProfileImage() != null ? user.getProfileImage() : null); // ADD

		switch (user.getRole()) {

		case TENANT -> {
			Tenant tenant = tenantRepository.findByUserId(userId)
					.orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

			dto.setName(tenant.getName());
			dto.setPhone(tenant.getPhone()); // ADD
			dto.setStatus(tenant.getStatus().name());
			dto.setJoinedDate(tenant.getJoinDate());
		}

		case WARDEN -> {
			WardenProfile warden = wardenRepository.findByUserId(userId)
					.orElseThrow(() -> new ResourceNotFoundException("Warden not found"));

			dto.setName(warden.getName());
			dto.setPhone(warden.getPhone()); // ADD
			dto.setStatus(warden.getStatus().name());

			// JOIN DATE (after adding in entity)
			dto.setJoinedDate(warden.getJoinDate());
		}

		case OWNER -> {
			// optional future
		}
		}

		return dto;
	}

	public void updateProfile(Long userId, UpdateProfileDTO dto) {

		User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));

		switch (user.getRole()) {

		case TENANT -> {
			Tenant tenant = tenantRepository.findByUserId(userId)
					.orElseThrow(() -> new ResourceNotFoundException("Tenant not found"));

			// NAME
			if (dto.getName() != null) {
				tenant.setName(dto.getName());
			}

			// PHONE
			if (dto.getPhone() != null) {
				// optional uniqueness check
				tenant.setPhone(dto.getPhone());
			}

			tenantRepository.save(tenant);
		}

		case WARDEN -> {
			WardenProfile warden = wardenRepository.findByUserId(userId)
					.orElseThrow(() -> new ResourceNotFoundException("Warden not found"));

			if (dto.getName() != null) {
				warden.setName(dto.getName());
			}

			if (dto.getPhone() != null) {
				warden.setPhone(dto.getPhone());
			}

			wardenRepository.save(warden);
		}

		case OWNER -> {
			// Optional: if owner table exists later
		}
		}
	}
	
	public void updateImage(Long userId, MultipartFile file) {
	    User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("user not found"));

	    List<String> allowedTypes = List.of("image/jpeg", "image/png");

		if (!allowedTypes.contains(file.getContentType())) {
			throw new InvalidOperationException("Only JPG and PNG  allowed");
		}

		if (file.getSize() > 2 * 1024 * 1024) {
			throw new InvalidOperationException("File size must be <= 2MB");
		}

		if (file.getOriginalFilename() == null) {
			throw new InvalidOperationException("Invalid file name");
		}

	    String uploadDir = System.getProperty("user.dir") + File.separator + "uploads" + File.separator;
	    
	    // FIX: Delete old file using the exact path stored in DB
	    if (user.getProfileImage() != null) {
	        File oldFile = new File(uploadDir + user.getProfileImage());
	        if (oldFile.exists()) {
	            oldFile.delete();
	        }
	    }

	    // Generate new name
	    String extension = file.getOriginalFilename().substring(file.getOriginalFilename().lastIndexOf("."));
	    String fileName = UUID.randomUUID() + extension;
	    String relativePath = "profiles/" + fileName;

	    // Ensure sub-directory exists
	    File dir = new File(uploadDir + "profiles" + File.separator);
	    if (!dir.exists()) dir.mkdirs();

	    try {
	        file.transferTo(new File(uploadDir + relativePath));
	    } catch (Exception e) {
	        throw new InvalidOperationException("Failed to store file");
	    }

	    user.setProfileImage(relativePath);
	    userRepository.save(user);
	}

	// ADD THIS METHOD to handle the 'Remove' button
	public void removeImage(Long userId) {
	    User user = userRepository.findById(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
	    
	    if (user.getProfileImage() != null) {
	        String uploadDir = System.getProperty("user.dir") + File.separator + "uploads" + File.separator;
	        File file = new File(uploadDir + user.getProfileImage());
	        if (file.exists()) {
	            file.delete();
	        }
	        user.setProfileImage(null);
	        userRepository.save(user);
	    }
	}

}
