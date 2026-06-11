package com.apexmoto.scraper;

import lombok.extern.slf4j.Slf4j;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Jsoup-based scraper for extracting motorcycle specs and prices
 * from BikeWale specification pages.
 *
 * BikeWale uses server-rendered HTML with structured spec tables,
 * making it ideal for Jsoup (no JS rendering needed).
 *
 * Spec page structure (typical):
 *   <div class="o-fznJBR">
 *       <table>
 *           <tr>
 *               <td class="spec-label">Displacement</td>
 *               <td class="spec-value">349 cc</td>
 *           </tr>
 *       </table>
 *   </div>
 */
@Component
@Slf4j
public class BikeWaleJsoupScraper {

    private static final String USER_AGENT =
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
            "(KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36";

    private static final int TIMEOUT_MS = 15000;
    private static final int MAX_RETRIES = 3;

    /**
     * Scrape the full specification table from a BikeWale specs page.
     *
     * @param specsUrl Full URL to the bike's specifications page
     * @return Flat map of label→value pairs scraped from all spec tables
     */
    public Map<String, String> scrapeSpecifications(String specsUrl) {
        Map<String, String> specs = new LinkedHashMap<>();

        Document doc = fetchDocument(specsUrl);
        if (doc == null) return specs;

        try {
            // Strategy 1: Standard spec table rows (most common)
            Elements specRows = doc.select("table tr, .specificationTable tr, " +
                    "[class*=spec] tr, [class*=Spec] tr");

            for (Element row : specRows) {
                Elements cells = row.select("td");
                if (cells.size() >= 2) {
                    String label = cells.get(0).text().trim();
                    String value = cells.get(1).text().trim();
                    if (!label.isEmpty() && !value.isEmpty()) {
                        specs.put(label, value);
                    }
                }
            }

            // Strategy 2: Key-value list items (fallback)
            if (specs.isEmpty()) {
                Elements listItems = doc.select("[class*=spec] li, " +
                        "[class*=feature] li, .o-bkmzIL li");
                for (Element item : listItems) {
                    Element label = item.selectFirst("span:first-child, strong, .label");
                    Element value = item.selectFirst("span:last-child, .value, span + span");
                    if (label != null && value != null) {
                        String l = label.text().trim();
                        String v = value.text().trim();
                        if (!l.isEmpty() && !v.isEmpty() && !l.equals(v)) {
                            specs.put(l, v);
                        }
                    }
                }
            }

            // Strategy 3: Definition list (dl/dt/dd)
            if (specs.isEmpty()) {
                Elements dts = doc.select("dt");
                Elements dds = doc.select("dd");
                for (int i = 0; i < Math.min(dts.size(), dds.size()); i++) {
                    String label = dts.get(i).text().trim();
                    String value = dds.get(i).text().trim();
                    if (!label.isEmpty() && !value.isEmpty()) {
                        specs.put(label, value);
                    }
                }
            }

            log.info("📋 Scraped {} spec entries from: {}", specs.size(), specsUrl);

        } catch (Exception e) {
            log.error("❌ Error parsing specs from {}: {}", specsUrl, e.getMessage());
        }

        return specs;
    }

    /**
     * Scrape the ex-showroom price from a BikeWale price page.
     *
     * @param priceUrl Full URL to the bike's price page
     * @return Ex-showroom price as BigDecimal, or null if parsing fails
     */
    public BigDecimal scrapeExShowroomPrice(String priceUrl) {
        Document doc = fetchDocument(priceUrl);
        if (doc == null) return null;

        try {
            // Try multiple selectors for price elements
            String[] priceSelectors = {
                    "[class*=price] span, [class*=Price] span",
                    ".price-value, .priceValue",
                    "span[class*=showroom]",
                    "[class*=exShowroom]",
                    "td:contains(Ex-Showroom) + td",
                    ".o-eZTQDn span"
            };

            for (String selector : priceSelectors) {
                Elements priceElements = doc.select(selector);
                for (Element el : priceElements) {
                    String text = el.text().trim();
                    BigDecimal price = extractPriceFromText(text);
                    if (price != null && price.compareTo(BigDecimal.ZERO) > 0) {
                        log.info("💰 Scraped price ₹{} from: {}", price, priceUrl);
                        return price;
                    }
                }
            }

            // Fallback: search entire body for price pattern
            String bodyText = doc.body().text();
            Pattern pricePattern = Pattern.compile(
                    "(?:Ex-?Showroom|ex.?showroom)[^₹]*₹\\s*([\\d,]+\\.?\\d*)", 
                    Pattern.CASE_INSENSITIVE);
            Matcher matcher = pricePattern.matcher(bodyText);
            if (matcher.find()) {
                return new BigDecimal(matcher.group(1).replace(",", ""));
            }

        } catch (Exception e) {
            log.error("❌ Error parsing price from {}: {}", priceUrl, e.getMessage());
        }

        return null;
    }

    // ========================================================================
    // Internal Utilities
    // ========================================================================

    /**
     * Fetch and parse an HTML document with retry logic.
     */
    private Document fetchDocument(String url) {
        for (int attempt = 1; attempt <= MAX_RETRIES; attempt++) {
            try {
                return Jsoup.connect(url)
                        .userAgent(USER_AGENT)
                        .timeout(TIMEOUT_MS)
                        .followRedirects(true)
                        .referrer("https://www.google.com/")
                        .header("Accept-Language", "en-US,en;q=0.9")
                        .header("Accept", "text/html,application/xhtml+xml")
                        .get();
            } catch (Exception e) {
                log.warn("⚠️ Fetch attempt {}/{} failed for {}: {}",
                        attempt, MAX_RETRIES, url, e.getMessage());
                if (attempt < MAX_RETRIES) {
                    try {
                        Thread.sleep(2000L * attempt); // Exponential backoff
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        return null;
                    }
                }
            }
        }
        log.error("❌ All {} fetch attempts failed for: {}", MAX_RETRIES, url);
        return null;
    }

    /**
     * Extract a numeric price from text like "₹2,39,000" or "2.39 Lakh".
     */
    private BigDecimal extractPriceFromText(String text) {
        if (text == null || text.isBlank()) return null;

        // Remove currency symbols and whitespace
        String cleaned = text.replaceAll("[₹\\s]", "");

        // Handle Lakh format: "2.39 Lakh" → 239000
        Pattern lakhPattern = Pattern.compile("([\\d.]+)\\s*[Ll]akh");
        Matcher lakhMatcher = lakhPattern.matcher(cleaned);
        if (lakhMatcher.find()) {
            double lakhs = Double.parseDouble(lakhMatcher.group(1));
            return BigDecimal.valueOf((long) (lakhs * 100000));
        }

        // Handle Indian number format: "2,39,000"
        Pattern indianPattern = Pattern.compile("([\\d,]+)");
        Matcher indianMatcher = indianPattern.matcher(cleaned);
        if (indianMatcher.find()) {
            String numStr = indianMatcher.group(1).replace(",", "");
            try {
                return new BigDecimal(numStr);
            } catch (NumberFormatException e) {
                return null;
            }
        }

        return null;
    }
}
