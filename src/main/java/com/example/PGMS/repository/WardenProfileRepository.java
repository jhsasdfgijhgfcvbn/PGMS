package com.example.PGMS.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.PGMS.model.WardenProfile;

public interface WardenProfileRepository
        extends JpaRepository<WardenProfile, Long> {

	Optional<WardenProfile> findByUserId(Long userId);
}
