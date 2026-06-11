package com.apexmoto.scraper;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Maps raw scraped key-value pairs from spec tables into the normalized
 * 14-category JSONB structure expected by TechnicalSpecSnapshot.specData.
 *
 * Handles fuzzy matching of scraped labels to canonical keys — different
 * sites use different label text for the same spec (e.g. "Displacement"
 * vs "Engine Capacity" vs "Capacity (cc)").
 */
@Component
@Slf4j
public class SpecDataMapper {

    /**
     * Transform raw scraped key-value data into the structured 14-category format.
     *
     * @param rawSpecs Flat map of label→value scraped from a spec table
     * @return Nested map matching the TechnicalSpecSnapshot JSONB schema
     */
    public Map<String, Object> mapToStructuredSpecs(Map<String, String> rawSpecs) {
        Map<String, Object> structured = new LinkedHashMap<>();

        structured.put("engine", buildEngineSpecs(rawSpecs));
        structured.put("performance", buildPerformanceSpecs(rawSpecs));
        structured.put("fuel_system", buildFuelSystemSpecs(rawSpecs));
        structured.put("transmission", buildTransmissionSpecs(rawSpecs));
        structured.put("suspension", buildSuspensionSpecs(rawSpecs));
        structured.put("brakes", buildBrakeSpecs(rawSpecs));
        structured.put("tyres_wheels", buildTyreSpecs(rawSpecs));
        structured.put("dimensions", buildDimensionSpecs(rawSpecs));
        structured.put("chassis", buildChassisSpecs(rawSpecs));
        structured.put("electronics", buildElectronicsSpecs(rawSpecs));
        structured.put("lighting_cluster", buildLightingSpecs(rawSpecs));
        structured.put("comfort_safety", buildComfortSpecs(rawSpecs));
        structured.put("ownership", buildOwnershipSpecs(rawSpecs));

        return structured;
    }

    // ========================================================================
    // Category Builders — each extracts relevant keys via fuzzy matching
    // ========================================================================

    private Map<String, Object> buildEngineSpecs(Map<String, String> raw) {
        Map<String, Object> engine = new LinkedHashMap<>();
        engine.put("capacity_cc", extractNumeric(findValue(raw,
                "displacement", "engine capacity", "capacity", "cc")));
        engine.put("cylinders", extractNumeric(findValue(raw,
                "cylinders", "no. of cylinders", "cylinder")));
        engine.put("bore_stroke", findValue(raw,
                "bore x stroke", "bore & stroke", "bore stroke", "bore×stroke"));
        engine.put("compression_ratio", findValue(raw,
                "compression ratio", "compression"));
        engine.put("type", findValue(raw,
                "engine type", "type", "engine description"));
        engine.put("max_power", findValue(raw,
                "max power", "maximum power", "power", "peak power"));
        engine.put("max_torque", findValue(raw,
                "max torque", "maximum torque", "torque", "peak torque"));
        engine.put("power_to_weight", findValue(raw,
                "power to weight", "power-to-weight"));
        engine.put("torque_to_weight", findValue(raw,
                "torque to weight", "torque-to-weight"));
        engine.put("redline_rpm", extractNumeric(findValue(raw,
                "redline", "rev limit", "max rpm")));
        return engine;
    }

    private Map<String, Object> buildPerformanceSpecs(Map<String, String> raw) {
        Map<String, Object> perf = new LinkedHashMap<>();
        perf.put("top_speed", findValue(raw,
                "top speed", "max speed", "maximum speed"));
        perf.put("zero_to_sixty", findValue(raw,
                "0-60", "0 to 60", "zero to sixty"));
        perf.put("zero_to_hundred", findValue(raw,
                "0-100", "0 to 100", "zero to hundred"));
        perf.put("quarter_mile", findValue(raw,
                "quarter mile", "1/4 mile"));
        perf.put("roll_on", findValue(raw,
                "roll-on", "roll on", "in-gear acceleration"));
        perf.put("gear_wise_speed", findValue(raw,
                "gear wise speed", "gear-wise", "speed in gears"));
        return perf;
    }

    private Map<String, Object> buildFuelSystemSpecs(Map<String, String> raw) {
        Map<String, Object> fuel = new LinkedHashMap<>();
        fuel.put("type", findValue(raw,
                "fuel system", "fuel supply", "fuel injection", "carburetor", "fi/carb"));
        fuel.put("tank_capacity", findValue(raw,
                "fuel tank", "tank capacity", "fuel capacity", "tank"));
        fuel.put("reserve", findValue(raw,
                "reserve", "reserve fuel", "reserve capacity"));
        fuel.put("mileage", findValue(raw,
                "mileage", "fuel efficiency", "arai mileage", "kmpl"));
        fuel.put("real_world_mileage", findValue(raw,
                "real world mileage", "city mileage", "highway mileage"));
        fuel.put("range", findValue(raw,
                "range", "riding range", "tank range"));
        return fuel;
    }

