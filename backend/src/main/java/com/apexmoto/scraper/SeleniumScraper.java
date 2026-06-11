package com.apexmoto.scraper;

import lombok.extern.slf4j.Slf4j;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.remote.RemoteWebDriver;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.net.URL;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Selenium-based scraper for JS-rendered motorcycle spec pages.
 * Connects to a remote Selenium Grid (Chrome node) for headless browsing.
 *
 * Used as a fallback when Jsoup cannot parse dynamically loaded content.
 */
@Component
@Slf4j
public class SeleniumScraper {

    @Value("${apexmoto.selenium.hub-url}")
    private String seleniumHubUrl;

    /**
     * Scrape specifications from a JS-rendered page using Selenium.
     */
    public Map<String, String> scrapeSpecifications(String specsUrl) {
        Map<String, String> specs = new LinkedHashMap<>();
        WebDriver driver = null;

        try {
            driver = createDriver();
            driver.get(specsUrl);

            // Wait for spec tables to load
            WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));
            wait.until(ExpectedConditions.presenceOfElementLocated(
                    By.cssSelector("table, [class*=spec], [class*=Spec]")));

            // Additional wait for dynamic content
            Thread.sleep(2000);

            // Extract spec rows from all tables
            List<WebElement> rows = driver.findElements(
                    By.cssSelector("table tr, [class*=specificationTable] tr"));

            for (WebElement row : rows) {
                List<WebElement> cells = row.findElements(By.cssSelector("td"));
                if (cells.size() >= 2) {
                    String label = cells.get(0).getText().trim();
                    String value = cells.get(1).getText().trim();
                    if (!label.isEmpty() && !value.isEmpty()) {
                        specs.put(label, value);
                    }
                }
            }

            // Fallback: try key-value list items
            if (specs.isEmpty()) {
                List<WebElement> items = driver.findElements(
                        By.cssSelector("[class*=spec] li, dl dt, dl dd"));

                List<WebElement> dts = driver.findElements(By.cssSelector("dt"));
                List<WebElement> dds = driver.findElements(By.cssSelector("dd"));
                for (int i = 0; i < Math.min(dts.size(), dds.size()); i++) {
                    String label = dts.get(i).getText().trim();
                    String value = dds.get(i).getText().trim();
                    if (!label.isEmpty() && !value.isEmpty()) {
                        specs.put(label, value);
                    }
                }
            }

            log.info("🔍 Selenium scraped {} spec entries from: {}", specs.size(), specsUrl);

        } catch (Exception e) {
            log.error("❌ Selenium scraping failed for {}: {}", specsUrl, e.getMessage());
        } finally {
            if (driver != null) {
                try {
                    driver.quit();
                } catch (Exception e) {
                    log.warn("⚠️ Error closing Selenium driver: {}", e.getMessage());
                }
            }
        }

        return specs;
    }

    /**
     * Scrape ex-showroom price from a JS-rendered page.
     */
    public BigDecimal scrapeExShowroomPrice(String priceUrl) {
        WebDriver driver = null;

        try {
            driver = createDriver();
            driver.get(priceUrl);

            WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(15));
            wait.until(ExpectedConditions.presenceOfElementLocated(
                    By.cssSelector("[class*=price], [class*=Price]")));

            Thread.sleep(1500);

            // Search for price elements
            List<WebElement> priceElements = driver.findElements(
                    By.cssSelector("[class*=price] span, [class*=showroom], .price-value"));

            for (WebElement el : priceElements) {
                String text = el.getText().trim();
                BigDecimal price = extractPrice(text);
                if (price != null) {
                    log.info("💰 Selenium scraped price ₹{} from: {}", price, priceUrl);
                    return price;
                }
            }

        } catch (Exception e) {
            log.error("❌ Selenium price scraping failed for {}: {}", priceUrl, e.getMessage());
        } finally {
            if (driver != null) {
                try {
                    driver.quit();
                } catch (Exception e) {
                    log.warn("⚠️ Error closing driver: {}", e.getMessage());
                }
            }
        }

        return null;
    }

    /**
     * Create a headless Chrome WebDriver connected to the Selenium Grid.
     */
    private WebDriver createDriver() throws Exception {
        ChromeOptions options = new ChromeOptions();
        options.addArguments(
                "--headless=new",
                "--disable-gpu",
                "--no-sandbox",
                "--disable-dev-shm-usage",
                "--window-size=1920,1080",
                "--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) " +
                        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36"
        );

        return new RemoteWebDriver(new URL(seleniumHubUrl), options);
    }

    private BigDecimal extractPrice(String text) {
        if (text == null || text.isBlank()) return null;
        String cleaned = text.replaceAll("[₹\\s,]", "").trim();
        try {
            // Handle Lakh: "2.39 Lakh"
            if (cleaned.toLowerCase().contains("lakh")) {
                String num = cleaned.replaceAll("[^\\d.]", "");
                return BigDecimal.valueOf((long) (Double.parseDouble(num) * 100000));
            }
            if (cleaned.matches("\\d+")) {
                return new BigDecimal(cleaned);
            }
        } catch (NumberFormatException e) {
            // Ignore
        }
        return null;
    }
}
