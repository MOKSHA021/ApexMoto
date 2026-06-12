package com.apexmoto.repository;

import com.apexmoto.entity.Motorcycle;
import com.apexmoto.entity.MotorcycleSection;
import com.apexmoto.entity.MotorcycleStyle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MotorcycleRepository extends JpaRepository<Motorcycle, UUID> {

    List<Motorcycle> findByIsActiveTrue();

    List<Motorcycle> findByStyle(MotorcycleStyle style);

    List<Motorcycle> findBySection(MotorcycleSection section);

    List<Motorcycle> findByMakeIgnoreCase(String make);

    Optional<Motorcycle> findByMakeIgnoreCaseAndModelIgnoreCase(String make, String model);

    @Query("SELECT DISTINCT m.make FROM Motorcycle m WHERE m.isActive = true ORDER BY m.make")
    List<String> findDistinctActiveMakes();

    @Query("SELECT m FROM Motorcycle m WHERE m.isActive = true AND " +
           "(LOWER(m.make) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(m.model) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Motorcycle> searchByMakeOrModel(@Param("query") String query);

    @Query("SELECT COUNT(m) FROM Motorcycle m WHERE m.isActive = true")
    long countActiveMotorcycles();
}