    private Map<String, Object> buildTransmissionSpecs(Map<String, String> raw) {
        Map<String, Object> trans = new LinkedHashMap<>();
        trans.put("gears", extractNumeric(findValue(raw,
                "gears", "no. of gears", "gear box", "transmission")));
        trans.put("ratios", findValue(raw,
                "gear ratios", "ratios"));
        trans.put("slipper_clutch", extractBoolean(findValue(raw,
                "slipper clutch", "slipper")));
        trans.put("quick_shifter", extractBoolean(findValue(raw,
                "quick shifter", "quickshifter")));
        trans.put("assist_clutch", extractBoolean(findValue(raw,
                "assist clutch", "assist & slipper")));
        trans.put("drive_type", findValue(raw,
                "drive type", "final drive", "drive", "chain/belt/shaft"));
        return trans;
    }

    private Map<String, Object> buildSuspensionSpecs(Map<String, String> raw) {
        Map<String, Object> susp = new LinkedHashMap<>();
        susp.put("front_type", findValue(raw,
                "front suspension", "front fork", "front"));
        susp.put("rear_type", findValue(raw,
                "rear suspension", "rear shock", "rear"));
        susp.put("front_travel", findValue(raw,
                "front travel", "front suspension travel"));
        susp.put("rear_travel", findValue(raw,
                "rear travel", "rear suspension travel"));
        susp.put("adjustability", findValue(raw,
                "adjustability", "suspension adjustability", "adjustable"));
        return susp;
    }

    private Map<String, Object> buildBrakeSpecs(Map<String, String> raw) {
        Map<String, Object> brakes = new LinkedHashMap<>();
        brakes.put("front_disc_size", findValue(raw,
                "front disc", "front brake", "front disc size"));
        brakes.put("rear_disc_size", findValue(raw,
                "rear disc", "rear brake", "rear disc size"));
        brakes.put("drum", findValue(raw, "drum"));
        brakes.put("abs_type", findValue(raw,
                "abs", "abs type", "braking", "cornering abs"));
        brakes.put("brake_brand", findValue(raw,
                "brake brand", "caliper brand", "brake make"));
        return brakes;
    }

    private Map<String, Object> buildTyreSpecs(Map<String, String> raw) {
        Map<String, Object> tyres = new LinkedHashMap<>();
        tyres.put("front_tyre", findValue(raw,
                "front tyre", "front tire", "front tyre size"));
        tyres.put("rear_tyre", findValue(raw,
                "rear tyre", "rear tire", "rear tyre size"));
        tyres.put("tubeless", extractBoolean(findValue(raw,
                "tubeless", "tyre type")));
        tyres.put("radial", extractBoolean(findValue(raw,
                "radial", "radial tyres")));
        tyres.put("wheel_type", findValue(raw,
                "wheel type", "alloy", "spoke", "cast wheel"));
        tyres.put("wheel_size", findValue(raw,
                "wheel size", "rim size"));
        return tyres;
    }

    private Map<String, Object> buildDimensionSpecs(Map<String, String> raw) {
        Map<String, Object> dims = new LinkedHashMap<>();
        dims.put("kerb_weight", findValue(raw,
                "kerb weight", "curb weight", "weight"));
        dims.put("ground_clearance", findValue(raw,
                "ground clearance", "clearance"));
        dims.put("seat_height", findValue(raw,
                "seat height", "saddle height"));
        dims.put("wheelbase", findValue(raw,
                "wheelbase", "wheel base"));
        dims.put("length_width_height", findValue(raw,
                "dimensions", "l x w x h", "length", "overall length"));
        return dims;
    }

    private Map<String, Object> buildChassisSpecs(Map<String, String> raw) {
        Map<String, Object> chassis = new LinkedHashMap<>();
        chassis.put("frame_type", findValue(raw,
                "frame", "frame type", "chassis type"));
        chassis.put("swingarm", findValue(raw,
                "swingarm", "swing arm"));
        return chassis;
    }

    private Map<String, Object> buildElectronicsSpecs(Map<String, String> raw) {
        Map<String, Object> elec = new LinkedHashMap<>();
        elec.put("traction_control", extractBoolean(findValue(raw,
                "traction control", "tc")));
        elec.put("riding_modes", findValue(raw,
                "riding modes", "ride modes", "modes"));
        elec.put("cruise_control", extractBoolean(findValue(raw,
                "cruise control", "cruise")));
        elec.put("launch_control", extractBoolean(findValue(raw,
                "launch control")));
        elec.put("wheelie_control", extractBoolean(findValue(raw,
                "wheelie control", "anti-wheelie")));
        return elec;
    }

