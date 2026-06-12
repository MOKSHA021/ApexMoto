import json
import urllib.request
import urllib.parse
import ssl
import sys
import time

# Direct mapping of bike model → Wikipedia page title for accurate images
WIKI_PAGES = {
    # Royal Enfield
    "Royal Enfield Classic 350": "Royal_Enfield_Classic_350",
    "Royal Enfield Bullet 350": "Royal_Enfield_Bullet",
    "Royal Enfield Hunter 350": "Royal_Enfield_Hunter_350",
    "Royal Enfield Meteor 350": "Royal_Enfield_Meteor_350",
    "Royal Enfield Continental GT 650": "Royal_Enfield_Continental_GT",
    "Royal Enfield Interceptor 650": "Royal_Enfield_Interceptor_650",
    "Royal Enfield GT 650": "Royal_Enfield_Continental_GT",
    "Royal Enfield Himalayan 450": "Royal_Enfield_Himalayan",
    "Royal Enfield Super Meteor 650": "Royal_Enfield_Super_Meteor_650",
    "Royal Enfield Shotgun 650": "Royal_Enfield_Shotgun_650",
    "Royal Enfield Guerrilla 450": "Royal_Enfield_Guerrilla_450",
    
    # TVS
    "TVS Apache RTR 160 4V": "TVS_Apache_RTR_160",
    "TVS Apache RTR 200 4V": "TVS_Apache_RTR_200",
    "TVS Apache RR310": "TVS_Apache_RR_310",
    "TVS Ronin": "TVS_Ronin",
    
    # Bajaj
    "Bajaj Pulsar N160": "Bajaj_Pulsar",
    "Bajaj Pulsar NS200": "Bajaj_Pulsar_NS200",
    "Bajaj Dominar 400": "Bajaj_Dominar_400",
    "Bajaj Avenger Cruise 220": "Bajaj_Avenger",
    "Bajaj Avenger Street 220": "Bajaj_Avenger",
    
    # Yamaha
    "Yamaha R15 V4": "Yamaha_YZF-R15",
    "Yamaha MT15": "Yamaha_MT-15",
    "Yamaha R3": "Yamaha_YZF-R3",
    "Yamaha MT03": "Yamaha_MT-03",
    "Yamaha YZF-R1": "Yamaha_YZF-R1",
    "Yamaha Tracer 900": "Yamaha_Tracer_900",
    "Yamaha FZ-S FI V4": "Yamaha_FZ16",
    
    # Honda
    "Honda Hness CB350": "Honda_CB350",
    "Honda CB350": "Honda_CB350",
    "Honda CB350RS": "Honda_CB350",
    "Honda CB300R": "Honda_CB300R",
    "Honda CB650R": "Honda_CB650R",
    "Honda CBR650R": "Honda_CBR650R",
    "Honda CBR1000RR": "Honda_CBR1000RR",
    "Honda Hornet 2.0": "Honda_Hornet",
    
    # KTM
    "KTM RC 200": "KTM_RC_200",
    "KTM RC 390": "KTM_RC_390",
    "KTM Duke 250": "KTM_250_Duke",
    "KTM Duke 390": "KTM_390_Duke",
    "KTM Duke 790": "KTM_790_Duke",
    "KTM Duke 890": "KTM_890_Duke_R",
    "KTM Duke 990": "KTM_990_Duke",
    "KTM Adventure 390": "KTM_390_Adventure",
    "KTM Adventure 890": "KTM_890_Adventure",
    "KTM Adventure 1290": "KTM_1290_Super_Adventure",
    
    # Triumph
    "Triumph Speed 400": "Triumph_Speed_400",
    "Triumph Scrambler 400X": "Triumph_Scrambler_400_X",
    "Triumph Bonneville T100": "Triumph_Bonneville_T100",
    "Triumph Bonneville T120": "Triumph_Bonneville",
    "Triumph Bobber": "Triumph_Bonneville_Bobber",
    "Triumph Daytona 660": "Triumph_Daytona_675",
    "Triumph Street Triple R": "Triumph_Street_Triple",
    "Triumph Street Triple RS": "Triumph_Street_Triple",
    "Triumph Speed Triple 1200 RS": "Triumph_Speed_Triple",
    "Triumph Tiger 900": "Triumph_Tiger_900",
    "Triumph Tiger 1200": "Triumph_Tiger_1200",
    "Triumph Rocket 3": "Triumph_Rocket_III",
    
    # Kawasaki
    "Kawasaki Ninja 300": "Kawasaki_Ninja_300",
    "Kawasaki Ninja 500": "Kawasaki_Ninja_500",
    "Kawasaki Ninja ZX4R": "Kawasaki_Ninja_ZX-4R",
    "Kawasaki Ninja ZX6R": "Kawasaki_Ninja_ZX-6R",
    "Kawasaki ZX10R": "Kawasaki_Ninja_ZX-10R",
    "Kawasaki Ninja 1000SX": "Kawasaki_Ninja_1000",
    "Kawasaki Ninja H2": "Kawasaki_Ninja_H2",
    "Kawasaki Ninja H2R": "Kawasaki_Ninja_H2",
    "Kawasaki Z650": "Kawasaki_Z650",
    "Kawasaki Z900": "Kawasaki_Z900",
    "Kawasaki ZH2": "Kawasaki_Z_H2",
    
    # Ducati
    "Ducati Panigale V2": "Ducati_Panigale_V2",
    "Ducati Panigale V4": "Ducati_Panigale_V4",
    "Ducati Panigale V4R": "Ducati_Panigale_V4",
    "Ducati Monster": "Ducati_Monster",
    "Ducati Streetfighter V2": "Ducati_Streetfighter_V2",
    "Ducati Streetfighter V4": "Ducati_Streetfighter_V4",
    "Ducati Scrambler Icon": "Ducati_Scrambler",
    "Ducati Scrambler 1100": "Ducati_Scrambler",
    "Ducati Diavel 1260": "Ducati_Diavel",
    
    # BMW
    "BMW G310R": "BMW_G310R",
    "BMW G310GS": "BMW_G310GS",
    "BMW F900R": "BMW_F_900_R",
    "BMW F900GS": "BMW_F_900_GS",
    "BMW S1000RR": "BMW_S1000RR",
    "BMW M1000RR": "BMW_M1000RR",
    "BMW R1300GS": "BMW_R1300GS",
    "BMW S1000XR": "BMW_S1000XR",
    
    # Suzuki
    "Suzuki Gixxer 250": "Suzuki_Gixxer_250",
    "Suzuki GSX8R": "Suzuki_GSX-8R",
    "Suzuki Intruder 150": "Suzuki_Intruder_150",
    
    # Aprilia
    "Aprilia RS457": "Aprilia_RS_457",
    "Aprilia RS660": "Aprilia_RS_660",
    
    # MV Agusta
    "MV Agusta F3 800": "MV_Agusta_F3",
    
    # Harley-Davidson
    "Harley Davidson Iron 883": "Harley-Davidson_Sportster",
    "Harley Davidson Forty Eight": "Harley-Davidson_Sportster",
    "Harley Davidson Street Glide": "Harley-Davidson_Street_Glide",
    "Harley Davidson X440": "Harley-Davidson_X440",
    
    # Indian
    "Indian Scout Bobber": "Indian_Scout_(motorcycle)",
    "Indian Chief": "Indian_Chief_(motorcycle)",
    
    # Jawa
    "Jawa Jawa 42": "Jawa_42",
    "Jawa Jawa 42 FJ": "Jawa_42",
    "Jawa Jawa 350": "Jawa_350",
    "Jawa Perak": "Jawa_Perak",
    
    # Yezdi
    "Yezdi Roadster": "Yezdi",
    "Yezdi Scrambler": "Yezdi",
    
    # Benelli
    "Benelli Imperiale 400": "Benelli_Imperiale_400",
    "Benelli Leoncino 500": "Benelli_Leoncino",
    
    # Hero
    "Hero Xpulse 200 4V": "Hero_XPulse",
    "Hero Xpulse 200T": "Hero_XPulse",
    "Hero Karizma XMR": "Hero_Karizma",
    
    # EV
    "Revolt RV400": "Revolt_RV400",
    "Ather 450X": "Ather_450",
    "Ola S1 Pro": "Ola_S1",
    "Ultraviolette F77 Mach 2": "Ultraviolette_F77",
    "Zero SR/F": "Zero_SR/F",
}

