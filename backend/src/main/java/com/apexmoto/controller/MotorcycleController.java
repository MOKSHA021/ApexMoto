package com.apexmoto.controller;

import com.apexmoto.dto.MotorcycleResponse;
import com.apexmoto.dto.PriceHistoryResponse;
import com.apexmoto.dto.SpecSnapshotResponse;
import com.apexmoto.entity.MotorcycleSection;
import com.apexmoto.entity.MotorcycleStyle;
import com.apexmoto.security.CustomUserDetailsService;
import com.apexmoto.service.MotorcycleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Motorcycle REST Controller — public endpoints for browsing, searching,
 * price history, and technical specifications.
 *
 * All GET endpoints are public (no auth required).
 * If an authenticated user makes the request, their "liked" state is included.
 *
 * Endpoints:
 *   GET /api/v1/motorcycles                     — List all active bikes
 *   GET /api/v1/motorcycles/search?q=           — Search by make/model
 *   GET /api/v1/motorcycles/makes               — Distinct makes (filter dropdown)
 *   GET /api/v1/motorcycles/{id}                — Bike detail
 *   GET /api/v1/motorcycles/{id}/prices         — Price history (with city filter)
 *   GET /api/v1/motorcycles/{id}/prices/cities  — Available cities
 *   GET /api/v1/motorcycles/{id}/specs          — Latest spec snapshot (cached 6hr)
 *   GET /api/v1/motorcycles/{id}/specs/{year}   — Spec snapshot for a specific year
 */
@RestController
@RequestMapping("/api/v1/motorcycles")
@RequiredArgsConstructor
public class MotorcycleController {

    private final MotorcycleService motorcycleService;
    private final CustomUserDetailsService userDetailsService;

    // ========================================================================
    // Listing & Search
    // ========================================================================

    @GetMapping
    public ResponseEntity<List<MotorcycleResponse>> listMotorcycles(
            @RequestParam(required = false) MotorcycleStyle style,
            @RequestParam(required = false) MotorcycleSection section,
            Authentication auth) {
        UUID userId = extractUserId(auth);

        List<MotorcycleResponse> bikes;
        if (style != null) {
            bikes = motorcycleService.listByStyle(style, userId);
        } else if (section != null) {
            bikes = motorcycleService.listBySection(section, userId);
        } else {
            bikes = motorcycleService.listAllMotorcycles(userId);
        }

        return ResponseEntity.ok(bikes);
    }

    @GetMapping("/search")
    public ResponseEntity<List<MotorcycleResponse>> searchMotorcycles(
            @RequestParam String q,
            Authentication auth) {
        UUID userId = extractUserId(auth);
        return ResponseEntity.ok(motorcycleService.searchMotorcycles(q, userId));
    }

    @GetMapping("/makes")
    public ResponseEntity<List<String>> getDistinctMakes() {
        return ResponseEntity.ok(motorcycleService.getDistinctMakes());
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        return ResponseEntity.ok(motorcycleService.getDashboardStats());
    }

    // ========================================================================
    // Detail
    // ========================================================================

    @GetMapping("/{id}")
    public ResponseEntity<MotorcycleResponse> getMotorcycleById(
            @PathVariable UUID id,
            Authentication auth) {
        UUID userId = extractUserId(auth);
        return ResponseEntity.ok(motorcycleService.getMotorcycleById(id, userId));
    }

    // ========================================================================
    // Price History
    // ========================================================================

    @GetMapping("/{id}/prices")
    public ResponseEntity<List<PriceHistoryResponse>> getPriceHistory(
            @PathVariable UUID id,
            @RequestParam(required = false) String city) {
        return ResponseEntity.ok(motorcycleService.getPriceHistory(id, city));
    }

    @GetMapping("/{id}/prices/cities")
    public ResponseEntity<List<String>> getAvailableCities(@PathVariable UUID id) {
        return ResponseEntity.ok(motorcycleService.getAvailableCities(id));
    }

    // ========================================================================
    // Technical Specifications (The Heavy Payload — Cached 6hr)
    // ========================================================================

    @GetMapping("/{id}/specs")
    public ResponseEntity<SpecSnapshotResponse> getLatestSpecs(@PathVariable UUID id) {
        return ResponseEntity.ok(motorcycleService.getLatestSpecs(id));
    }

    @GetMapping("/{id}/specs/{year}")
    public ResponseEntity<SpecSnapshotResponse> getSpecsByYear(
            @PathVariable UUID id,
            @PathVariable Integer year) {
        return ResponseEntity.ok(motorcycleService.getSpecsByYear(id, year));
    }

    // ========================================================================
    // Utility
    // ========================================================================

    /**
     * Extract user UUID from auth context (null-safe for unauthenticated requests).
     */
    private UUID extractUserId(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) return null;
        try {
            String email = auth.getName();
            return userDetailsService.loadUserEntityByEmail(email).getId();
        } catch (Exception e) {
            return null;
        }
    }
}
