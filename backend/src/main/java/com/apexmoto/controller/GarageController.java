package com.apexmoto.controller;

import com.apexmoto.dto.GarageItemResponse;
import com.apexmoto.security.CustomUserDetailsService;
import com.apexmoto.service.GarageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Garage REST Controller — authenticated endpoints for managing
 * the user's personal motorcycle collection.
 *
 * All endpoints require JWT authentication.
 *
 * Endpoints:
 *   GET    /api/v1/garage              — List user's garage
 *   POST   /api/v1/garage/{bikeId}     — Add bike to garage (like)
 *   DELETE /api/v1/garage/{bikeId}     — Remove bike from garage (unlike)
 *   POST   /api/v1/garage/toggle/{id}  — Toggle like state
 *   GET    /api/v1/garage/check/{id}   — Check if bike is liked
 */
@RestController
@RequestMapping("/api/v1/garage")
@RequiredArgsConstructor
public class GarageController {

    private final GarageService garageService;
    private final CustomUserDetailsService userDetailsService;

    @GetMapping
    public ResponseEntity<List<GarageItemResponse>> getMyGarage(Authentication auth) {
        UUID userId = extractUserId(auth);
        return ResponseEntity.ok(garageService.getUserGarage(userId));
    }

    @PostMapping("/{motorcycleId}")
    public ResponseEntity<GarageItemResponse> addToGarage(
            @PathVariable UUID motorcycleId,
            Authentication auth) {
        UUID userId = extractUserId(auth);
        GarageItemResponse item = garageService.addToGarage(userId, motorcycleId);
        return ResponseEntity.status(HttpStatus.CREATED).body(item);
    }

    @DeleteMapping("/{motorcycleId}")
    public ResponseEntity<Void> removeFromGarage(
            @PathVariable UUID motorcycleId,
            Authentication auth) {
        UUID userId = extractUserId(auth);
        garageService.removeFromGarage(userId, motorcycleId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/toggle/{motorcycleId}")
    public ResponseEntity<Map<String, Object>> toggleGarage(
            @PathVariable UUID motorcycleId,
            Authentication auth) {
        UUID userId = extractUserId(auth);
        Map<String, Object> result = garageService.toggleGarage(userId, motorcycleId);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/check/{motorcycleId}")
    public ResponseEntity<Map<String, Object>> checkGarage(
            @PathVariable UUID motorcycleId,
            Authentication auth) {
        UUID userId = extractUserId(auth);
        boolean isLiked = garageService.isInGarage(userId, motorcycleId);
        return ResponseEntity.ok(Map.of("liked", isLiked));
    }

    private UUID extractUserId(Authentication auth) {
        String email = auth.getName();
        return userDetailsService.loadUserEntityByEmail(email).getId();
    }
}
