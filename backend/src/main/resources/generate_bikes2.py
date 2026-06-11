import json
import urllib.request
import urllib.parse
import ssl
import sys
import time
import os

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
        pass
    return "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=80"

def build_spec(engine, perf, fuel, trans, susp, brakes, tyres, dims, chassis, elec, light, comfort, owner):
    return {
        "engine": engine, "performance": perf, "fuel_system": fuel, "transmission": trans,
        "suspension": susp, "brakes": brakes, "tyres_wheels": tyres, "dimensions": dims,
        "chassis": chassis, "electronics": elec, "lighting_cluster": light, "comfort_safety": comfort,
        "ownership": owner
    }

bikes_data = []

# =====================================================================
# MORE BRACKET A (1-2 Lakhs)
# =====================================================================

bikes_data.append({
    "make": "Yamaha", "model": "FZ-S FI V4", "style": "NAKED", "wiki": "Yamaha_FZ16", "price": 129000,
    "specs": build_spec(
        {"capacity_cc": 149, "cylinders": 1, "max_power": "12.4 bhp @ 7250 rpm", "max_torque": "13.3 Nm @ 5500 rpm", "type": "Air Cooled, 2-Valve"},
        {"top_speed": "115 km/h", "zero_to_sixty": "5.5 sec", "zero_to_hundred": "16.0 sec"},
        {"type": "Fuel Injection", "tank_capacity": "13 L", "mileage": "45 kmpl"},
        {"gears": 5, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": False},
        {"front_type": "Telescopic Fork", "rear_type": "Monoshock"},
        {"front_disc_size": "282mm", "abs_type": "Single-Channel ABS"},
        {"front_tyre": "100/80-17", "rear_tyre": "140/60-R17", "wheel_type": "Alloy"},
        {"kerb_weight": "136 kg", "seat_height": "790 mm", "ground_clearance": "165 mm"},
        {"frame_type": "Diamond"},
        {"traction_control": True, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "Digital LCD with Bluetooth"},
        {"seat_type": "Single Piece", "hazard_lights": False},
        {"service_interval": "3,000 km", "warranty": "2 years / 30,000 km"}
    )
})

bikes_data.append({
    "make": "Hero", "model": "Karizma XMR", "style": "SPORT", "wiki": "Hero_Honda_Karizma", "price": 180000,
    "specs": build_spec(
        {"capacity_cc": 210, "cylinders": 1, "max_power": "25.15 bhp @ 9250 rpm", "max_torque": "20.4 Nm @ 7250 rpm", "type": "Liquid Cooled, 4-Valve, DOHC"},
        {"top_speed": "140 km/h", "zero_to_sixty": "3.8 sec", "zero_to_hundred": "11.0 sec"},
        {"type": "Fuel Injection", "tank_capacity": "11 L", "mileage": "35 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "Telescopic Fork", "rear_type": "Gas Charged Monoshock"},
        {"front_disc_size": "300mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "100/80-17", "rear_tyre": "140/70-17", "wheel_type": "Alloy"},
        {"kerb_weight": "163.5 kg", "seat_height": "810 mm", "ground_clearance": "160 mm"},
        {"frame_type": "Steel Trellis Frame"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED Projector", "display_type": "Digital LCD with Turn-by-Turn Nav"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "3,000 km", "warranty": "5 years / 70,000 km"}
    )
})

# =====================================================================
# MORE BRACKET B (2-3.5 Lakhs)
# =====================================================================

bikes_data.append({
    "make": "TVS", "model": "Ronin", "style": "SCRAMBLER", "wiki": "TVS_Ronin", "price": 149000,
    "specs": build_spec(
        {"capacity_cc": 225.9, "cylinders": 1, "max_power": "20.4 bhp @ 7750 rpm", "max_torque": "19.93 Nm @ 3750 rpm", "type": "Oil Cooled, 4-Valve"},
        {"top_speed": "120 km/h", "zero_to_sixty": "4.5 sec", "zero_to_hundred": "14.5 sec"},
        {"type": "Fuel Injection", "tank_capacity": "14 L", "mileage": "40 kmpl"},
        {"gears": 5, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "41mm USD Fork", "rear_type": "Monoshock"},
        {"front_disc_size": "300mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "110/70-17", "rear_tyre": "130/70-17", "wheel_type": "Alloy"},
        {"kerb_weight": "160 kg", "seat_height": "795 mm", "ground_clearance": "181 mm"},
        {"frame_type": "Double Cradle Split Synchro Stiff Frame"},
        {"traction_control": False, "riding_modes": "Urban, Rain"},
        {"headlamp_type": "LED", "display_type": "Asymmetric Digital LCD"},
        {"seat_type": "Single Piece", "hazard_lights": True},
        {"service_interval": "5,000 km", "warranty": "5 years / 60,000 km"}
    )
})

bikes_data.append({
    "make": "Bajaj", "model": "Avenger Cruise 220", "style": "CRUISER", "wiki": "Bajaj_Avenger", "price": 143000,
    "specs": build_spec(
        {"capacity_cc": 220, "cylinders": 1, "max_power": "19.03 bhp @ 8500 rpm", "max_torque": "17.55 Nm @ 7000 rpm", "type": "Oil Cooled, 2-Valve, Twin Spark"},
        {"top_speed": "120 km/h", "zero_to_sixty": "4.8 sec", "zero_to_hundred": "15.0 sec"},
        {"type": "Fuel Injection", "tank_capacity": "13 L", "mileage": "40 kmpl"},
        {"gears": 5, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": False},
        {"front_type": "Telescopic with Anti-Friction Bush", "rear_type": "Twin Shock Absorber"},
        {"front_disc_size": "280mm", "abs_type": "Single-Channel ABS"},
        {"front_tyre": "90/90-17", "rear_tyre": "130/90-15", "wheel_type": "Spoke"},
        {"kerb_weight": "163 kg", "seat_height": "737 mm", "ground_clearance": "169 mm"},
        {"frame_type": "Tubular Double Cradle"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "Halogen", "display_type": "Analogue-Digital"},
        {"seat_type": "Cruiser Seat", "hazard_lights": False},
        {"service_interval": "5,000 km", "warranty": "5 years / 75,000 km"}
    )
})

bikes_data.append({
    "make": "KTM", "model": "250 Duke", "style": "NAKED", "wiki": "KTM_390_series", "price": 239000,
    "specs": build_spec(
        {"capacity_cc": 249, "cylinders": 1, "max_power": "31 bhp @ 9250 rpm", "max_torque": "25 Nm @ 7250 rpm", "type": "Liquid Cooled, 4-Valve, DOHC"},
        {"top_speed": "148 km/h", "zero_to_sixty": "3.4 sec", "zero_to_hundred": "8.5 sec"},
        {"type": "Fuel Injection", "tank_capacity": "15 L", "mileage": "32 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": True, "slipper_clutch": True},
        {"front_type": "43mm WP APEX USD Fork", "rear_type": "WP APEX Monoshock"},
        {"front_disc_size": "320mm", "abs_type": "Dual-Channel ABS (Supermoto Mode)"},
        {"front_tyre": "110/70-17", "rear_tyre": "150/60-17", "wheel_type": "Alloy"},
        {"kerb_weight": "162.5 kg", "seat_height": "800 mm", "ground_clearance": "176 mm"},
        {"frame_type": "Steel Trellis Frame with Die-Cast Subframe"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "5-inch LCD"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "7,500 km", "warranty": "2 years / 30,000 km"}
    )
})

bikes_data.append({
    "make": "BMW", "model": "G310R", "style": "NAKED", "wiki": "BMW_G310R", "price": 290000,
    "specs": build_spec(
        {"capacity_cc": 313, "cylinders": 1, "max_power": "33.5 bhp @ 9250 rpm", "max_torque": "28 Nm @ 7500 rpm", "type": "Liquid Cooled, 4-Valve, Reverse Inclined"},
        {"top_speed": "143 km/h", "zero_to_sixty": "3.4 sec", "zero_to_hundred": "7.5 sec"},
        {"type": "Ride-by-Wire Fuel Injection", "tank_capacity": "11 L", "mileage": "30 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "41mm USD Fork", "rear_type": "Monoshock"},
        {"front_disc_size": "300mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "110/70-R17", "rear_tyre": "150/60-R17", "wheel_type": "Alloy"},
        {"kerb_weight": "164 kg", "seat_height": "785 mm", "ground_clearance": "165 mm"},
        {"frame_type": "Tubular Space Frame"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "Digital LCD"},
        {"seat_type": "Single Piece", "hazard_lights": False},
        {"service_interval": "10,000 km", "warranty": "3 years / Unlimited km"}
    )
})

bikes_data.append({
    "make": "BMW", "model": "G310GS", "style": "ADVENTURE", "wiki": "BMW_G310GS", "price": 330000,
    "specs": build_spec(
        {"capacity_cc": 313, "cylinders": 1, "max_power": "33.5 bhp @ 9250 rpm", "max_torque": "28 Nm @ 7500 rpm", "type": "Liquid Cooled, 4-Valve, Reverse Inclined"},
        {"top_speed": "143 km/h", "zero_to_sixty": "3.5 sec", "zero_to_hundred": "7.9 sec"},
        {"type": "Ride-by-Wire Fuel Injection", "tank_capacity": "11 L", "mileage": "29 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "41mm USD Fork (180mm travel)", "rear_type": "Monoshock (180mm travel)"},
        {"front_disc_size": "300mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "110/80-R19", "rear_tyre": "150/70-R17", "wheel_type": "Alloy"},
        {"kerb_weight": "175 kg", "seat_height": "835 mm", "ground_clearance": "220 mm"},
        {"frame_type": "Tubular Space Frame"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "Digital LCD"},
        {"seat_type": "Single Piece", "hazard_lights": False},
        {"service_interval": "10,000 km", "warranty": "3 years / Unlimited km"}
    )
})

bikes_data.append({
    "make": "Honda", "model": "CB300R", "style": "NAKED", "wiki": "Honda_CB300R", "price": 240000,
    "specs": build_spec(
        {"capacity_cc": 286, "cylinders": 1, "max_power": "30.7 bhp @ 9000 rpm", "max_torque": "27.5 Nm @ 7500 rpm", "type": "Liquid Cooled, 4-Valve"},
        {"top_speed": "150 km/h", "zero_to_sixty": "3.1 sec", "zero_to_hundred": "7.3 sec"},
        {"type": "Fuel Injection", "tank_capacity": "9.7 L", "mileage": "30 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "41mm Showa SFF-BP USD", "rear_type": "Monoshock"},
        {"front_disc_size": "296mm", "abs_type": "IMU-based Dual-Channel ABS"},
        {"front_tyre": "110/70-R17", "rear_tyre": "150/60-R17", "wheel_type": "Alloy"},
        {"kerb_weight": "146 kg", "seat_height": "801 mm", "ground_clearance": "157 mm"},
        {"frame_type": "Inner Pivot Type Diamond Frame"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "Digital LCD"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "6,000 km", "warranty": "3 years / 42,000 km"}
    )
})

# =====================================================================
# BRACKET C: ₹4 Lakhs+ (Premium & Superbikes)
# =====================================================================

bikes_data.append({
    "make": "Royal Enfield", "model": "Continental GT 650", "style": "CAFE_RACER", "wiki": "Royal_Enfield_Interceptor_650", "price": 319000,
    "specs": build_spec(
        {"capacity_cc": 648, "cylinders": 2, "max_power": "47 bhp @ 7150 rpm", "max_torque": "52.3 Nm @ 5150 rpm", "type": "Air-Oil Cooled, 4-Valve, Parallel Twin"},
        {"top_speed": "165 km/h", "zero_to_sixty": "2.8 sec", "zero_to_hundred": "6.2 sec"},
        {"type": "Fuel Injection", "tank_capacity": "12.5 L", "mileage": "25 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "41mm Telescopic Fork", "rear_type": "Twin Gas Charged Shock"},
        {"front_disc_size": "320mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "100/90-18", "rear_tyre": "130/70-18", "wheel_type": "Spoke/Alloy"},
        {"kerb_weight": "211 kg", "seat_height": "804 mm", "ground_clearance": "174 mm"},
        {"frame_type": "Tubular Double Cradle"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "Analogue-Digital"},
        {"seat_type": "Single Piece Cafe", "hazard_lights": True},
        {"service_interval": "10,000 km", "warranty": "3 years / 30,000 km"}
    )
})

bikes_data.append({
    "make": "Royal Enfield", "model": "Super Meteor 650", "style": "CRUISER", "wiki": "Royal_Enfield_Super_Meteor_650", "price": 363000,
    "specs": build_spec(
        {"capacity_cc": 648, "cylinders": 2, "max_power": "46.3 bhp @ 7250 rpm", "max_torque": "52.3 Nm @ 5650 rpm", "type": "Air-Oil Cooled, 4-Valve, Parallel Twin"},
        {"top_speed": "160 km/h", "zero_to_sixty": "2.9 sec", "zero_to_hundred": "6.5 sec"},
        {"type": "Fuel Injection", "tank_capacity": "15.7 L", "mileage": "24 kmpl"},
        {"gears": 6, "drive_type": "Chain", "quick_shifter": False, "slipper_clutch": True},
        {"front_type": "43mm Showa USD Fork", "rear_type": "Twin Shocks"},
        {"front_disc_size": "320mm", "abs_type": "Dual-Channel ABS"},
        {"front_tyre": "100/90-19", "rear_tyre": "150/80-16", "wheel_type": "Alloy"},
        {"kerb_weight": "241 kg", "seat_height": "740 mm", "ground_clearance": "135 mm"},
        {"frame_type": "Tubular Steel Spine Frame"},
        {"traction_control": False, "riding_modes": "N/A"},
        {"headlamp_type": "LED", "display_type": "Analogue-Digital with Tripper"},
        {"seat_type": "Split Seat", "hazard_lights": True},
        {"service_interval": "10,000 km", "warranty": "3 years / 30,000 km"}
    )
})

def main():
    if not os.path.exists('bikes.json'):
        print("Error: bikes.json not found! Run generate_bikes.py first.")
        return
        
    with open('bikes.json', 'r', encoding='utf-8') as f:
        existing_bikes = json.load(f)
        
    print(f"Loaded {len(existing_bikes)} existing bikes. Appending 10 more...")
    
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
        time.sleep(0.1)
        
        existing_bikes.append(bike)

    print("\nWriting to bikes.json...")
    with open('bikes.json', 'w', encoding='utf-8') as f:
        json.dump(existing_bikes, f, indent=2, ensure_ascii=False)
    print(f"Complete! bikes.json now has {len(existing_bikes)} bikes.")

if __name__ == "__main__":
    main()
