package com.apexmoto.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Response DTO for the Technical Telemetry view.
 * Contains the full JSONB spec payload for the requested year,
 * plus metadata for the spec evolution comparison.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SpecSnapshotResponse implements Serializable {

    private UUID id;
    private UUID motorcycleId;
    private String make;
    private String model;
    private Integer effectiveYear;

    /**
     * The full categorized spec data (14 categories, 70+ fields).
     * Structure: { "engine": {...}, "performance": {...}, ... }
     */
    private Map<String, Object> specData;

    /**
     * Available years for this motorcycle (for year selector dropdown).
     */
    private List<Integer> availableYears;

    /**
     * Diff against previous year — keys that changed.
     * Structure: { "category.key": { "old": "...", "new": "..." } }
     * Used to render "Upgraded" badges in the UI.
     */
    private Map<String, SpecDiff> upgrades;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SpecDiff implements Serializable {
        private String category;
        private String key;
        private Object previousValue;
        private Object currentValue;
    }
}
