package com.example.PGMS.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.PGMS.model.User;
import com.example.PGMS.model.User.Role;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);

	List<User> findByRole(Role warden);

	boolean existsByEmail(String email);

	boolean existsByUsername(String username);
}

