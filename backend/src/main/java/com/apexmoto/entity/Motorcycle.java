package com.apexmoto.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Core motorcycle entity representing a tracked bike model.
 * Only motorcycles with ex-showroom price >= ₹1,25,000 enter this table.
 *
 * Relationships:
 *  - One-to-Many → PriceHistory (temporal pricing across cities)
 *  - One-to-Many → TechnicalSpecSnapshot (yearly spec evolution)
 *  - Many-to-Many → User (via GarageItem join entity)
 */
@Entity
@Table(name = "motorcycles", indexes = {
        @Index(name = "idx_motorcycle_make_model", columnList = "make, model"),
        @Index(name = "idx_motorcycle_style", columnList = "style"),
        @Index(name = "idx_motorcycle_active", columnList = "is_active")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Motorcycle extends BaseEntity {

    @NotBlank
    @Size(max = 100)
    @Column(name = "make", nullable = false, length = 100)
    private String make;

    @NotBlank
    @Size(max = 150)
    @Column(name = "model", nullable = false, length = 150)
    private String model;

    @Enumerated(EnumType.STRING)
    @Column(name = "style", nullable = false, length = 30)
    private MotorcycleStyle style;

    @Column(name = "hero_image_url", length = 500)
    private String heroImageUrl;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "tag_line", length = 300)
    private String tagLine;

    @Enumerated(EnumType.STRING)
    @Column(name = "section", nullable = false, length = 30)
    @Builder.Default
    private MotorcycleSection section = MotorcycleSection.MODERN;

    @OneToMany(mappedBy = "motorcycle", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("recordedTimestamp DESC")
    @Builder.Default
    private List<PriceHistory> priceHistories = new ArrayList<>();

    @OneToMany(mappedBy = "motorcycle", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("effectiveYear DESC")
    @Builder.Default
    private List<TechnicalSpecSnapshot> specSnapshots = new ArrayList<>();
}
