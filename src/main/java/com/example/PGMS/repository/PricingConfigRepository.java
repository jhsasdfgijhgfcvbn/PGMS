package com.example.PGMS.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.PGMS.dto.PricingDisplayProjection;
import com.example.PGMS.model.PricingConfig;

public interface PricingConfigRepository extends JpaRepository<PricingConfig, Long> {

    Optional<PricingConfig> findByBillingMonth(String billingMonth);

    boolean existsByBillingMonth(String billingMonth);
    Optional<PricingDisplayProjection> findProjectedByBillingMonth(String billingMonth);
}
