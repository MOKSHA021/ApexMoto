package com.apexmoto.repository;

import com.apexmoto.entity.PriceHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Repository
public interface PriceHistoryRepository extends JpaRepository<PriceHistory, UUID> {

    List<PriceHistory> findByMotorcycleIdOrderByRecordedTimestampDesc(UUID motorcycleId);

    List<PriceHistory> findByMotorcycleIdAndCityOrderByRecordedTimestampAsc(
            UUID motorcycleId, String city);

    @Query("SELECT ph FROM PriceHistory ph WHERE ph.motorcycle.id = :motorcycleId " +
           "AND ph.recordedTimestamp BETWEEN :start AND :end " +
           "ORDER BY ph.recordedTimestamp ASC")
    List<PriceHistory> findByMotorcycleIdAndDateRange(
            @Param("motorcycleId") UUID motorcycleId,
            @Param("start") Instant start,
            @Param("end") Instant end);

    @Query("SELECT ph FROM PriceHistory ph WHERE ph.motorcycle.id = :motorcycleId " +
           "AND ph.city = :city " +
           "ORDER BY ph.recordedTimestamp DESC LIMIT 1")
    PriceHistory findLatestByMotorcycleIdAndCity(
            @Param("motorcycleId") UUID motorcycleId,
            @Param("city") String city);

    @Query("SELECT DISTINCT ph.city FROM PriceHistory ph WHERE ph.motorcycle.id = :motorcycleId")
    List<String> findDistinctCitiesByMotorcycleId(@Param("motorcycleId") UUID motorcycleId);
}
