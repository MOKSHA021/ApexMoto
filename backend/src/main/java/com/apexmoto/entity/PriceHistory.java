package com.apexmoto.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * Temporal record of motorcycle pricing.
 * Each scrape cycle produces a new record, enabling historical trend graphs.
 *
 * Business rule: Only records with ex_showroom_price >= 125000 are persisted.
 */
@Entity
@Table(name = "price_history", indexes = {
        @Index(name = "idx_price_motorcycle", columnList = "motorcycle_id"),
        @Index(name = "idx_price_timestamp", columnList = "recorded_timestamp"),
        @Index(name = "idx_price_city", columnList = "city")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PriceHistory extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "motorcycle_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_price_motorcycle"))
    private Motorcycle motorcycle;

    @NotNull
    @Positive
    @Column(name = "ex_showroom_price", nullable = false, precision = 12, scale = 2)
    private BigDecimal exShowroomPrice;

    @Column(name = "on_road_price", precision = 12, scale = 2)
    private BigDecimal onRoadPrice;

    @Size(max = 100)
    @Column(name = "city", length = 100)
    @Builder.Default
    private String city = "Delhi";

    @NotNull
    @Column(name = "recorded_timestamp", nullable = false)
    @Builder.Default
    private Instant recordedTimestamp = Instant.now();
}
