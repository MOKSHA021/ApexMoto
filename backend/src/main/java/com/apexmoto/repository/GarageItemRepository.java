package com.apexmoto.repository;

import com.apexmoto.entity.GarageItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface GarageItemRepository extends JpaRepository<GarageItem, UUID> {

    List<GarageItem> findByUserIdOrderByCreatedAtDesc(UUID userId);

    Optional<GarageItem> findByUserIdAndMotorcycleId(UUID userId, UUID motorcycleId);

    boolean existsByUserIdAndMotorcycleId(UUID userId, UUID motorcycleId);

    void deleteByUserIdAndMotorcycleId(UUID userId, UUID motorcycleId);

    @Query("SELECT COUNT(gi) FROM GarageItem gi WHERE gi.motorcycle.id = :motorcycleId")
    long countLikesByMotorcycleId(@Param("motorcycleId") UUID motorcycleId);

    @Query("SELECT gi.motorcycle.id FROM GarageItem gi WHERE gi.user.id = :userId")
    List<UUID> findMotorcycleIdsByUserId(@Param("userId") UUID userId);
}
