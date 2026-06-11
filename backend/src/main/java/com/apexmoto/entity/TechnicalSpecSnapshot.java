package com.apexmoto.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.Map;

/**
 * Exhaustive technical specification snapshot for a motorcycle model year.
 *
 * The {@code specData} field is stored as a PostgreSQL JSONB column containing
 * 14 nested categories with 70+ individual specification keys:
 *
 * <pre>
 * {
 *   "engine": { "capacity_cc", "cylinders", "bore_stroke", "compression_ratio", ... },
 *   "performance": { "top_speed", "zero_to_sixty", "zero_to_hundred", ... },
 *   "fuel_system": { "type", "tank_capacity", "reserve", "mileage", ... },
 *   "transmission": { "gears", "ratios", "slipper_clutch", ... },
 *   "suspension": { "front_type", "rear_type", "front_travel", ... },
 *   "brakes": { "front_disc_size", "rear_disc_size", "abs_type", ... },
 *   "tyres_wheels": { "front_tyre", "rear_tyre", "tubeless", ... },
 *   "dimensions": { "kerb_weight", "ground_clearance", "seat_height", ... },
 *   "chassis": { "frame_type", "swingarm" },
 *   "electronics": { "traction_control", "riding_modes", ... },
 *   "lighting_cluster": { "headlamp_type", "drl", "display_type", ... },
 *   "comfort_safety": { "seat_type", "handlebar_position", ... },
 *   "ownership": { "service_cost", "service_interval", ... }
 * }
 * </pre>
 *
 * When a bike's specs change (e.g., gains Cornering ABS), a NEW snapshot row
 * is inserted rather than updating the existing one — preserving full history.
 */
@Entity
@Table(name = "technical_spec_snapshots", indexes = {
        @Index(name = "idx_spec_motorcycle", columnList = "motorcycle_id"),
        @Index(name = "idx_spec_year", columnList = "effective_year"),
        @Index(name = "idx_spec_motorcycle_year", columnList = "motorcycle_id, effective_year")
}, uniqueConstraints = {
        @UniqueConstraint(name = "uq_spec_motorcycle_year",
                columnNames = {"motorcycle_id", "effective_year"})
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TechnicalSpecSnapshot extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "motorcycle_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_spec_motorcycle"))
    private Motorcycle motorcycle;

    @NotNull
    @Column(name = "effective_year", nullable = false)
    private Integer effectiveYear;

    /**
     * JSONB column storing the full categorized specification payload.
     * Hibernate 6 maps this natively via {@code @JdbcTypeCode(SqlTypes.JSON)}.
     *
     * Structure: Map<String (category), Map<String (key), Object (value)>>
     * Example:   {"engine": {"capacity_cc": 349, "cylinders": 1, ...}, ...}
     */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "spec_data", columnDefinition = "jsonb", nullable = false)
    private Map<String, Object> specData;
}
