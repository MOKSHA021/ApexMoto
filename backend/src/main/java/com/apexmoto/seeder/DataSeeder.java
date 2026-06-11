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
            log.info("⚡ Database already seeded — skipping.");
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
                    .heroImageUrl((String) data.get("heroImageUrl"))
                    .tagLine((String) data.get("tagLine"))
                    .isActive(true)
                    .build();

            motorcycleRepo.save(bike);
            
            BigDecimal basePrice = new BigDecimal(data.get("basePrice").toString());
            seedPriceHistory(bike, basePrice);
            
            @SuppressWarnings("unchecked")
            Map<String, Object> specs2024 = (Map<String, Object>) data.get("specs2024");
            specRepo.save(TechnicalSpecSnapshot.builder()
                    .motorcycle(bike)
                    .effectiveYear(2024)
                    .specData(specs2024)
                    .build());
        }

        log.info("✅ Seeded {} motorcycles with price history and technical specs.", bikesData.size());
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
