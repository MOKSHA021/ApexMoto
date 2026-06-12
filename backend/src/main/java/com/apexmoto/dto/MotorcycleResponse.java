package com.apexmoto.dto;

import com.apexmoto.entity.MotorcycleSection;
import com.apexmoto.entity.MotorcycleStyle;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.UUID;

/**
 * Response DTO for motorcycle listing and detail views.
 * Includes the latest price for quick display in the grid.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MotorcycleResponse implements Serializable {

    private UUID id;
    private String make;
    private String model;
    private MotorcycleStyle style;
    private MotorcycleSection section;
    private String heroImageUrl;
    private String tagLine;
    private Boolean isActive;

    // Latest price snapshot (for grid display)
    private BigDecimal latestExShowroomPrice;
    private BigDecimal latestOnRoadPrice;
    private String priceCity;

    // Engagement metrics
    private long likeCount;
    private boolean likedByCurrentUser;

    // Metadata
    private String createdAt;
    private String updatedAt;

    // Basic specs for the grid
    private java.util.Map<String, Object> specs;
}
