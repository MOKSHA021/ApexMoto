package com.apexmoto.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.util.UUID;

/**
 * Response DTO for garage items (user's liked bikes).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GarageItemResponse implements Serializable {

    private UUID garageItemId;
    private MotorcycleResponse motorcycle;
    private String notes;
    private String addedAt;
}
