package com.example.PGMS.controller;

import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.PGMS.dto.ProfileResponseDTO;
import com.example.PGMS.dto.UpdateProfileDTO;
import com.example.PGMS.security.LoggedInUserProvider;
import com.example.PGMS.service.ProfileService;

@RestController
@Validated
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;
    private final LoggedInUserProvider loggedInUserProvider;

    public ProfileController(ProfileService profileService,
                             LoggedInUserProvider loggedInUserProvider) {
        this.profileService = profileService;
        this.loggedInUserProvider = loggedInUserProvider;
    }

    @GetMapping
    public ProfileResponseDTO getProfile() {
        Long userId = loggedInUserProvider.getUserId();
        return profileService.getProfile(userId);
    }
    
    @PutMapping
    public void updateProfile(@RequestBody UpdateProfileDTO dto) {
        Long userId = loggedInUserProvider.getUserId();
        profileService.updateProfile(userId, dto);
    }
    
    @PutMapping("/image")
    public void upateImage(@RequestParam MultipartFile file)
    {
    	Long userId = loggedInUserProvider.getUserId();
        profileService.updateImage(userId, file);
    }
    
    @DeleteMapping("/image")
    public void removeImage() {
        Long userId = loggedInUserProvider.getUserId();
        profileService.removeImage(userId);
    }
}
