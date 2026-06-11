package com.apexmoto.scraper;

import com.apexmoto.config.RabbitMQConfig;
import com.apexmoto.entity.Motorcycle;
import com.apexmoto.repository.MotorcycleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Task Orchestrator — @Scheduled service that triggers scraping cycles.
 *
 * On each cycle (configured via cron in application.yml):
 *   1. Fetches all active motorcycles from the database
 *   2. Resolves scraping URLs for each bike
 *   3. Publishes ScrapeTask messages to RabbitMQ queues
 *   4. Workers (ScrapingWorker) consume and process tasks asynchronously
 *
 * This decoupled architecture ensures:
 *   - Scraping doesn't block the API server
 *   - Failed scrapes are retried via DLQ
 *   - Multiple workers can process in parallel
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ScrapingOrchestrator {

    private final MotorcycleRepository motorcycleRepo;
    private final RabbitTemplate rabbitTemplate;
    private final ScrapingUrlResolver urlResolver;

    /**
     * Cron-triggered scraping cycle.
     * Default: every day at 3:00 AM (configurable via apexmoto.scraping.cron).
     */
    @Scheduled(cron = "${apexmoto.scraping.cron}")
    public void triggerScrapingCycle() {
        log.info("🏁 ═══════════════════════════════════════════════");
        log.info("🏁 ApexMoto Scraping Cycle STARTED");
        log.info("🏁 ═══════════════════════════════════════════════");

        List<Motorcycle> activeBikes = motorcycleRepo.findByIsActiveTrue();
        log.info("📦 Found {} active motorcycles to scrape", activeBikes.size());

        int specsQueued = 0;
        int pricesQueued = 0;

        for (Motorcycle bike : activeBikes) {
            try {
                // Queue spec scraping task
                String specsUrl = urlResolver.getSpecsUrl(bike.getMake(), bike.getModel());
                if (specsUrl != null) {
                    ScrapeTask specTask = ScrapeTask.builder()
                            .motorcycleId(bike.getId())
                            .make(bike.getMake())
                            .model(bike.getModel())
                            .scrapeType(ScrapeTask.ScrapeType.SPECS)
                            .targetUrl(specsUrl)
                            .requiresSelenium(urlResolver.requiresSelenium(
                                    bike.getMake(), bike.getModel()))
                            .build();

                    rabbitTemplate.convertAndSend(
                            RabbitMQConfig.SCRAPING_EXCHANGE,
                            RabbitMQConfig.SPECS_ROUTING_KEY,
                            specTask);
                    specsQueued++;
                }

                // Queue price scraping task
                String priceUrl = urlResolver.getPriceUrl(bike.getMake(), bike.getModel());
                if (priceUrl != null) {
                    ScrapeTask priceTask = ScrapeTask.builder()
                            .motorcycleId(bike.getId())
                            .make(bike.getMake())
                            .model(bike.getModel())
                            .scrapeType(ScrapeTask.ScrapeType.PRICES)
                            .targetUrl(priceUrl)
                            .requiresSelenium(false) // Price pages are usually static
                            .build();

                    rabbitTemplate.convertAndSend(
                            RabbitMQConfig.SCRAPING_EXCHANGE,
                            RabbitMQConfig.PRICES_ROUTING_KEY,
                            priceTask);
                    pricesQueued++;
                }

            } catch (Exception e) {
                log.error("❌ Failed to queue scrape tasks for {} {}: {}",
                        bike.getMake(), bike.getModel(), e.getMessage());
            }
        }

        log.info("✅ Queued {} spec tasks and {} price tasks to RabbitMQ",
                specsQueued, pricesQueued);
    }

    /**
     * Manual trigger endpoint (called from admin controller if needed).
     */
    public void triggerManualScrape() {
        triggerScrapingCycle();
    }
}
