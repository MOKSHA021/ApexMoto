import urllib.request
import urllib.parse
import re

queries = [
    '"Royal Enfield Classic 350" site:bikewale.com',
    '"TVS Apache RTR 160 4V" site:bikewale.com',
    '"Kawasaki Ninja ZX10R" site:bikewale.com',
    '"KTM Duke 390" site:bikewale.com'
]

for query in queries:
    url = f"https://www.bing.com/images/search?q={urllib.parse.quote(query)}"
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    try:
        html = urllib.request.urlopen(req).read().decode('utf-8')
        match = re.search(r'murl&quot;:&quot;(https://imgd\.aeplcdn\.com/.*?\.(?:jpg|png|jpeg))', html)
        if match:
            print(f"Found for {query}:", match.group(1))
        else:
            print(f"Not found in HTML for {query}")
    except Exception as e:
        print(f"Error for {query}:", e)
