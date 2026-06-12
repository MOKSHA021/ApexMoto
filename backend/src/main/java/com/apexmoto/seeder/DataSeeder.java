package com.apexmoto.seeder;

import com.apexmoto.entity.*;
import com.apexmoto.repository.*;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Component
@Profile({"dev", "docker", "default"})
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final MotorcycleRepository motorcycleRepo;
    private final PriceHistoryRepository priceHistoryRepo;
    private final TechnicalSpecSnapshotRepository specRepo;
    private final ObjectMapper objectMapper;

    @Value("classpath:bikes.json")
    private Resource bikesJson;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (motorcycleRepo.count() > 0) {
            log.info("⚡ Database already seeded — updating images...");
            List<Map<String, Object>> bikesData = objectMapper.readValue(
                    bikesJson.getInputStream(),
                    new TypeReference<List<Map<String, Object>>>() {}
            );
            for (Map<String, Object> data : bikesData) {
                String make = (String) data.get("make");
                String model = (String) data.get("model");
                String heroImage = (String) data.get("heroImageUrl");
                motorcycleRepo.findByMakeIgnoreCaseAndModelIgnoreCase(make, model).ifPresent(bike -> {
                    if (heroImage != null && !heroImage.equals(bike.getHeroImageUrl())) {
                        bike.setHeroImageUrl(heroImage);
                        motorcycleRepo.save(bike);
                    }
                });
            }
            log.info("✅ Images updated.");
            return;
        }

        log.info("🏍️ Seeding ApexMoto database with motorcycles from bikes.json...");

        List<Map<String, Object>> bikesData = objectMapper.readValue(
                bikesJson.getInputStream(),
                new TypeReference<List<Map<String, Object>>>() {}
        );

        for (Map<String, Object> data : bikesData) {
            Motorcycle bike = Motorcycle.builder()
                    .make((String) data.get("make"))
                    .model((String) data.get("model"))
                    .style(MotorcycleStyle.valueOf((String) data.get("style")))
                    .section(mapCategoryToSection((String) data.get("category")))
                    .heroImageUrl((String) data.get("heroImageUrl"))
                    .tagLine((String) data.get("tagLine"))
                    .isActive(true)
                    .build();

            motorcycleRepo.save(bike);
            
            BigDecimal basePrice = new BigDecimal(data.get("basePrice").toString());
            seedPriceHistory(bike, basePrice);
            
            Map<String, Object> specs2024 = buildSpecsFromData(data);
            specRepo.save(TechnicalSpecSnapshot.builder()
                    .motorcycle(bike)
                    .effectiveYear(2024)
                    .specData(specs2024)
                    .build());
        }

        log.info("✅ Seeded {} motorcycles with price history and technical specs.", bikesData.size());
    }

    private MotorcycleSection mapCategoryToSection(String category) {
        if (category == null) return MotorcycleSection.MODERN;
        
        switch (category) {
            case "RETRO_CLASSIC":
            case "CAFE_RACER":
            case "NEO_RETRO":
                return MotorcycleSection.RETRO;
            case "SPORT":
            case "SUPERBIKE":
                return MotorcycleSection.SPORT;
            case "NAKED":
            case "SPORT_TOURER":
            case "PREMIUM_COMMUTER":
                return MotorcycleSection.MODERN;
            case "ADVENTURE":
                return MotorcycleSection.ADVENTURE;
            case "CRUISER":
            case "POWER_CRUISER":
                return MotorcycleSection.CRUISER;
            case "SCRAMBLER":
                return MotorcycleSection.SCRAMBLER;
            case "CLASSIC":
                return MotorcycleSection.CLASSIC;
            default:
                return MotorcycleSection.MODERN;
        }
    }

    private Map<String, Object> buildSpecsFromData(Map<String, Object> data) {
        Map<String, Object> specs = new HashMap<>();
        
        // Engine specs
        Map<String, Object> engine = new HashMap<>();
        engine.put("capacity_cc", data.getOrDefault("engine_capacity_cc", 0));
        engine.put("cylinders", data.getOrDefault("number_of_cylinders", 1));
        engine.put("max_power", data.getOrDefault("max_power_ps", "") + " PS");
        engine.put("max_torque", data.getOrDefault("max_torque_nm", "") + " Nm");
        engine.put("type", data.getOrDefault("engine_cooling", "Air Cooled") + ", " + data.getOrDefault("number_of_cylinders", 1) + " Cylinder");
        specs.put("engine", engine);
        
        // Performance specs
        Map<String, Object> performance = new HashMap<>();
        performance.put("top_speed", data.getOrDefault("top_speed", "N/A"));
        performance.put("zero_to_sixty", data.getOrDefault("zero_to_sixty", "N/A"));
        specs.put("performance", performance);
        
        // Fuel system
        Map<String, Object> fuelSystem = new HashMap<>();
        fuelSystem.put("type", "Fuel Injection");
        fuelSystem.put("tank_capacity", data.getOrDefault("fuel_tank_capacity_l", 0) + " L");
        fuelSystem.put("mileage", data.getOrDefault("mileage_kmpl", 0) + " kmpl");
        specs.put("fuel_system", fuelSystem);
        
        // Transmission
        Map<String, Object> transmission = new HashMap<>();
        transmission.put("gears", data.getOrDefault("gearbox", 5));
        transmission.put("drive_type", "Chain");
        transmission.put("quick_shifter", data.getOrDefault("quick_shifter", false));
        transmission.put("slipper_clutch", data.getOrDefault("assist_slipper_clutch", false));
        specs.put("transmission", transmission);
        
        // Suspension
        Map<String, Object> suspension = new HashMap<>();
        suspension.put("front_type", data.getOrDefault("front_suspension", "Telescopic Fork"));
        suspension.put("rear_type", data.getOrDefault("rear_suspension", "Monoshock"));
        specs.put("suspension", suspension);
        
        // Brakes
        Map<String, Object> brakes = new HashMap<>();
        brakes.put("front_disc_size", data.getOrDefault("front_brake_mm", 0) + "mm");
        brakes.put("rear_disc_size", data.getOrDefault("rear_brake_mm", 0) + "mm");
        brakes.put("abs_type", data.getOrDefault("abs_type", "Dual-Channel ABS"));
        specs.put("brakes", brakes);
        
        // Tyres & Wheels
        Map<String, Object> tyresWheels = new HashMap<>();
        tyresWheels.put("front_tyre", data.getOrDefault("tyre_type_width", "100/90-17"));
        tyresWheels.put("rear_tyre", data.getOrDefault("tyre_type_width", "140/70-17"));
        tyresWheels.put("wheel_type", "Alloy");
        tyresWheels.put("wheel_size", data.getOrDefault("wheel_size", "17F-17R"));
        specs.put("tyres_wheels", tyresWheels);
        
        // Dimensions
        Map<String, Object> dimensions = new HashMap<>();
        dimensions.put("kerb_weight", data.getOrDefault("kerb_weight_kg", 0) + " kg");
        dimensions.put("seat_height", data.getOrDefault("seat_height_mm", 0) + " mm");
        dimensions.put("ground_clearance", data.getOrDefault("ground_clearance_mm", 0) + " mm");
        dimensions.put("wheelbase", data.getOrDefault("wheelbase_mm", 0) + " mm");
        specs.put("dimensions", dimensions);
        
        // Chassis
        Map<String, Object> chassis = new HashMap<>();
        chassis.put("frame_type", "Tubular Frame");
        specs.put("chassis", chassis);
        
        // Electronics
        Map<String, Object> electronics = new HashMap<>();
        electronics.put("traction_control", data.getOrDefault("traction_control", false));
        electronics.put("riding_modes", data.getOrDefault("riding_modes", "N/A"));
        electronics.put("cornering_abs", data.getOrDefault("cornering_abs", false));
        electronics.put("cornering_traction_control", data.getOrDefault("cornering_traction_control", false));
        electronics.put("launch_control", data.getOrDefault("launch_control", false));
        electronics.put("wheelie_control", data.getOrDefault("wheelie_control", false));
        specs.put("electronics", electronics);
        
        // Lighting & Cluster
        Map<String, Object> lightingCluster = new HashMap<>();
        lightingCluster.put("headlamp_type", Boolean.TRUE.equals(data.getOrDefault("led_projector_headlight", false)) ? "LED" : "Halogen");
        lightingCluster.put("display_type", Boolean.TRUE.equals(data.getOrDefault("tft_display", false)) ? "TFT" : "Digital LCD");
        lightingCluster.put("bluetooth_connectivity", data.getOrDefault("bluetooth_connectivity", false));
        lightingCluster.put("turn_by_turn_navigation", data.getOrDefault("turn_by_turn_navigation", false));
        specs.put("lighting_cluster", lightingCluster);
        
        // Comfort & Safety
        Map<String, Object> comfortSafety = new HashMap<>();
        comfortSafety.put("cruise_control", data.getOrDefault("cruise_control", false));
        comfortSafety.put("tpms", data.getOrDefault("tpms", false));
        comfortSafety.put("usb_charging_port", data.getOrDefault("usb_charging_port", false));
        comfortSafety.put("hazard_lights", data.getOrDefault("hazard_lights", false));
        specs.put("comfort_safety", comfortSafety);
        
        // Ownership
        Map<String, Object> ownership = new HashMap<>();
        ownership.put("service_interval", data.getOrDefault("service_interval_km", 5000) + " km");
        ownership.put("warranty", "2 years / 30,000 km");
        ownership.put("reliability_score", data.getOrDefault("reliability_score", 8.0));
        specs.put("ownership", ownership);
        
        return specs;
    }

    private void seedPriceHistory(Motorcycle bike, BigDecimal basePrice) {
        Instant now = Instant.now();
        Random rng = new Random(bike.getModel().hashCode());

        for (int month = 11; month >= 0; month--) {
            // Simulate slight price drift over months (±2%)
            double drift = 1.0 + (rng.nextDouble() * 0.04 - 0.02);
            BigDecimal exShowroom = basePrice.multiply(BigDecimal.valueOf(drift))
                    .setScale(0, java.math.RoundingMode.HALF_UP);
            BigDecimal onRoad = exShowroom.multiply(BigDecimal.valueOf(1.15))
                    .setScale(0, java.math.RoundingMode.HALF_UP);

            priceHistoryRepo.save(PriceHistory.builder()
                    .motorcycle(bike)
                    .exShowroomPrice(exShowroom)
                    .onRoadPrice(onRoad)
                    .city("Delhi")
                    .recordedTimestamp(now.minus(month * 30L, ChronoUnit.DAYS))
                    .build());
        }
    }
}
