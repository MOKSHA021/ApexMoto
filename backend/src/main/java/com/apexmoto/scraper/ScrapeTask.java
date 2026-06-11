package com.apexmoto.scraper;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;
import java.util.UUID;

/**
 * Message payload published to RabbitMQ when a scrape cycle is triggered.
 * Each task targets a single motorcycle for either spec or price scraping.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScrapeTask implements Serializable {

    private UUID motorcycleId;
    private String make;
    private String model;

    /**
     * The type of scrape to perform: SPECS or PRICES.
     */
    private ScrapeType scrapeType;

    /**
     * Target URL to scrape (resolved by the orchestrator based on make/model).
     */
    private String targetUrl;

    /**
     * Whether to use Selenium (for JS-rendered pages) or Jsoup (static HTML).
     */
    private boolean requiresSelenium;

    /**
     * Retry count — incremented on failure before sending to DLQ.
     */
    @Builder.Default
    private int retryCount = 0;

    public enum ScrapeType {
        SPECS,
        PRICES
    }
}
