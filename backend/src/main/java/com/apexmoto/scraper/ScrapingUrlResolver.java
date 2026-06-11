package com.apexmoto.scraper;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Resolves scraping target URLs for each motorcycle make/model combination.
 * Maps to BikeWale (primary, Jsoup-friendly) and ZigWheels (fallback) URLs.
 */
@Component
@Slf4j
public class ScrapingUrlResolver {

    private static final Map<String, BikeUrls> URL_REGISTRY = new LinkedHashMap<>();

    static {
        // Royal Enfield
        register("Royal Enfield", "Hunter 350",
                "https://www.bikewale.com/royal-enfield-bikes/hunter-350/",
                "https://www.zigwheels.com/newbikes/Royal-Enfield/Hunter-350",
                false);

        register("Royal Enfield", "Himalayan 450",
                "https://www.bikewale.com/royal-enfield-bikes/himalayan-450/",
                "https://www.zigwheels.com/newbikes/Royal-Enfield/Himalayan-450",
                false);

        register("Royal Enfield", "Classic 350",
                "https://www.bikewale.com/royal-enfield-bikes/classic-350/",
                "https://www.zigwheels.com/newbikes/Royal-Enfield/Classic-350",
                false);

        // Triumph
        register("Triumph", "Speed T4",
                "https://www.bikewale.com/triumph-bikes/speed-t4/",
                "https://www.zigwheels.com/newbikes/Triumph/Speed-T4",
                false);

        register("Triumph", "Scrambler 400X",
                "https://www.bikewale.com/triumph-bikes/scrambler-400-x/",
                "https://www.zigwheels.com/newbikes/Triumph/Scrambler-400-X",
                false);

        // KTM
        register("KTM", "Duke 250",
                "https://www.bikewale.com/ktm-bikes/250-duke/",
                "https://www.zigwheels.com/newbikes/KTM/250-Duke",
                false);

        register("KTM", "Duke 390",
                "https://www.bikewale.com/ktm-bikes/390-duke/",
                "https://www.zigwheels.com/newbikes/KTM/390-Duke",
                false);

        // Honda
        register("Honda", "Hness CB350",
                "https://www.bikewale.com/honda-bikes/hness-cb350/",
                "https://www.zigwheels.com/newbikes/Honda/Hness-CB350",
                false);

        // Harley-Davidson
        register("Harley-Davidson", "X440",
                "https://www.bikewale.com/harley-davidson-bikes/x440/",
                "https://www.zigwheels.com/newbikes/Harley-Davidson/X440",
                false);

        // Yamaha
        register("Yamaha", "XSR 155",
                "https://www.bikewale.com/yamaha-bikes/xsr-155/",
                "https://www.zigwheels.com/newbikes/Yamaha/XSR-155",
                true); // May require JS rendering
    }

    private static void register(String make, String model,
                                  String bikeWaleUrl, String zigWheelsUrl,
                                  boolean requiresSelenium) {
        String key = (make + "|" + model).toLowerCase();
        URL_REGISTRY.put(key, new BikeUrls(bikeWaleUrl, zigWheelsUrl, requiresSelenium));
    }

    /**
     * Get the primary scraping URL for a motorcycle.
     */
    public String getSpecsUrl(String make, String model) {
        BikeUrls urls = getUrls(make, model);
        return urls != null ? urls.specsUrl() + "specifications/" : null;
    }

    /**
     * Get the price page URL for a motorcycle.
     */
    public String getPriceUrl(String make, String model) {
        BikeUrls urls = getUrls(make, model);
        return urls != null ? urls.specsUrl() + "price-in-delhi/" : null;
    }

    /**
     * Get the fallback URL for a motorcycle.
     */
    public String getFallbackUrl(String make, String model) {
        BikeUrls urls = getUrls(make, model);
        return urls != null ? urls.fallbackUrl() : null;
    }

    /**
     * Whether this bike requires Selenium for JS rendering.
     */
    public boolean requiresSelenium(String make, String model) {
        BikeUrls urls = getUrls(make, model);
        return urls != null && urls.requiresSelenium();
    }

    private BikeUrls getUrls(String make, String model) {
        String key = (make + "|" + model).toLowerCase();
        return URL_REGISTRY.get(key);
    }

    private record BikeUrls(String specsUrl, String fallbackUrl, boolean requiresSelenium) {}
}
