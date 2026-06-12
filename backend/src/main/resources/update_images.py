import json
import time
import urllib.request
import urllib.parse
import re

def search_bing_image(query):
    url = f"https://www.bing.com/images/search?q={urllib.parse.quote(query)}"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
    try:
        html = urllib.request.urlopen(req, timeout=10).read().decode('utf-8')
        match = re.search(r'murl&quot;:&quot;(.*?)&quot;', html)
        if match:
            return match.group(1)
    except Exception as e:
        print(f"Error fetching {query}: {e}")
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

    print(f"Loaded {len(bikes)} bikes. Fetching 2024 models from Bing...")

    for i, bike in enumerate(bikes):
        make = bike.get('make', '')
        model = bike.get('model', '')
        search_query = f"{make} {model} 2024 motorcycle high resolution"
        
        print(f"[{i+1}/{len(bikes)}] Searching for: {search_query} ... ", end='', flush=True)
        
        img_url = search_bing_image(search_query)
        if img_url:
            bike['heroImageUrl'] = img_url
            fixed += 1
            print("✓ Found")
        else:
            failed.append(f"{make} {model}")
            print("✗ Not Found")
            
        time.sleep(0.5)

    with open('bikes.json', 'w', encoding='utf-8') as f:
        json.dump(bikes, f, indent=2, ensure_ascii=False)

    print(f"\nDone! Fixed {fixed} images. {len(failed)} failed.")

if __name__ == "__main__":
    main()
