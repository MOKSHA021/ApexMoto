package com.apexmoto.service;

import com.apexmoto.dto.GarageItemResponse;
import com.apexmoto.dto.MotorcycleResponse;
import com.apexmoto.entity.GarageItem;
import com.apexmoto.entity.Motorcycle;
import com.apexmoto.entity.User;
import com.apexmoto.repository.GarageItemRepository;
import com.apexmoto.repository.MotorcycleRepository;
import com.apexmoto.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Garage service — manages the user's personal "liked bikes" collection.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class GarageService {

    private final GarageItemRepository garageItemRepo;
    private final MotorcycleRepository motorcycleRepo;
    private final UserRepository userRepo;

    /**
     * Get all bikes in the user's garage.
     */
    @Cacheable(value = "garage", key = "#userId")
    @Transactional(readOnly = true)
    public List<GarageItemResponse> getUserGarage(UUID userId) {
        List<GarageItem> items = garageItemRepo.findByUserIdOrderByCreatedAtDesc(userId);

        return items.stream()
                .map(this::toGarageItemResponse)
                .collect(Collectors.toList());
    }

    /**
     * Add a motorcycle to the user's garage (like).
     */
    @CacheEvict(value = {"garage", "motorcycles:list", "motorcycles:detail"}, allEntries = true)
    @Transactional
    public GarageItemResponse addToGarage(UUID userId, UUID motorcycleId) {
        // Check if already in garage
        if (garageItemRepo.existsByUserIdAndMotorcycleId(userId, motorcycleId)) {
            throw new IllegalArgumentException("Motorcycle already in your garage");
        }

        User user = userRepo.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));
        Motorcycle bike = motorcycleRepo.findById(motorcycleId)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Motorcycle not found: " + motorcycleId));

        GarageItem item = GarageItem.builder()
                .user(user)
                .motorcycle(bike)
                .build();

        item = garageItemRepo.save(item);
        log.info("❤️ {} added {} {} to garage",
                user.getDisplayName(), bike.getMake(), bike.getModel());

        return toGarageItemResponse(item);
    }

    /**
     * Remove a motorcycle from the user's garage (unlike).
     */
    @CacheEvict(value = {"garage", "motorcycles:list", "motorcycles:detail"}, allEntries = true)
    @Transactional
    public void removeFromGarage(UUID userId, UUID motorcycleId) {
        GarageItem item = garageItemRepo.findByUserIdAndMotorcycleId(userId, motorcycleId)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Motorcycle not in your garage"));

        garageItemRepo.delete(item);
        log.info("💔 Removed motorcycle {} from user {} garage", motorcycleId, userId);
    }

    /**
     * Check if a motorcycle is in the user's garage.
     */
    @Transactional(readOnly = true)
    public boolean isInGarage(UUID userId, UUID motorcycleId) {
        return garageItemRepo.existsByUserIdAndMotorcycleId(userId, motorcycleId);
    }

    /**
     * Toggle garage state — add if not present, remove if present.
     */
    @CacheEvict(value = {"garage", "motorcycles:list", "motorcycles:detail"}, allEntries = true)
    @Transactional
    public Map<String, Object> toggleGarage(UUID userId, UUID motorcycleId) {
        boolean exists = garageItemRepo.existsByUserIdAndMotorcycleId(userId, motorcycleId);

        if (exists) {
            garageItemRepo.deleteByUserIdAndMotorcycleId(userId, motorcycleId);
            long newCount = garageItemRepo.countLikesByMotorcycleId(motorcycleId);
            return Map.of("liked", false, "likeCount", newCount);
        } else {
            User user = userRepo.findById(userId)
                    .orElseThrow(() -> new EntityNotFoundException("User not found"));
            Motorcycle bike = motorcycleRepo.findById(motorcycleId)
                    .orElseThrow(() -> new EntityNotFoundException("Motorcycle not found"));

            garageItemRepo.save(GarageItem.builder()
                    .user(user)
                    .motorcycle(bike)
                    .build());

            long newCount = garageItemRepo.countLikesByMotorcycleId(motorcycleId);
            return Map.of("liked", true, "likeCount", newCount);
        }
    }

    // ========================================================================
    // Mapper
    // ========================================================================

    private GarageItemResponse toGarageItemResponse(GarageItem item) {
        Motorcycle bike = item.getMotorcycle();

        MotorcycleResponse motoResponse = MotorcycleResponse.builder()
                .id(bike.getId())
                .make(bike.getMake())
                .model(bike.getModel())
                .style(bike.getStyle())
                .heroImageUrl(bike.getHeroImageUrl())
                .tagLine(bike.getTagLine())
                .isActive(bike.getIsActive())
                .likeCount(garageItemRepo.countLikesByMotorcycleId(bike.getId()))
                .likedByCurrentUser(true) // Always true in garage context
                .build();

        return GarageItemResponse.builder()
                .garageItemId(item.getId())
                .motorcycle(motoResponse)
                .notes(item.getNotes())
                .addedAt(item.getCreatedAt() != null ? item.getCreatedAt().toString() : null)
                .build();
    }
}
