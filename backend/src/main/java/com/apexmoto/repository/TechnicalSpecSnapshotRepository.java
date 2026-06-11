package com.apexmoto.repository;

import com.apexmoto.entity.TechnicalSpecSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TechnicalSpecSnapshotRepository extends JpaRepository<TechnicalSpecSnapshot, UUID> {

    List<TechnicalSpecSnapshot> findByMotorcycleIdOrderByEffectiveYearDesc(UUID motorcycleId);

    Optional<TechnicalSpecSnapshot> findByMotorcycleIdAndEffectiveYear(
            UUID motorcycleId, Integer effectiveYear);

    @Query("SELECT ts FROM TechnicalSpecSnapshot ts WHERE ts.motorcycle.id = :motorcycleId " +
           "ORDER BY ts.effectiveYear DESC LIMIT 1")
    Optional<TechnicalSpecSnapshot> findLatestByMotorcycleId(
            @Param("motorcycleId") UUID motorcycleId);

    @Query("SELECT DISTINCT ts.effectiveYear FROM TechnicalSpecSnapshot ts " +
           "WHERE ts.motorcycle.id = :motorcycleId ORDER BY ts.effectiveYear DESC")
    List<Integer> findAvailableYearsByMotorcycleId(@Param("motorcycleId") UUID motorcycleId);

    boolean existsByMotorcycleIdAndEffectiveYear(UUID motorcycleId, Integer effectiveYear);
}
