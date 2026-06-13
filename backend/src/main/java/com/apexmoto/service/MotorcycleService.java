package com.apexmoto.service;

import com.apexmoto.dto.MotorcycleResponse;
import com.apexmoto.dto.PriceHistoryResponse;
import com.apexmoto.dto.SpecSnapshotResponse;
import com.apexmoto.entity.Motorcycle;
import com.apexmoto.entity.MotorcycleSection;
import com.apexmoto.entity.MotorcycleStyle;
import com.apexmoto.entity.PriceHistory;
import com.apexmoto.entity.TechnicalSpecSnapshot;
import com.apexmoto.repository.GarageItemRepository;
import com.apexmoto.repository.MotorcycleRepository;
import com.apexmoto.repository.PriceHistoryRepository;
import com.apexmoto.repository.TechnicalSpecSnapshotRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Core motorcycle service — handles listing, detail, price history,
 * and technical spec retrieval with Redis caching.
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class MotorcycleService {

    private final MotorcycleRepository motorcycleRepo;
    private final PriceHistoryRepository priceHistoryRepo;
    private final TechnicalSpecSnapshotRepository specRepo;
    private final GarageItemRepository garageItemRepo;

    // ========================================================================
    // Motorcycle Listing & Search
    // ========================================================================

    /**
     * List all active motorcycles with latest prices.
     * Cached for 30 minutes.
     */
    @Cacheable(value = "motorcycles:list", key = "'all'")
    public List<MotorcycleResponse> listAllMotorcycles(UUID currentUserId) {
        List<Motorcycle> bikes = motorcycleRepo.findByIsActiveTrue();
        Set<UUID> likedIds = currentUserId != null
                ? new HashSet<>(garageItemRepo.findMotorcycleIdsByUserId(currentUserId))
                : Collections.emptySet();

        return bikes.stream()
                .map(bike -> toMotorcycleResponse(bike, likedIds))
                .collect(Collectors.toList());
    }

    /**
     * Filter motorcycles by style.
     */
    @Cacheable(value = "motorcycles:list", key = "#style")
    public List<MotorcycleResponse> listByStyle(MotorcycleStyle style, UUID currentUserId) {
        List<Motorcycle> bikes = motorcycleRepo.findByStyle(style);
        Set<UUID> likedIds = currentUserId != null
                ? new HashSet<>(garageItemRepo.findMotorcycleIdsByUserId(currentUserId))
                : Collections.emptySet();

        return bikes.stream()
                .map(bike -> toMotorcycleResponse(bike, likedIds))
                .collect(Collectors.toList());
    }

    /**
     * Filter motorcycles by section.
     */
    @Cacheable(value = "motorcycles:list", key = "#section")
    public List<MotorcycleResponse> listBySection(MotorcycleSection section, UUID currentUserId) {
        List<Motorcycle> bikes = motorcycleRepo.findBySection(section);
        Set<UUID> likedIds = currentUserId != null
                ? new HashSet<>(garageItemRepo.findMotorcycleIdsByUserId(currentUserId))
                : Collections.emptySet();

        return bikes.stream()
                .map(bike -> toMotorcycleResponse(bike, likedIds))
                .collect(Collectors.toList());
    }

    /**
     * Search motorcycles by make or model text.
     */
    public List<MotorcycleResponse> searchMotorcycles(String query, UUID currentUserId) {
        List<Motorcycle> bikes = motorcycleRepo.searchByMakeOrModel(query);
        Set<UUID> likedIds = currentUserId != null
                ? new HashSet<>(garageItemRepo.findMotorcycleIdsByUserId(currentUserId))
                : Collections.emptySet();

        return bikes.stream()
                .map(bike -> toMotorcycleResponse(bike, likedIds))
                .collect(Collectors.toList());
    }

    /**
     * Get all distinct motorcycle makes (for filter dropdown).
     */
    @Cacheable(value = "motorcycles:list", key = "'makes'")
    public List<String> getDistinctMakes() {
        return motorcycleRepo.findDistinctActiveMakes();
    }

    /**
     * Get dashboard statistics.
     */
    @Cacheable(value = "motorcycles:stats", key = "'dashboard'")
    public Map<String, Object> getDashboardStats() {
        long totalMotorcycles = motorcycleRepo.countActiveMotorcycles();
        List<Motorcycle> allBikes = motorcycleRepo.findByIsActiveTrue();
        
        Map<String, Long> sectionCounts = new HashMap<>();
        for (MotorcycleSection section : MotorcycleSection.values()) {
            sectionCounts.put(section.name(), allBikes.stream()
                    .filter(b -> b.getSection() == section)
                    .count());
        }

        Map<String, Long> styleCounts = new HashMap<>();
        for (MotorcycleStyle style : MotorcycleStyle.values()) {
            styleCounts.put(style.name(), allBikes.stream()
                    .filter(b -> b.getStyle() == style)
                    .count());
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalMotorcycles", totalMotorcycles);
        stats.put("sectionCounts", sectionCounts);
        stats.put("styleCounts", styleCounts);
        stats.put("makes", motorcycleRepo.findDistinctActiveMakes());
        
        return stats;
    }

    // ========================================================================
    // Motorcycle Detail
    // ========================================================================

    /**
     * Get full motorcycle detail by ID.
     */
    @Cacheable(value = "motorcycles:detail", key = "#id")
    public MotorcycleResponse getMotorcycleById(UUID id, UUID currentUserId) {
        Motorcycle bike = motorcycleRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Motorcycle not found: " + id));

        Set<UUID> likedIds = currentUserId != null
                ? new HashSet<>(garageItemRepo.findMotorcycleIdsByUserId(currentUserId))
                : Collections.emptySet();

        return toMotorcycleResponse(bike, likedIds);
    }

    // ========================================================================
    // Price History
    // ========================================================================

    /**
     * Get price history for a motorcycle, optionally filtered by city.
     * Cached for 1 hour.
     */
    @Cacheable(value = "motorcycles:prices", key = "#motorcycleId + '-' + #city")
    public List<PriceHistoryResponse> getPriceHistory(UUID motorcycleId, String city) {
        // Verify motorcycle exists
        if (!motorcycleRepo.existsById(motorcycleId)) {
            throw new EntityNotFoundException("Motorcycle not found: " + motorcycleId);
        }

        List<PriceHistory> history;
        if (city != null && !city.isBlank()) {
            history = priceHistoryRepo.findByMotorcycleIdAndCityOrderByRecordedTimestampAsc(
                    motorcycleId, city);
        } else {
            history = priceHistoryRepo.findByMotorcycleIdOrderByRecordedTimestampDesc(motorcycleId);
        }

        return history.stream()
                .map(this::toPriceHistoryResponse)
                .collect(Collectors.toList());
    }

    /**
     * Get distinct cities with price data for a motorcycle.
     */
    public List<String> getAvailableCities(UUID motorcycleId) {
        return priceHistoryRepo.findDistinctCitiesByMotorcycleId(motorcycleId);
    }

    // ========================================================================
    // Technical Specs (The Heavy Payload)
    // ========================================================================

    /**
     * Get the latest technical spec snapshot for a motorcycle.
     * This is the primary endpoint for the Technical Telemetry view.
     * Cached for 6 hours (specs rarely change).
     */
    @Cacheable(value = "motorcycles:specs", key = "#motorcycleId")
    public SpecSnapshotResponse getLatestSpecs(UUID motorcycleId) {
        Motorcycle bike = motorcycleRepo.findById(motorcycleId)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Motorcycle not found: " + motorcycleId));

        TechnicalSpecSnapshot latest = specRepo.findLatestByMotorcycleId(motorcycleId)
                .orElseThrow(() -> new EntityNotFoundException(
                        "No specs available for: " + bike.getMake() + " " + bike.getModel()));

        List<Integer> availableYears = specRepo.findAvailableYearsByMotorcycleId(motorcycleId);

        // Calculate upgrades (diff against previous year)
        Map<String, SpecSnapshotResponse.SpecDiff> upgrades = new LinkedHashMap<>();
        if (availableYears.size() > 1) {
            Integer previousYear = availableYears.get(1); // Second most recent
            specRepo.findByMotorcycleIdAndEffectiveYear(motorcycleId, previousYear)
                    .ifPresent(prevSnapshot ->
                            upgrades.putAll(calculateUpgrades(prevSnapshot, latest)));
        }

        return SpecSnapshotResponse.builder()
                .id(latest.getId())
                .motorcycleId(motorcycleId)
                .make(bike.getMake())
                .model(bike.getModel())
                .effectiveYear(latest.getEffectiveYear())
                .specData(latest.getSpecData())
                .availableYears(availableYears)
                .upgrades(upgrades)
                .build();
    }

    /**
     * Get specs for a specific year.
     */
    @Cacheable(value = "motorcycles:specs", key = "#motorcycleId + '-' + #year")
    public SpecSnapshotResponse getSpecsByYear(UUID motorcycleId, Integer year) {
        Motorcycle bike = motorcycleRepo.findById(motorcycleId)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Motorcycle not found: " + motorcycleId));

        TechnicalSpecSnapshot snapshot = specRepo
                .findByMotorcycleIdAndEffectiveYear(motorcycleId, year)
                .orElseThrow(() -> new EntityNotFoundException(
                        "No specs for year " + year));

        List<Integer> availableYears = specRepo.findAvailableYearsByMotorcycleId(motorcycleId);

        // Diff against previous year if available
        Map<String, SpecSnapshotResponse.SpecDiff> upgrades = new LinkedHashMap<>();
        int prevYearIndex = availableYears.indexOf(year) + 1;
        if (prevYearIndex < availableYears.size()) {
            Integer prevYear = availableYears.get(prevYearIndex);
            specRepo.findByMotorcycleIdAndEffectiveYear(motorcycleId, prevYear)
                    .ifPresent(prev -> upgrades.putAll(calculateUpgrades(prev, snapshot)));
        }

        return SpecSnapshotResponse.builder()
                .id(snapshot.getId())
                .motorcycleId(motorcycleId)
                .make(bike.getMake())
                .model(bike.getModel())
                .effectiveYear(snapshot.getEffectiveYear())
                .specData(snapshot.getSpecData())
                .availableYears(availableYears)
                .upgrades(upgrades)
                .build();
    }

    // ========================================================================
    // Spec Evolution — Diff Calculator
    // ========================================================================

    /**
     * Compare two spec snapshots and identify upgraded fields.
     * Returns a map of "category.key" → SpecDiff for fields that changed.
     */
    @SuppressWarnings("unchecked")
    private Map<String, SpecSnapshotResponse.SpecDiff> calculateUpgrades(
            TechnicalSpecSnapshot previous, TechnicalSpecSnapshot current) {

        Map<String, SpecSnapshotResponse.SpecDiff> upgrades = new LinkedHashMap<>();
        Map<String, Object> prevData = previous.getSpecData();
        Map<String, Object> currData = current.getSpecData();

        if (prevData == null || currData == null) return upgrades;

        for (Map.Entry<String, Object> categoryEntry : currData.entrySet()) {
            String category = categoryEntry.getKey();
            Object currCatObj = categoryEntry.getValue();
            Object prevCatObj = prevData.get(category);

            if (currCatObj instanceof Map && prevCatObj instanceof Map) {
                Map<String, Object> currCat = (Map<String, Object>) currCatObj;
                Map<String, Object> prevCat = (Map<String, Object>) prevCatObj;

                for (Map.Entry<String, Object> specEntry : currCat.entrySet()) {
                    String key = specEntry.getKey();
                    Object currVal = specEntry.getValue();
                    Object prevVal = prevCat.get(key);

                    if (currVal != null && !currVal.equals(prevVal)) {
                        String diffKey = category + "." + key;
                        upgrades.put(diffKey, SpecSnapshotResponse.SpecDiff.builder()
                                .category(category)
                                .key(key)
                                .previousValue(prevVal)
                                .currentValue(currVal)
                                .build());
                    }
                }
            }
        }

        return upgrades;
    }

    // ========================================================================
    // Entity → DTO Mappers
    // ========================================================================

    private MotorcycleResponse toMotorcycleResponse(Motorcycle bike, Set<UUID> likedIds) {
        // Get latest price
        PriceHistory latestPrice = priceHistoryRepo
                .findLatestByMotorcycleIdAndCity(bike.getId(), "Delhi");

        long likeCount = garageItemRepo.countLikesByMotorcycleId(bike.getId());

        java.util.Map<String, Object> specs = null;
        try {
            specs = specRepo.findLatestByMotorcycleId(bike.getId())
                    .map(snapshot -> extractFlatSpecs(snapshot.getSpecData()))
                    .orElse(null);
        } catch (Exception e) {}

        return MotorcycleResponse.builder()
                .id(bike.getId())
                .make(bike.getMake())
                .model(bike.getModel())
                .style(bike.getStyle())
                .section(bike.getSection())
                .heroImageUrl(bike.getHeroImageUrl())
                .tagLine(bike.getTagLine())
                .isActive(bike.getIsActive())
                .latestExShowroomPrice(latestPrice != null ? latestPrice.getExShowroomPrice() : null)
                .latestOnRoadPrice(latestPrice != null ? latestPrice.getOnRoadPrice() : null)
                .priceCity(latestPrice != null ? latestPrice.getCity() : null)
                .likeCount(likeCount)
                .likedByCurrentUser(likedIds.contains(bike.getId()))
                .createdAt(bike.getCreatedAt() != null ? bike.getCreatedAt().toString() : null)
                .updatedAt(bike.getUpdatedAt() != null ? bike.getUpdatedAt().toString() : null)
                .specs(specs)
                .build();
    }

    /**
     * Extract flat numeric spec values from the nested categorized specData
     * for quick display in the motorcycle grid cards.
     *
     * Parses values like "20.2 PS" → 20.2 and "195 kg" → 195.
     */
    @SuppressWarnings("unchecked")
    private Map<String, Object> extractFlatSpecs(Map<String, Object> specData) {
        if (specData == null) return null;

        Map<String, Object> flat = new HashMap<>();

        // Extract max_power_ps from engine.max_power (e.g. "20.2 PS")
        Object engineObj = specData.get("engine");
        if (engineObj instanceof Map) {
            Map<String, Object> engine = (Map<String, Object>) engineObj;
            flat.put("max_power_ps", parseNumeric(engine.get("max_power")));
            flat.put("max_torque_nm", parseNumeric(engine.get("max_torque")));
        }

        // Extract mileage_kmpl from fuel_system.mileage (e.g. "35 kmpl")
        Object fuelObj = specData.get("fuel_system");
        if (fuelObj instanceof Map) {
            Map<String, Object> fuel = (Map<String, Object>) fuelObj;
            flat.put("mileage_kmpl", parseNumeric(fuel.get("mileage")));
        }

        // Extract kerb_weight_kg from dimensions.kerb_weight (e.g. "195 kg")
        Object dimObj = specData.get("dimensions");
        if (dimObj instanceof Map) {
            Map<String, Object> dims = (Map<String, Object>) dimObj;
            flat.put("kerb_weight_kg", parseNumeric(dims.get("kerb_weight")));
        }

        return flat;
    }

    /**
     * Parse the leading numeric portion from a spec value string.
     * Handles: "20.2 PS" → 20.2, "195 kg" → 195.0, 42 → 42.0, null → 0.
     */
    private double parseNumeric(Object value) {
        if (value == null) return 0;
        if (value instanceof Number) return ((Number) value).doubleValue();
        String s = value.toString().trim();
        // Extract leading numeric portion (e.g. "20.2 PS" → "20.2")
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (Character.isDigit(c) || c == '.') {
                sb.append(c);
            } else if (sb.length() > 0) {
                break;
            }
        }
        try {
            return sb.length() > 0 ? Double.parseDouble(sb.toString()) : 0;
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private PriceHistoryResponse toPriceHistoryResponse(PriceHistory ph) {
        return PriceHistoryResponse.builder()
                .id(ph.getId())
                .exShowroomPrice(ph.getExShowroomPrice())
                .onRoadPrice(ph.getOnRoadPrice())
                .city(ph.getCity())
                .recordedTimestamp(ph.getRecordedTimestamp().toString())
                .build();
    }
}