    private Map<String, Object> buildLightingSpecs(Map<String, String> raw) {
        Map<String, Object> lighting = new LinkedHashMap<>();
        lighting.put("headlamp_type", findValue(raw,
                "headlamp", "headlight", "head light", "head lamp"));
        lighting.put("drl", extractBoolean(findValue(raw,
                "drl", "daytime running", "day light")));
        lighting.put("indicators", findValue(raw,
                "indicators", "turn indicators", "turn signals"));
        lighting.put("tail_lamp", findValue(raw,
                "tail lamp", "tail light", "tail"));
        lighting.put("display_type", findValue(raw,
                "display", "instrument", "cluster", "speedometer", "console"));
        lighting.put("bluetooth", extractBoolean(findValue(raw,
                "bluetooth", "connectivity")));
        lighting.put("navigation", findValue(raw,
                "navigation", "gps", "turn-by-turn"));
        return lighting;
    }

    private Map<String, Object> buildComfortSpecs(Map<String, String> raw) {
        Map<String, Object> comfort = new LinkedHashMap<>();
        comfort.put("seat_type", findValue(raw,
                "seat type", "seat", "seating"));
        comfort.put("handlebar_position", findValue(raw,
                "handlebar", "handle bar", "handlebar type"));
        comfort.put("footpeg_position", findValue(raw,
                "footpeg", "foot peg", "footrest"));
        comfort.put("wind_protection", findValue(raw,
                "wind protection", "windshield", "windscreen", "fairing"));
        comfort.put("vibrations", findValue(raw,
                "vibration", "vibrations", "vibes"));
        comfort.put("hazard_lights", extractBoolean(findValue(raw,
                "hazard", "hazard lamp", "emergency")));
        comfort.put("kill_switch", extractBoolean(findValue(raw,
                "kill switch", "engine kill")));
        return comfort;
    }

    private Map<String, Object> buildOwnershipSpecs(Map<String, String> raw) {
        Map<String, Object> owner = new LinkedHashMap<>();
        owner.put("service_cost", findValue(raw,
                "service cost", "maintenance cost"));
        owner.put("service_interval", findValue(raw,
                "service interval", "service schedule"));
        owner.put("spare_parts_cost", findValue(raw,
                "spare parts", "parts availability"));
        owner.put("reliability", findValue(raw,
                "reliability", "dependability"));
        owner.put("resale_value", findValue(raw,
                "resale", "resale value", "depreciation"));
        owner.put("warranty", findValue(raw,
                "warranty", "guarantee"));
        return owner;
    }

    // ========================================================================
    // Fuzzy Matching Utilities
    // ========================================================================

    /**
     * Find a value from raw specs using fuzzy label matching.
     * Tries each candidate label against the raw spec keys (case-insensitive, trimmed).
     */
    private String findValue(Map<String, String> raw, String... candidates) {
        for (String candidate : candidates) {
            String normalized = candidate.toLowerCase().trim();
            for (Map.Entry<String, String> entry : raw.entrySet()) {
                String key = entry.getKey().toLowerCase().trim();
                if (key.contains(normalized) || normalized.contains(key)) {
                    return entry.getValue().trim();
                }
            }
        }
        return null;
    }

    /**
     * Extract numeric value from a string (e.g., "349 cc" → 349).
     */
    private Object extractNumeric(String value) {
        if (value == null || value.isBlank()) return null;
        Pattern pattern = Pattern.compile("([\\d,]+\\.?\\d*)");
        Matcher matcher = pattern.matcher(value.replace(",", ""));
        if (matcher.find()) {
            String num = matcher.group(1);
            try {
                if (num.contains(".")) return Double.parseDouble(num);
                return Integer.parseInt(num);
            } catch (NumberFormatException e) {
                return value;
            }
        }
        return value;
    }

    /**
     * Extract boolean from a string value.
     * "Yes", "Available", "Standard", "✓" → true
     * "No", "N/A", "Not Available", "✗" → false
     */
    private Object extractBoolean(String value) {
        if (value == null || value.isBlank()) return null;
        String lower = value.toLowerCase().trim();
        if (lower.matches("yes|available|standard|✓|true|equipped|included")) return true;
        if (lower.matches("no|n/a|not available|✗|false|absent|optional")) return false;
        return value; // Return raw value if ambiguous
    }
}
