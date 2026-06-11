import json
import urllib.request
import urllib.parse
import ssl
import sys
import time

def fetch_wiki_image(page_title):
    if not page_title:
        return "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=80"
    try:
        url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(page_title)}"
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        
        req = urllib.request.Request(url, headers={'User-Agent': 'ApexMoto/1.0'})
        with urllib.request.urlopen(req, context=ctx) as response:
            data = json.loads(response.read().decode())
            if 'originalimage' in data and 'source' in data['originalimage']:
                return data['originalimage']['source']
            elif 'thumbnail' in data and 'source' in data['thumbnail']:
                return data['thumbnail']['source']
    except Exception as e:
        print(f"  [WARN] Failed to fetch {page_title}: {e}")
    return "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=80" # Fallback

def build_spec(engine, perf, fuel, trans, susp, brakes, tyres, dims, chassis, elec, light, comfort, owner):
    return {
        "engine": engine, "performance": perf, "fuel_system": fuel, "transmission": trans,
        "suspension": susp, "brakes": brakes, "tyres_wheels": tyres, "dimensions": dims,
        "chassis": chassis, "electronics": elec, "lighting_cluster": light, "comfort_safety": comfort,
        "ownership": owner
    }

bikes_data = []

# =====================================================================
# BRACKET A: ₹1 Lakh - ₹2 Lakhs (Commuter, Entry Sport, Entry Naked)
# =====================================================================

