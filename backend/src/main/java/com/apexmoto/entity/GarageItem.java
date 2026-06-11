package com.apexmoto.entity;

import jakarta.persistence.*;
import lombok.*;

/**
 * Join entity between User and Motorcycle representing a "liked" bike
 * in the user's personal garage.
 *
 * Uses a unique constraint to prevent duplicate likes.
 */
@Entity
@Table(name = "garage_items", uniqueConstraints = {
        @UniqueConstraint(name = "uq_garage_user_motorcycle",
                columnNames = {"user_id", "motorcycle_id"})
}, indexes = {
        @Index(name = "idx_garage_user", columnList = "user_id"),
        @Index(name = "idx_garage_motorcycle", columnList = "motorcycle_id")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GarageItem extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_garage_user"))
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "motorcycle_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_garage_motorcycle"))
    private Motorcycle motorcycle;

    @Column(name = "notes", length = 500)
    private String notes;
}
