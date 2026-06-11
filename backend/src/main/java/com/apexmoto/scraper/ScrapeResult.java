package com.apexmoto.scraper;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;

/**
 * Result payload after a scrape worker completes processing.
 * Contains either scraped spec data (JSONB-ready) or pricing data.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScrapeResult {

    private UUID motorcycleId;
    private boolean success;
    private String errorMessage;

    // --- Spec scrape result ---
    private Map<String, Object> specData;
    private Integer effectiveYear;

    // --- Price scrape result ---
    private BigDecimal exShowroomPrice;
    private BigDecimal onRoadPrice;
    private String city;
}
