package com.example.PGMS.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.PGMS.dto.PricingConfigRequestDTO;
import com.example.PGMS.dto.PricingDisplayProjection;
import com.example.PGMS.dto.PricingUpdateRequestDTO;
import com.example.PGMS.model.PricingConfig;
import com.example.PGMS.service.PricingConfigService;

import jakarta.validation.Valid;

@RestController
@Validated
@RequestMapping("/api/pricing")
public class PricingConfigController {

    private final PricingConfigService pricingConfigService;

    public PricingConfigController(PricingConfigService pricingConfigService) {
        this.pricingConfigService = pricingConfigService;
    }

    // OWNER CREATE
    @PreAuthorize("hasRole('OWNER')")
    @PostMapping
    public ResponseEntity<PricingConfig> createPricing(
          @Valid  @RequestBody PricingConfigRequestDTO request) {

        PricingConfig created = pricingConfigService.createPricing(request);
        return new ResponseEntity<>(created, HttpStatus.CREATED);
    }

    // OWNER UPDATE
    @PreAuthorize("hasRole('OWNER')")
    @PatchMapping("/{billingMonth}")
    public ResponseEntity<PricingConfig> updatePricing(
            @PathVariable String billingMonth,
           @Valid @RequestBody PricingUpdateRequestDTO request) {

        PricingConfig updated = pricingConfigService.updatePricing(billingMonth, request);

        return ResponseEntity.ok(updated);
    }


    // READ BY MONTH
    @GetMapping("/{billingMonth}")
    public ResponseEntity<PricingDisplayProjection> getPricingByMonth(
            @PathVariable String billingMonth) {

        return ResponseEntity.ok(pricingConfigService.getPricingForDisplay(billingMonth));
    }
}