bikes_data.append({
    "make": "TVS", "model": "Apache RTR 160 4V", "style": "NAKED", "wiki": "TVS_Apache", "price": 125000,
    "specs": build_spec(
        {"capacity_cc": 159.7, "cylinders": 1, "max_power": "17.55 bhp @ 9250 rpm", "max_torque": "14.73 Nm @ 7250 rpm", "type": "Oil Cooled, 4-Valve, Single Cylinder"},
        {"top_speed": "114 km/h", "zero_to_sixty": "4.8 sec", "zero_to_hundred": "15.9 sec"},
        {"type": "Fuel Injection", "tank_capacity": "12 L", "mileage": "45 kmpl"},
        {"gears": 5, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": False},
        {"front_type": "Telescopic Fork", "rear_type": "Showa Monoshock"},
        {"front_disc_size": "270mm", "abs_type": "Single-Channel ABS"},
        {"front_tyre": "90/90-17", "rear_tyre": "130/70-17", "wheel_type": "Alloy"},
        {"kerb_weight": "146 kg", "seat_height": "800 mm", "ground_clearance": "180 mm"},
        {"frame_type": "Double Cradle Split Synchro Stiff Frame"},
        {"traction_control": False, "riding_modes": "Sport, Urban, Rain"},
        {"headlamp_type": "LED", "display_type": "Digital LCD with SmartXonnect"},
        {"seat_type": "Single Piece", "hazard_lights": False},
        {"service_interval": "3,000 km", "warranty": "5 years / 60,000 km"}
    )
})

bikes_data.append({
    "make": "TVS", "model": "Apache RTR 200 4V", "style": "NAKED", "wiki": "TVS_Apache", "price": 147000,
    "specs": build_spec(
        {"capacity_cc": 197.75, "cylinders": 1, "max_power": "20.82 bhp @ 9000 rpm", "max_torque": "17.25 Nm @ 7250 rpm", "type": "Oil Cooled, 4-Valve"},
        {"top_speed": "127 km/h", "zero_to_sixty": "3.9 sec", "zero_to_hundred": "12.1 sec"},
        {"type": "Fuel Injection", "tank_capacity": "12 L", "mileage": "38 kmpl"},
        {"gears": 5, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "Showa Telescopic Fork (Adjustable)", "rear_type": "Showa Monoshock"},
        {"front_disc_size": "270mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "90/90-17", "rear_tyre": "130/70-17", "wheel_type": "Alloy"},
        {"kerb_weight": "152 kg", "seat_height": "800 mm", "ground_clearance": "180 mm"},
        {"frame_type": "Double Cradle Split Synchro Stiff Frame"},
        {"traction_control": False, "riding_modes": "Sport, Urban, Rain"},
        {"headlamp_type": "LED", "display_type": "Digital LCD with SmartXonnect"},
        {"seat_type": "Split Seat", "hazard_lights": False},
        {"service_interval": "3,000 km", "warranty": "5 years / 60,000 km"}
    )
})

bikes_data.append({
    "make": "Bajaj", "model": "Pulsar NS200", "style": "NAKED", "wiki": "Bajaj_Pulsar", "price": 142000,
    "specs": build_spec(
        {"capacity_cc": 199.5, "cylinders": 1, "max_power": "24.5 bhp @ 9750 rpm", "max_torque": "18.74 Nm @ 8000 rpm", "type": "Liquid Cooled, 4-Valve, Triple Spark"},
        {"top_speed": "136 km/h", "zero_to_sixty": "3.8 sec", "zero_to_hundred": "10.5 sec"},
        {"type": "Fuel Injection", "tank_capacity": "12 L", "mileage": "36 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": False},
        {"front_type": "USD Fork", "rear_type": "Nitrox Monoshock"},
        {"front_disc_size": "300mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "100/80-17", "rear_tyre": "130/70-17", "wheel_type": "Alloy"},
        {"kerb_weight": "158 kg", "seat_height": "805 mm", "ground_clearance": "168 mm"},
        {"frame_type": "Perimeter Frame"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "Halogen (New model has LED)", "display_type": "Semi-Digital"},
        {"seat_type": "Split Seat", "hazard_lights": False},
        {"service_interval": "5,000 km", "warranty": "5 years / 75,000 km"}
    )
})

bikes_data.append({
    "make": "Yamaha", "model": "MT-15 V2", "style": "NAKED", "wiki": "Yamaha_MT-15", "price": 168000,
    "specs": build_spec(
        {"capacity_cc": 155, "cylinders": 1, "max_power": "18.4 bhp @ 10000 rpm", "max_torque": "14.1 Nm @ 7500 rpm", "type": "Liquid Cooled, 4-Valve, VVA"},
        {"top_speed": "130 km/h", "zero_to_sixty": "4.1 sec", "zero_to_hundred": "13.0 sec"},
        {"type": "Fuel Injection", "tank_capacity": "10 L", "mileage": "48 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "37mm USD Fork", "rear_type": "Linked Monoshock"},
        {"front_disc_size": "282mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "100/80-17", "rear_tyre": "140/70-R17 Radial", "wheel_type": "Alloy"},
        {"kerb_weight": "141 kg", "seat_height": "810 mm", "ground_clearance": "170 mm"},
        {"frame_type": "Deltabox Frame"},
        {"traction_control": True, "riding_modes": "N/A"},
        {"headlamp_type": "LED Projector", "display_type": "LCD with Y-Connect"},
        {"seat_type": "Single Piece", "hazard_lights": False},
        {"service_interval": "4,000 km", "warranty": "2 years / 30,000 km"}
    )
})

bikes_data.append({
    "make": "Yamaha", "model": "R15 V4", "style": "SPORT", "wiki": "Yamaha_YZF-R15", "price": 182000,
    "specs": build_spec(
        {"capacity_cc": 155, "cylinders": 1, "max_power": "18.4 bhp @ 10000 rpm", "max_torque": "14.2 Nm @ 7500 rpm", "type": "Liquid Cooled, 4-Valve, VVA"},
        {"top_speed": "140 km/h", "zero_to_sixty": "3.9 sec", "zero_to_hundred": "11.5 sec"},
        {"type": "Fuel Injection", "tank_capacity": "11 L", "mileage": "45 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": True, "slipper_clutch": True},
        {"front_type": "37mm USD Fork", "rear_type": "Linked Monoshock"},
        {"front_disc_size": "282mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "100/80-17", "rear_tyre": "140/70-R17 Radial", "wheel_type": "Alloy"},
        {"kerb_weight": "141 kg", "seat_height": "815 mm", "ground_clearance": "170 mm"},
        {"frame_type": "Deltabox Frame"},
        {"traction_control": True, "riding_modes": "Track, Street"},
        {"headlamp_type": "LED Projector", "display_type": "LCD with Y-Connect"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "4,000 km", "warranty": "2 years / 30,000 km"}
    )
})

bikes_data.append({
    "make": "Hero", "model": "Xpulse 200 4V", "style": "ADVENTURE", "wiki": "Hero_Motocorp", "price": 146000,
    "specs": build_spec(
        {"capacity_cc": 199.6, "cylinders": 1, "max_power": "19.1 bhp @ 8500 rpm", "max_torque": "17.35 Nm @ 6500 rpm", "type": "Oil Cooled, 4-Valve"},
        {"top_speed": "115 km/h", "zero_to_sixty": "4.5 sec", "zero_to_hundred": "16.0 sec"},
        {"type": "Fuel Injection", "tank_capacity": "13 L", "mileage": "40 kmpl"},
        {"gears": 5, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": False},
        {"front_type": "Telescopic Fork, 190mm travel", "rear_type": "Monoshock, 170mm travel"},
        {"front_disc_size": "276mm", "abs_type": "Single-Channel ABS (3 Modes)"},
        {"front_tyre": "90/90-21", "rear_tyre": "120/80-18", "wheel_type": "Spoke"},
        {"kerb_weight": "159 kg", "seat_height": "825 mm", "ground_clearance": "220 mm"},
        {"frame_type": "Diamond Frame"},
        {"traction_control": False, "riding_modes": "Road, Off-Road, Rally (ABS modes)"},
        {"headlamp_type": "LED", "display_type": "Digital LCD with Bluetooth"},
        {"seat_type": "Single Piece", "hazard_lights": False},
        {"service_interval": "3,000 km", "warranty": "5 years / 70,000 km"}
    )
})

bikes_data.append({
    "make": "Suzuki", "model": "Gixxer SF 250", "style": "SPORT", "wiki": "Suzuki_Gixxer", "price": 192000,
    "specs": build_spec(
        {"capacity_cc": 249, "cylinders": 1, "max_power": "26.5 bhp @ 9300 rpm", "max_torque": "22.2 Nm @ 7300 rpm", "type": "Oil Cooled, 4-Valve (SOCS)"},
        {"top_speed": "150 km/h", "zero_to_sixty": "3.3 sec", "zero_to_hundred": "8.8 sec"},
        {"type": "Fuel Injection", "tank_capacity": "12 L", "mileage": "38 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": False},
        {"front_type": "Telescopic Fork", "rear_type": "Swingarm Monoshock"},
        {"front_disc_size": "300mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "110/70-17R", "rear_tyre": "150/60-17R", "wheel_type": "Alloy"},
        {"kerb_weight": "161 kg", "seat_height": "800 mm", "ground_clearance": "165 mm"},
        {"frame_type": "Diamond"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "Digital LCD with Ride Connect"},
        {"seat_type": "Split Seat", "hazard_lights": False},
        {"service_interval": "4,000 km", "warranty": "2 years / 30,000 km"}
    )
})

bikes_data.append({
    "make": "Honda", "model": "Hornet 2.0", "style": "NAKED", "wiki": "Honda_CB_series", "price": 139000,
    "specs": build_spec(
        {"capacity_cc": 184.4, "cylinders": 1, "max_power": "17.26 bhp @ 8500 rpm", "max_torque": "15.9 Nm @ 6000 rpm", "type": "Air Cooled, 2-Valve"},
        {"top_speed": "115 km/h", "zero_to_sixty": "4.2 sec", "zero_to_hundred": "15.0 sec"},
        {"type": "Fuel Injection", "tank_capacity": "12 L", "mileage": "45 kmpl"},
        {"gears": 5, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "USD Fork", "rear_type": "Monoshock"},
        {"front_disc_size": "276mm", "abs_type": "Single-Channel ABS"},
        {"front_tyre": "110/70-17", "rear_tyre": "140/70-17", "wheel_type": "Alloy"},
        {"kerb_weight": "142 kg", "seat_height": "790 mm", "ground_clearance": "167 mm"},
        {"frame_type": "Diamond Frame"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "Digital LCD"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "4,000 km", "warranty": "3 years / 42,000 km"}
    )
})

bikes_data.append({
    "make": "Royal Enfield", "model": "Hunter 350", "style": "NAKED", "wiki": "Royal_Enfield_Hunter_350", "price": 149900,
    "specs": build_spec(
        {"capacity_cc": 349.34, "cylinders": 1, "max_power": "20.2 bhp @ 6100 rpm", "max_torque": "27 Nm @ 4000 rpm", "type": "Air-Oil Cooled, 2-Valve"},
        {"top_speed": "114 km/h", "zero_to_sixty": "5.2 sec", "zero_to_hundred": "14.5 sec"},
        {"type": "Fuel Injection", "tank_capacity": "13 L", "mileage": "36 kmpl"},
        {"gears": 5, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": False},
        {"front_type": "41mm Telescopic Fork", "rear_type": "Twin Tube Emulsion Shock"},
        {"front_disc_size": "300mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "110/70-17", "rear_tyre": "140/70-17", "wheel_type": "Alloy"},
        {"kerb_weight": "181 kg", "seat_height": "790 mm", "ground_clearance": "150 mm"},
        {"frame_type": "Twin Downtube Spine Frame"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "Halogen", "display_type": "Analogue-Digital"},
        {"seat_type": "Single Piece", "hazard_lights": True},
        {"service_interval": "10,000 km", "warranty": "3 years / 30,000 km"}
    )
})

bikes_data.append({
    "make": "Bajaj", "model": "Pulsar N160", "style": "NAKED", "wiki": "Bajaj_Pulsar", "price": 130000,
    "specs": build_spec(
        {"capacity_cc": 164.82, "cylinders": 1, "max_power": "16 bhp @ 8750 rpm", "max_torque": "14.65 Nm @ 6750 rpm", "type": "Oil Cooled, 2-Valve"},
        {"top_speed": "115 km/h", "zero_to_sixty": "4.7 sec", "zero_to_hundred": "15.8 sec"},
        {"type": "Fuel Injection", "tank_capacity": "14 L", "mileage": "48 kmpl"},
        {"gears": 5, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": False},
        {"front_type": "Telescopic Fork (USD on new variant)", "rear_type": "Nitrox Monoshock"},
        {"front_disc_size": "300mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "100/80-17", "rear_tyre": "130/70-17", "wheel_type": "Alloy"},
        {"kerb_weight": "152 kg", "seat_height": "795 mm", "ground_clearance": "165 mm"},
        {"frame_type": "Tubular Frame"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED Projector", "display_type": "Digital LCD"},
        {"seat_type": "Split Seat", "hazard_lights": False},
        {"service_interval": "5,000 km", "warranty": "5 years / 75,000 km"}
    )
})

# =====================================================================
# BRACKET B: ₹2 Lakhs - ₹3.5 Lakhs (Premium Commuter, Entry Sport, ADV)
# =====================================================================

bikes_data.append({
    "make": "Royal Enfield", "model": "Classic 350", "style": "CLASSIC", "wiki": "Royal_Enfield_Classic", "price": 193000,
    "specs": build_spec(
        {"capacity_cc": 349.34, "cylinders": 1, "max_power": "20.2 bhp @ 6100 rpm", "max_torque": "27 Nm @ 4000 rpm", "type": "Air-Oil Cooled, 2-Valve"},
        {"top_speed": "112 km/h", "zero_to_sixty": "5.5 sec", "zero_to_hundred": "15.2 sec"},
        {"type": "Fuel Injection", "tank_capacity": "13 L", "mileage": "35 kmpl"},
        {"gears": 5, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": False},
        {"front_type": "41mm Telescopic Fork", "rear_type": "Twin Tube Emulsion Shock"},
        {"front_disc_size": "300mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "100/90-19", "rear_tyre": "120/80-18", "wheel_type": "Spoke/Alloy"},
        {"kerb_weight": "195 kg", "seat_height": "805 mm", "ground_clearance": "170 mm"},
        {"frame_type": "Twin Downtube Spine Frame"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "Halogen", "display_type": "Analogue-Digital"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "10,000 km", "warranty": "3 years / 30,000 km"}
    )
})

bikes_data.append({
    "make": "Royal Enfield", "model": "Himalayan 450", "style": "ADVENTURE", "wiki": "Royal_Enfield_Himalayan", "price": 285000,
    "specs": build_spec(
        {"capacity_cc": 452, "cylinders": 1, "max_power": "40.02 bhp @ 8000 rpm", "max_torque": "40 Nm @ 5500 rpm", "type": "Liquid Cooled, 4-Valve, Sherpa"},
        {"top_speed": "155 km/h", "zero_to_sixty": "3.1 sec", "zero_to_hundred": "7.5 sec"},
        {"type": "Ride-by-Wire Fuel Injection", "tank_capacity": "17 L", "mileage": "28 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "43mm Showa USD Fork (200mm travel)", "rear_type": "Linked Monoshock (200mm travel)"},
        {"front_disc_size": "320mm", "abs_type": "Dual-Channel ABS (Switchable)"},
        {"front_tyre": "90/90-21", "rear_tyre": "140/80-17", "wheel_type": "Spoke (Tubeless ready)"},
        {"kerb_weight": "196 kg", "seat_height": "825 mm (adjustable)", "ground_clearance": "230 mm"},
        {"frame_type": "Steel Twin Spar Tubular Frame"},
        {"traction_control": False, "riding_modes": "Eco, Performance"},
        {"headlamp_type": "LED", "display_type": "4-inch TFT with Google Maps"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "10,000 km", "warranty": "3 years / 30,000 km"}
    )
})

bikes_data.append({
    "make": "KTM", "model": "390 Duke", "style": "NAKED", "wiki": "KTM_390_Duke", "price": 310000,
    "specs": build_spec(
        {"capacity_cc": 398.6, "cylinders": 1, "max_power": "45.3 bhp @ 8500 rpm", "max_torque": "39 Nm @ 6500 rpm", "type": "Liquid Cooled, 4-Valve, DOHC"},
        {"top_speed": "165 km/h", "zero_to_sixty": "2.6 sec", "zero_to_hundred": "5.9 sec"},
        {"type": "Ride-by-Wire Fuel Injection", "tank_capacity": "15 L", "mileage": "28 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": True, "slipper_clutch": True},
        {"front_type": "43mm WP APEX USD Fork (Adjustable)", "rear_type": "WP APEX Monoshock (Adjustable)"},
        {"front_disc_size": "320mm", "abs_type": "Dual-Channel Cornering ABS (Supermoto Mode)"},
        {"front_tyre": "110/70-17", "rear_tyre": "150/60-17", "wheel_type": "Alloy"},
        {"kerb_weight": "168 kg", "seat_height": "820 mm", "ground_clearance": "183 mm"},
        {"frame_type": "Steel Trellis Frame with Die-Cast Subframe"},
        {"traction_control": True, "riding_modes": "Street, Rain, Track"},
        {"headlamp_type": "LED", "display_type": "5-inch TFT Color Display"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "7,500 km", "warranty": "2 years / 30,000 km"}
    )
})

bikes_data.append({
    "make": "Triumph", "model": "Speed 400", "style": "NAKED", "wiki": "Triumph_Speed_400", "price": 233000,
    "specs": build_spec(
        {"capacity_cc": 398.15, "cylinders": 1, "max_power": "39.5 bhp @ 8000 rpm", "max_torque": "37.5 Nm @ 6500 rpm", "type": "Liquid Cooled, 4-Valve, DOHC"},
        {"top_speed": "145 km/h", "zero_to_sixty": "2.8 sec", "zero_to_hundred": "6.5 sec"},
        {"type": "Ride-by-Wire Fuel Injection", "tank_capacity": "13 L", "mileage": "29 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "43mm USD Fork", "rear_type": "Monoshock"},
        {"front_disc_size": "300mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "110/70-R17", "rear_tyre": "150/60-R17", "wheel_type": "Alloy"},
        {"kerb_weight": "176 kg", "seat_height": "790 mm", "ground_clearance": "158 mm"},
        {"frame_type": "Tubular Steel with Bolt-on Subframe"},
        {"traction_control": True, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "Analogue with LCD Screen"},
        {"seat_type": "Single Piece", "hazard_lights": True},
        {"service_interval": "16,000 km", "warranty": "2 years / Unlimited km"}
    )
})

bikes_data.append({
    "make": "Triumph", "model": "Scrambler 400X", "style": "SCRAMBLER", "wiki": "Triumph_Scrambler_400_X", "price": 263000,
    "specs": build_spec(
        {"capacity_cc": 398.15, "cylinders": 1, "max_power": "39.5 bhp @ 8000 rpm", "max_torque": "37.5 Nm @ 6500 rpm", "type": "Liquid Cooled, 4-Valve, DOHC"},
        {"top_speed": "140 km/h", "zero_to_sixty": "2.9 sec", "zero_to_hundred": "6.8 sec"},
        {"type": "Ride-by-Wire Fuel Injection", "tank_capacity": "13 L", "mileage": "28 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "43mm USD Fork (150mm travel)", "rear_type": "Monoshock (150mm travel)"},
        {"front_disc_size": "320mm", "abs_type": "Dual-Channel ABS (Switchable)"},
        {"front_tyre": "100/90-19", "rear_tyre": "140/80-17", "wheel_type": "Alloy"},
        {"kerb_weight": "185 kg", "seat_height": "835 mm", "ground_clearance": "195 mm"},
        {"frame_type": "Tubular Steel with Bolt-on Subframe"},
        {"traction_control": True, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "Analogue with LCD Screen"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "16,000 km", "warranty": "2 years / Unlimited km"}
    )
})

bikes_data.append({
    "make": "Bajaj", "model": "Dominar 400", "style": "CRUISER", "wiki": "Bajaj_Dominar_400", "price": 230000,
    "specs": build_spec(
        {"capacity_cc": 373.3, "cylinders": 1, "max_power": "39.42 bhp @ 8800 rpm", "max_torque": "35 Nm @ 6500 rpm", "type": "Liquid Cooled, 4-Valve, Triple Spark"},
        {"top_speed": "155 km/h", "zero_to_sixty": "2.8 sec", "zero_to_hundred": "7.1 sec"},
        {"type": "Fuel Injection", "tank_capacity": "13 L", "mileage": "27 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "43mm USD Fork", "rear_type": "Nitrox Monoshock"},
        {"front_disc_size": "320mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "110/70-R17", "rear_tyre": "150/60-R17", "wheel_type": "Alloy"},
        {"kerb_weight": "193 kg", "seat_height": "800 mm", "ground_clearance": "157 mm"},
        {"frame_type": "Beam Type Perimeter Frame"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "Dual Digital LCD"},
        {"seat_type": "Split Seat", "hazard_lights": False},
        {"service_interval": "5,000 km", "warranty": "5 years / 75,000 km"}
    )
})

bikes_data.append({
    "make": "TVS", "model": "Apache RR310", "style": "SPORT", "wiki": "TVS_Apache_RR_310", "price": 272000,
    "specs": build_spec(
        {"capacity_cc": 312.2, "cylinders": 1, "max_power": "33.5 bhp @ 9700 rpm", "max_torque": "27.3 Nm @ 7700 rpm", "type": "Liquid Cooled, 4-Valve, Reverse Inclined"},
        {"top_speed": "160 km/h", "zero_to_sixty": "2.9 sec", "zero_to_hundred": "7.1 sec"},
        {"type": "Ride-by-Wire Fuel Injection", "tank_capacity": "11 L", "mileage": "30 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": True, "slipper_clutch": True},
        {"front_type": "KYB USD Fork", "rear_type": "KYB Monoshock"},
        {"front_disc_size": "300mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "110/70-R17", "rear_tyre": "150/60-R17", "wheel_type": "Alloy"},
        {"kerb_weight": "174 kg", "seat_height": "810 mm", "ground_clearance": "180 mm"},
        {"frame_type": "Trellis Frame"},
        {"traction_control": False, "riding_modes": "Sport, Track, Urban, Rain"},
        {"headlamp_type": "Bi-LED Projector", "display_type": "TFT Vertical Screen"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "5,000 km", "warranty": "5 years / 60,000 km"}
    )
})

bikes_data.append({
    "make": "Harley-Davidson", "model": "X440", "style": "CRUISER", "wiki": "Harley-Davidson_X440", "price": 240000,
    "specs": build_spec(
        {"capacity_cc": 440, "cylinders": 1, "max_power": "27 bhp @ 6000 rpm", "max_torque": "38 Nm @ 4000 rpm", "type": "Air-Oil Cooled, 2-Valve"},
        {"top_speed": "130 km/h", "zero_to_sixty": "4.1 sec", "zero_to_hundred": "11.0 sec"},
        {"type": "Fuel Injection", "tank_capacity": "13.5 L", "mileage": "35 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "43mm KYB USD Fork", "rear_type": "Gas filled Twin Shocks"},
        {"front_disc_size": "320mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "100/90-18", "rear_tyre": "140/70-17", "wheel_type": "Alloy / Spoke (Variant)"},
        {"kerb_weight": "190.5 kg", "seat_height": "805 mm", "ground_clearance": "170 mm"},
        {"frame_type": "Trellis Frame"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "TFT Display with Bluetooth"},
        {"seat_type": "Single Piece", "hazard_lights": True},
        {"service_interval": "10,000 km", "warranty": "2 years"}
    )
})

bikes_data.append({
    "make": "Honda", "model": "CB350 Hness", "style": "CLASSIC", "wiki": "Honda_CB350", "price": 210000,
    "specs": build_spec(
        {"capacity_cc": 348.36, "cylinders": 1, "max_power": "20.78 bhp @ 5500 rpm", "max_torque": "30 Nm @ 3000 rpm", "type": "Air Cooled, 4-Stroke"},
        {"top_speed": "125 km/h", "zero_to_sixty": "4.5 sec", "zero_to_hundred": "13.5 sec"},
        {"type": "PGM-FI", "tank_capacity": "15 L", "mileage": "35 kmpl"},
        {"gears": 5, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "Telescopic Fork", "rear_type": "Twin Shock"},
        {"front_disc_size": "310mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "100/90-19", "rear_tyre": "130/70-18", "wheel_type": "Alloy"},
        {"kerb_weight": "181 kg", "seat_height": "800 mm", "ground_clearance": "166 mm"},
        {"frame_type": "Half Duplex Cradle"},
        {"traction_control": True, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "Analogue-Digital with HSVCS"},
        {"seat_type": "Single Piece", "hazard_lights": True},
        {"service_interval": "6,000 km", "warranty": "3 years / 42,000 km"}
    )
})

bikes_data.append({
    "make": "Suzuki", "model": "V-Strom SX 250", "style": "ADVENTURE", "wiki": "Suzuki_V-Strom_250", "price": 212000,
    "specs": build_spec(
        {"capacity_cc": 249, "cylinders": 1, "max_power": "26.1 bhp @ 9300 rpm", "max_torque": "22.2 Nm @ 7300 rpm", "type": "Oil Cooled, 4-Valve (SOCS)"},
        {"top_speed": "145 km/h", "zero_to_sixty": "3.8 sec", "zero_to_hundred": "9.5 sec"},
        {"type": "Fuel Injection", "tank_capacity": "12 L", "mileage": "36 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": False},
        {"front_type": "Telescopic Fork", "rear_type": "Swingarm Monoshock"},
        {"front_disc_size": "300mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "100/90-19", "rear_tyre": "140/70-17", "wheel_type": "Alloy"},
        {"kerb_weight": "167 kg", "seat_height": "835 mm", "ground_clearance": "205 mm"},
        {"frame_type": "Diamond"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "LCD with Bluetooth"},
        {"seat_type": "Split Seat", "hazard_lights": False},
        {"service_interval": "4,000 km", "warranty": "2 years / 30,000 km"}
    )
})

# =====================================================================
# BRACKET C: ₹4 Lakhs+ (Premium & Superbikes)
# =====================================================================

bikes_data.append({
    "make": "Kawasaki", "model": "Ninja ZX-10R", "style": "SPORT", "wiki": "Kawasaki_Ninja_ZX-10R", "price": 1650000,
    "specs": build_spec(
        {"capacity_cc": 998, "cylinders": 4, "max_power": "200.2 bhp @ 13200 rpm", "max_torque": "114.9 Nm @ 11400 rpm", "type": "Liquid Cooled, In-Line 4"},
        {"top_speed": "299 km/h (limited)", "zero_to_sixty": "2.9 sec", "zero_to_hundred": "5.5 sec"},
        {"type": "Fuel Injection", "tank_capacity": "17 L", "mileage": "15 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": True, "slipper_clutch": True},
        {"front_type": "43mm Showa BFF USD", "rear_type": "Showa BFRC Lite Monoshock"},
        {"front_disc_size": "330mm", "abs_type": "Cornering ABS (KIBS)"},
        {"front_tyre": "120/70-ZR17", "rear_tyre": "190/55-ZR17", "wheel_type": "Alloy"},
        {"kerb_weight": "207 kg", "seat_height": "835 mm", "ground_clearance": "135 mm"},
        {"frame_type": "Twin Spar Cast Aluminium"},
        {"traction_control": True, "riding_modes": "Sport, Road, Rain, Rider"},
        {"headlamp_type": "LED", "display_type": "TFT Color"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "6,000 km", "warranty": "2 years"}
    )
})

bikes_data.append({
    "make": "Suzuki", "model": "Hayabusa", "style": "SPORT", "wiki": "Suzuki_Hayabusa", "price": 1690000,
    "specs": build_spec(
        {"capacity_cc": 1340, "cylinders": 4, "max_power": "187.3 bhp @ 9700 rpm", "max_torque": "150 Nm @ 7000 rpm", "type": "Liquid Cooled, In-Line 4"},
        {"top_speed": "299 km/h (limited)", "zero_to_sixty": "2.8 sec", "zero_to_hundred": "5.4 sec"},
        {"type": "Fuel Injection", "tank_capacity": "20 L", "mileage": "17 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": True, "slipper_clutch": True},
        {"front_type": "43mm KYB USD", "rear_type": "KYB Monoshock"},
        {"front_disc_size": "320mm", "abs_type": "Cornering ABS"},
        {"front_tyre": "120/70-ZR17", "rear_tyre": "190/50-ZR17", "wheel_type": "Alloy"},
        {"kerb_weight": "266 kg", "seat_height": "800 mm", "ground_clearance": "125 mm"},
        {"frame_type": "Twin Spar Aluminium"},
        {"traction_control": True, "riding_modes": "SDMS (A, B, C)"},
        {"headlamp_type": "LED", "display_type": "TFT + Analog Dials"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "6,000 km", "warranty": "2 years"}
    )
})

bikes_data.append({
    "make": "BMW", "model": "S 1000 RR", "style": "SPORT", "wiki": "BMW_S1000RR", "price": 2050000,
    "specs": build_spec(
        {"capacity_cc": 999, "cylinders": 4, "max_power": "206.5 bhp @ 13750 rpm", "max_torque": "113 Nm @ 11000 rpm", "type": "Liquid Cooled, In-Line 4, ShiftCam"},
        {"top_speed": "299 km/h", "zero_to_sixty": "3.0 sec", "zero_to_hundred": "5.6 sec"},
        {"type": "Electronic Injection", "tank_capacity": "16.5 L", "mileage": "15.6 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": True, "slipper_clutch": True},
        {"front_type": "45mm USD Fork", "rear_type": "WSB Monoshock"},
        {"front_disc_size": "320mm", "abs_type": "BMW Motorrad Race ABS Pro"},
        {"front_tyre": "120/70-ZR17", "rear_tyre": "190/55-ZR17", "wheel_type": "Cast Aluminium"},
        {"kerb_weight": "197 kg", "seat_height": "824 mm", "ground_clearance": "140 mm"},
        {"frame_type": "Aluminium Composite Bridge"},
        {"traction_control": True, "riding_modes": "Rain, Road, Dynamic, Race"},
        {"headlamp_type": "LED", "display_type": "6.5-inch TFT"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "10,000 km", "warranty": "3 years"}
    )
})

bikes_data.append({
    "make": "Ducati", "model": "Panigale V4", "style": "SPORT", "wiki": "Ducati_Panigale_V4", "price": 2770000,
    "specs": build_spec(
        {"capacity_cc": 1103, "cylinders": 4, "max_power": "212.5 bhp @ 13000 rpm", "max_torque": "123.6 Nm @ 9500 rpm", "type": "Liquid Cooled, Desmosedici Stradale 90° V4"},
        {"top_speed": "299 km/h", "zero_to_sixty": "2.8 sec", "zero_to_hundred": "5.3 sec"},
        {"type": "Electronic Fuel Injection", "tank_capacity": "17 L", "mileage": "13 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": True, "slipper_clutch": True},
        {"front_type": "43mm Showa BPF", "rear_type": "Sachs Monoshock"},
        {"front_disc_size": "330mm", "abs_type": "Cornering ABS EVO"},
        {"front_tyre": "120/70-ZR17", "rear_tyre": "200/60-ZR17", "wheel_type": "Alloy"},
        {"kerb_weight": "198.5 kg", "seat_height": "850 mm", "ground_clearance": "125 mm"},
        {"frame_type": "Aluminium Alloy Front Frame"},
        {"traction_control": True, "riding_modes": "Race A, Race B, Sport, Street"},
        {"headlamp_type": "LED", "display_type": "5-inch TFT"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "12,000 km", "warranty": "2 years"}
    )
})

bikes_data.append({
    "make": "Honda", "model": "CRF1100L Africa Twin", "style": "ADVENTURE", "wiki": "Honda_Africa_Twin", "price": 1600000,
    "specs": build_spec(
        {"capacity_cc": 1084, "cylinders": 2, "max_power": "97.89 bhp @ 7500 rpm", "max_torque": "103 Nm @ 6000 rpm", "type": "Liquid Cooled, Parallel Twin"},
        {"top_speed": "210 km/h", "zero_to_sixty": "4.1 sec", "zero_to_hundred": "11.2 sec"},
        {"type": "PGM-FI", "tank_capacity": "24.8 L (Adventure Sports)", "mileage": "20 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "45mm Showa USD", "rear_type": "Showa Monoshock"},
        {"front_disc_size": "310mm", "abs_type": "Dual-Channel ABS (Switchable)"},
        {"front_tyre": "90/90-21", "rear_tyre": "150/70-18", "wheel_type": "Spoke (Tubeless)"},
        {"kerb_weight": "239 kg", "seat_height": "810/830 mm", "ground_clearance": "210 mm"},
        {"frame_type": "Semi-Double Cradle Steel"},
        {"traction_control": True, "riding_modes": "Tour, Urban, Gravel, Off-Road"},
        {"headlamp_type": "LED with DRL", "display_type": "6.5-inch TFT Touchscreen with Apple CarPlay"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "12,000 km", "warranty": "2 years"}
    )
})


print("Generating bikes.json... fetching wiki images takes a moment.")
for idx, bike in enumerate(bikes_data):
    sys.stdout.write(f"\rFetching image {idx+1}/{len(bikes_data)}: {bike['model']}...")
    sys.stdout.flush()
    img_url = fetch_wiki_image(bike['wiki'])
    bike["heroImageUrl"] = img_url
    bike["tagLine"] = f"The Ultimate {bike['style']} Machine"
    bike["basePrice"] = bike["price"]
    bike["specs2024"] = bike["specs"]
    del bike["specs"]
    del bike["wiki"]
    del bike["price"]
    time.sleep(0.1) # Be nice to wikipedia API

print("\nWriting to bikes.json...")
with open('bikes.json', 'w', encoding='utf-8') as f:
    json.dump(bikes_data, f, indent=2, ensure_ascii=False)
print("Complete!")
