package com.apexmoto.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.math.BigDecimal;
import java.util.UUID;

/**
 * Response DTO for a single price history data point.
 * Used to populate the Recharts AreaChart on the frontend.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PriceHistoryResponse implements Serializable {

    private UUID id;
    private BigDecimal exShowroomPrice;
    private BigDecimal onRoadPrice;
    private String city;
    private String recordedTimestamp;
}
