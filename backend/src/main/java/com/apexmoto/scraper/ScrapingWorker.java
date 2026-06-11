package com.apexmoto.scraper;

import com.apexmoto.config.RabbitMQConfig;
import com.apexmoto.entity.Motorcycle;
import com.apexmoto.entity.PriceHistory;
import com.apexmoto.entity.TechnicalSpecSnapshot;
import com.apexmoto.repository.MotorcycleRepository;
import com.apexmoto.repository.PriceHistoryRepository;
import com.apexmoto.repository.TechnicalSpecSnapshotRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.Year;
import java.util.Map;

/**
 * RabbitMQ Worker — consumes ScrapeTask messages and executes
 * the appropriate scraper (Jsoup or Selenium).
 *
 * After scraping:
 *   - Specs: Maps raw data to JSONB structure, checks for changes,
 *            inserts new TechnicalSpecSnapshot if specs differ.
 *   - Prices: Validates the ₹1,25,000 price floor, persists PriceHistory.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ScrapingWorker {

    private final BikeWaleJsoupScraper jsoupScraper;
    private final SeleniumScraper seleniumScraper;
    private final SpecDataMapper specDataMapper;
    private final MotorcycleRepository motorcycleRepo;
    private final PriceHistoryRepository priceHistoryRepo;
    private final TechnicalSpecSnapshotRepository specRepo;

    @Value("${apexmoto.scraping.price-floor:125000}")
    private int priceFloor;

    // ========================================================================
    // Spec Scraping Worker
    // ========================================================================

    @RabbitListener(queues = RabbitMQConfig.SPECS_QUEUE, concurrency = "2-4")
    @Transactional
    public void processSpecTask(ScrapeTask task) {
        log.info("🔧 Processing SPEC task: {} {} ({})",
                task.getMake(), task.getModel(), task.getMotorcycleId());

        try {
            // Choose scraper based on task requirements
            Map<String, String> rawSpecs;
            if (task.isRequiresSelenium()) {
                rawSpecs = seleniumScraper.scrapeSpecifications(task.getTargetUrl());
            } else {
                rawSpecs = jsoupScraper.scrapeSpecifications(task.getTargetUrl());
            }

            if (rawSpecs.isEmpty()) {
                log.warn("⚠️ No specs scraped for {} {} — skipping", 
                        task.getMake(), task.getModel());
                return;
            }

            // Map raw specs to structured JSONB format
            Map<String, Object> structuredSpecs = specDataMapper.mapToStructuredSpecs(rawSpecs);
            int currentYear = Year.now().getValue();

            // Check if specs have changed from existing snapshot
            var existingSnapshot = specRepo
                    .findByMotorcycleIdAndEffectiveYear(task.getMotorcycleId(), currentYear);

            if (existingSnapshot.isPresent()) {
                Map<String, Object> existingSpecs = existingSnapshot.get().getSpecData();
                if (specsAreEqual(existingSpecs, structuredSpecs)) {
                    log.info("✅ Specs unchanged for {} {} ({})",
                            task.getMake(), task.getModel(), currentYear);
                    return;
                }
                // Specs changed — update existing snapshot
                existingSnapshot.get().setSpecData(structuredSpecs);
                specRepo.save(existingSnapshot.get());
                log.info("🔄 Updated specs for {} {} ({})",
                        task.getMake(), task.getModel(), currentYear);
            } else {
                // New year — insert new snapshot
                Motorcycle bike = motorcycleRepo.findById(task.getMotorcycleId())
                        .orElseThrow(() -> new RuntimeException(
                                "Motorcycle not found: " + task.getMotorcycleId()));

                TechnicalSpecSnapshot snapshot = TechnicalSpecSnapshot.builder()
                        .motorcycle(bike)
                        .effectiveYear(currentYear)
                        .specData(structuredSpecs)
                        .build();

                specRepo.save(snapshot);
                log.info("📝 Created new spec snapshot for {} {} ({})",
                        task.getMake(), task.getModel(), currentYear);
            }

        } catch (Exception e) {
            log.error("❌ Spec task FAILED for {} {}: {}",
                    task.getMake(), task.getModel(), e.getMessage(), e);
        }
    }

    // ========================================================================
    // Price Scraping Worker
    // ========================================================================

    @RabbitListener(queues = RabbitMQConfig.PRICES_QUEUE, concurrency = "2-4")
    @Transactional
    public void processPriceTask(ScrapeTask task) {
        log.info("💰 Processing PRICE task: {} {} ({})",
                task.getMake(), task.getModel(), task.getMotorcycleId());

        try {
            BigDecimal exShowroomPrice;
            if (task.isRequiresSelenium()) {
                exShowroomPrice = seleniumScraper.scrapeExShowroomPrice(task.getTargetUrl());
            } else {
                exShowroomPrice = jsoupScraper.scrapeExShowroomPrice(task.getTargetUrl());
            }

            if (exShowroomPrice == null) {
                log.warn("⚠️ Could not scrape price for {} {} — skipping",
                        task.getMake(), task.getModel());
                return;
            }

            // ════════════════════════════════════════════════════════
            // THE PRICE GATE — Enforce ₹1,25,000 minimum
            // ════════════════════════════════════════════════════════
            if (exShowroomPrice.compareTo(BigDecimal.valueOf(priceFloor)) < 0) {
                log.warn("🚫 PRICE GATE: {} {} at ₹{} is below floor ₹{} — DISCARDED",
                        task.getMake(), task.getModel(), exShowroomPrice, priceFloor);
                return;
            }

            // Estimate on-road price (~15% above ex-showroom)
            BigDecimal onRoadPrice = exShowroomPrice
                    .multiply(BigDecimal.valueOf(1.15))
                    .setScale(0, java.math.RoundingMode.HALF_UP);

            Motorcycle bike = motorcycleRepo.findById(task.getMotorcycleId())
                    .orElseThrow(() -> new RuntimeException(
                            "Motorcycle not found: " + task.getMotorcycleId()));

            PriceHistory priceRecord = PriceHistory.builder()
                    .motorcycle(bike)
                    .exShowroomPrice(exShowroomPrice)
                    .onRoadPrice(onRoadPrice)
                    .city("Delhi") // Primary city
                    .recordedTimestamp(Instant.now())
                    .build();

            priceHistoryRepo.save(priceRecord);
            log.info("✅ Saved price ₹{} (on-road ₹{}) for {} {}",
                    exShowroomPrice, onRoadPrice, task.getMake(), task.getModel());

        } catch (Exception e) {
            log.error("❌ Price task FAILED for {} {}: {}",
                    task.getMake(), task.getModel(), e.getMessage(), e);
        }
    }

    // ========================================================================
    // Utility
    // ========================================================================

    /**
     * Deep comparison of two spec maps to detect changes.
     * Returns true only if both maps have identical structure and values.
     */
    @SuppressWarnings("unchecked")
    private boolean specsAreEqual(Map<String, Object> existing, Map<String, Object> incoming) {
        if (existing == null || incoming == null) return false;
        if (existing.size() != incoming.size()) return false;

        for (Map.Entry<String, Object> entry : existing.entrySet()) {
            Object existingVal = entry.getValue();
            Object incomingVal = incoming.get(entry.getKey());

            if (existingVal == null && incomingVal == null) continue;
            if (existingVal == null || incomingVal == null) return false;

            if (existingVal instanceof Map && incomingVal instanceof Map) {
                if (!specsAreEqual((Map<String, Object>) existingVal,
                        (Map<String, Object>) incomingVal)) {
                    return false;
                }
            } else if (!existingVal.toString().equals(incomingVal.toString())) {
                return false;
            }
        }

        return true;
    }
}