def fetch_wiki_image(page_title):
    """Fetch image URL from Wikipedia REST API"""
    try:
        url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(page_title)}"
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        
        req = urllib.request.Request(url, headers={'User-Agent': 'ApexMoto/1.0'})
        with urllib.request.urlopen(req, timeout=10, context=ctx) as response:
            data = json.loads(response.read().decode())
            if 'originalimage' in data and 'source' in data['originalimage']:
                return data['originalimage']['source']
            elif 'thumbnail' in data and 'source' in data['thumbnail']:
                return data['thumbnail']['source']
    except Exception as e:
        print(f"  [WARN] Failed {page_title}: {e}")
    return None

def main():
    with open('bikes.json', 'r', encoding='utf-8') as f:
        bikes = json.load(f)
    
    print(f"Loaded {len(bikes)} bikes. Fixing images...")
    
    # Cache fetched images to avoid duplicate API calls
    image_cache = {}
    fixed = 0
    failed = []
    
    for i, bike in enumerate(bikes):
        key = f"{bike['make']} {bike['model']}"
        wiki_page = WIKI_PAGES.get(key)
        
        if not wiki_page:
            print(f"  [{i+1}] {key}: No wiki mapping, keeping current image")
            continue
        
        # Check cache first
        if wiki_page in image_cache:
            if image_cache[wiki_page]:
                bikes[i]['heroImageUrl'] = image_cache[wiki_page]
                fixed += 1
                print(f"  [{i+1}] {key}: cached ✓")
            continue
        
        sys.stdout.write(f"  [{i+1}/{len(bikes)}] {key}...")
        sys.stdout.flush()
        
        img = fetch_wiki_image(wiki_page)
        image_cache[wiki_page] = img
        
        if img:
            bikes[i]['heroImageUrl'] = img
            fixed += 1
            print(f" ✓")
        else:
            failed.append(key)
            print(f" ✗ (keeping current)")
        
        time.sleep(0.3)  # Rate limit
    
    with open('bikes.json', 'w', encoding='utf-8') as f:
        json.dump(bikes, f, indent=2, ensure_ascii=False)
    
    print(f"\nDone! Fixed {fixed} images. {len(failed)} failed:")
    for f_name in failed:
        print(f"  - {f_name}")

if __name__ == "__main__":
    main()
