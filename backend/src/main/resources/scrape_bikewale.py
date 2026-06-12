import urllib.request
import re
import json
import time

# Special overrides for bikes where the standard formula doesn't match BikeWale's URL slugs
URL_OVERRIDES = {
    "KTM Duke 250": "250-duke",
    "KTM Duke 390": "390-duke",
    "KTM Duke 790": "790-duke",
    "KTM Duke 890": "890-duke",
    "KTM Duke 990": "990-duke",
    "KTM Adventure 390": "390-adventure",
    "KTM Adventure 890": "890-adventure",
    "KTM Adventure 1290": "1290-super-adventure",
    "Kawasaki Ninja ZX4R": "ninja-zx4r",
    "Kawasaki Ninja ZX6R": "ninja-zx6r",
    "Kawasaki ZX10R": "ninja-zx10r",
    "Honda Hness CB350": "hness-cb350",
    "Triumph Scrambler 400X": "scrambler-400-x",
    "Triumph Speed Triple 1200 RS": "speed-triple-1200",
    "BMW G310GS": "g310-gs",
    "BMW G310R": "g310-r",
    "BMW F900R": "f900r",
    "BMW F900GS": "f900gs",
    "BMW S1000RR": "s1000-rr",
    "BMW M1000RR": "m-1000-rr",
    "BMW R1300GS": "r-1300-gs",
    "Suzuki Gixxer 250": "gixxer-250",
    "Suzuki GSX8R": "gsx-8r",
    "Yamaha FZ-S FI V4": "fzs-fi-v4",
    "Yamaha YZF-R1": "yzf-r1",
    "Jawa Jawa 42": "42",
    "Jawa Jawa 42 FJ": "42-fj",
    "Jawa Jawa 350": "350",
    "Revolt RV400": "rv-400",
    "Ola S1 Pro": "s1-pro",
    "Ather 450X": "450x",
    "Bajaj Pulsar NS200": "pulsar-ns-200",
    "Honda Hornet 2.0": "hornet-2-0",
    "TVS Apache RR310": "apache-rr-310",
    "Harley-Davidson X440": "x440",
    "Honda CB350 Hness": "hness-cb350",
    "Suzuki V-Strom SX 250": "v-strom-sx",
    "Honda CRF1100L Africa Twin": "africa-twin",
    "BMW G310R": "g-310-r",
    "BMW G310GS": "g-310-gs"
}

def get_bikewale_url(make, model):
    if make == "Harley-Davidson":
        make_slug = "harleydavidson"
    else:
        make_slug = make.lower().replace(" ", "")
    # Handle overrides for model
    key = f"{make} {model}"
    if key in URL_OVERRIDES:
        model_slug = URL_OVERRIDES[key]
    else:
        model_slug = model.lower().replace(" ", "-")
        # specific fixes
        model_slug = model_slug.replace(".", "")
    
    return f"https://www.bikewale.com/{make_slug}-bikes/{model_slug}/"

def scrape_image(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'})
    try:
        html = urllib.request.urlopen(req, timeout=10).read().decode('utf-8')
        # We look for the schema that has "ImageObject"
        scripts = re.findall(r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', html, re.DOTALL)
        for script in scripts:
            try:
                data = json.loads(script)
                # Sometimes it's a direct dictionary
                if isinstance(data, dict):
                    # We are looking for something that either is an array of ImageObject or has an image array
                    if data.get('@type') == 'ImageGallery':
                        pass # Handle if needed
                    
                # Sometimes it's a list
                if isinstance(data, list):
                    for item in data:
                        if item.get('@type') == 'ImageObject' and 'url' in item:
                            return item['url']
            except:
                pass
                
        # Fallback: look for the first imgd.aeplcdn.com high res image in the raw HTML if JSON parsing fails
        match = re.search(r'(https://imgd\.aeplcdn\.com/1280x720/[^"\'\s]+)', html)
        if match:
            return match.group(1)
            
        # Try finding ANY high res image if 1280x720 is not found
        match = re.search(r'(https://imgd\.aeplcdn\.com/[^"\'\s]+right-side-view[^"\'\s]+)', html)
        if match:
            return match.group(1)

    except urllib.error.HTTPError as e:
        return f"HTTP_ERROR_{e.code}"
    except Exception as e:
        return str(e)
    return None

def main():
    try:
        with open('bikes.json', 'r', encoding='utf-8') as f:
            bikes = json.load(f)
    except FileNotFoundError:
        print("bikes.json not found")
        return

    fixed = 0
    failed = []

    print(f"Loaded {len(bikes)} bikes. Fetching 2024 models from BikeWale...")

    for i, bike in enumerate(bikes):
        make = bike.get('make', '')
        model = bike.get('model', '')
        
        url = get_bikewale_url(make, model)
        print(f"[{i+1}/{len(bikes)}] {make} {model} -> {url} ... ", end='', flush=True)
        
        img_url = scrape_image(url)
        if img_url and not img_url.startswith("HTTP_ERROR") and "Error" not in img_url:
            bike['heroImageUrl'] = img_url
            fixed += 1
            print("✓ Found")
        else:
            failed.append(f"{make} {model} ({img_url})")
            print(f"✗ Failed: {img_url}")
            
        time.sleep(0.5)

    with open('bikes.json', 'w', encoding='utf-8') as f:
        json.dump(bikes, f, indent=2, ensure_ascii=False)

    print(f"\nDone! Fixed {fixed} images. {len(failed)} failed.")
    for f_bike in failed:
        print(" -", f_bike)

if __name__ == "__main__":
    main()
