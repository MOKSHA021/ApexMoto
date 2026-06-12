const fs = require('fs');
const csv = require('csv-parser');
const { createObjectCsvWriter } = require('csv-writer');
const axios = require('axios');

const INPUT_CSV = 'input.csv'; 
const OUTPUT_CSV = 'output.csv';

// Special overrides for bikes where the standard formula doesn't match BikeWale's URL slugs
const URL_OVERRIDES = {
    "KTM 250 Duke": "250-duke",
    "KTM 390 Duke": "390-duke",
    "KTM 790 Duke": "790-duke",
    "KTM 890 Duke": "890-duke",
    "KTM 990 Duke": "990-duke",
    "KTM 390 Adventure": "390-adventure",
    "KTM 890 Adventure": "890-adventure",
    "KTM 1290 Super Adventure": "1290-super-adventure",
    "Kawasaki Ninja ZX-4R": "ninja-zx4r",
    "Kawasaki Ninja ZX-6R": "ninja-zx6r",
    "Kawasaki Ninja ZX-10R": "ninja-zx-10r",
    "Honda CB350 Hness": "hness-cb350",
    "Triumph Scrambler 400X": "scrambler-400-x",
    "Triumph Speed Triple 1200 RS": "speed-triple-1200",
    "BMW G310GS": "g-310-gs",
    "BMW G310R": "g-310-r",
    "BMW F900R": "f900r",
    "BMW F900GS": "f900gs",
    "BMW S 1000 RR": "s-1000-rr",
    "BMW M 1000 RR": "m-1000-rr",
    "BMW R 1300 GS": "r-1300-gs",
    "Suzuki Gixxer SF 250": "gixxer-sf-250",
    "Suzuki V-Strom SX 250": "v-strom-sx",
    "Yamaha FZ-S FI V4": "fzs-fi-v4",
    "Jawa 42": "42",
    "Jawa 42 FJ": "42-fj",
    "Jawa 350": "350",
    "Revolt RV400": "rv-400",
    "Ola S1 Pro": "s1-pro",
    "Ather 450X": "450x",
    "Bajaj Pulsar NS200": "pulsar-ns-200",
    "Honda Hornet 2.0": "hornet-2-0",
    "TVS Apache RR310": "apache-rr-310",
    "Harley-Davidson X440": "x440",
    "Honda CRF1100L Africa Twin": "africa-twin"
};

function getBikewaleUrl(brand, model) {
    let brandSlug = brand.toLowerCase().replace(/\s+/g, '');
    if (brand === "Harley-Davidson") brandSlug = "harleydavidson";

    const key = `${brand} ${model}`;
    let modelSlug = URL_OVERRIDES[key];
    
    if (!modelSlug) {
        modelSlug = model.toLowerCase().replace(/\s+/g, '-').replace(/\./g, '');
    }
    
    return `https://www.bikewale.com/${brandSlug}-bikes/${modelSlug}/`;
}

async function scrapeBikeImages(brand, model) {
    const url = getBikewaleUrl(brand, model);
    console.log(`Processing: ${brand} ${model} -> ${url}`);

    let primaryImage = '';
    const galleryImages = [];

    try {
        const response = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            },
            timeout: 10000
        });

        const html = response.data;

        // Parse JSON-LD from static HTML using Regex
        const scriptRegex = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g;
        let match;
        while ((match = scriptRegex.exec(html)) !== null) {
            try {
                const data = JSON.parse(match[1]);
                const items = Array.isArray(data) ? data : [data];
                
                for (let item of items) {
                    if (item['@type'] === 'ImageObject' && item.url) {
                        if (!primaryImage) {
                            primaryImage = item.url;
                        } else {
                            galleryImages.push(item.url);
                        }
                    }
                }
            } catch (e) {
                // Ignore parse errors on individual scripts
            }
        }

        if (primaryImage) {
            console.log(`  ✓ Found Primary Image: ${primaryImage}`);
            console.log(`  ✓ Found ${galleryImages.length} Gallery Images`);
            return { primaryImage, galleryImages };
        }

        // Fallback DOM regex scraping
        const fallbackRegex = /(https:\/\/imgd\.aeplcdn\.com\/1280x720\/[^"'\s]+)/g;
        let fallbackMatch;
        while ((fallbackMatch = fallbackRegex.exec(html)) !== null) {
            if (!primaryImage) {
                primaryImage = fallbackMatch[1];
            } else if (!galleryImages.includes(fallbackMatch[1])) {
                galleryImages.push(fallbackMatch[1]);
            }
        }

        if (primaryImage) {
            console.log(`  ✓ Found Primary Image via Fallback Regex.`);
        } else {
            console.log(`  ✗ No images found on page.`);
        }

    } catch (error) {
        console.log(`  ✗ Error: ${error.response ? 'HTTP ' + error.response.status : error.message}`);
    }

    return { primaryImage, galleryImages };
}

async function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
    if (!fs.existsSync(INPUT_CSV)) {
        console.error(`Error: Could not find ${INPUT_CSV}. Please put your 165 bike CSV here with 'brand,model' headers.`);
        process.exit(1);
    }

    const bikes = [];
    
    await new Promise((resolve, reject) => {
        fs.createReadStream(INPUT_CSV)
            .pipe(csv())
            .on('data', (row) => bikes.push(row))
            .on('end', resolve)
            .on('error', reject);
    });

    console.log(`Loaded ${bikes.length} bikes from ${INPUT_CSV}. Starting scraper...`);

    const csvWriter = createObjectCsvWriter({
        path: OUTPUT_CSV,
        header: [
            { id: 'brand', title: 'brand' },
            { id: 'model', title: 'model' },
            { id: 'image_url', title: 'image_url' },
            { id: 'gallery_urls', title: 'gallery_urls' }
        ]
    });

    const results = [];

    for (let i = 0; i < bikes.length; i++) {
        const { brand, model } = bikes[i];
        
        if (!brand || !model) {
            continue;
        }

        const { primaryImage, galleryImages } = await scrapeBikeImages(brand, model);
        
        results.push({
            brand,
            model,
            image_url: primaryImage || '',
            gallery_urls: galleryImages.join(';') 
        });

        if ((i + 1) % 5 === 0) {
            await csvWriter.writeRecords(results.slice(i - 4, i + 1));
            console.log(`[Progress Saved to ${OUTPUT_CSV}]`);
        }
        
        await delay(500); // Small delay to prevent rate limits
    }

    if (bikes.length % 5 !== 0) {
        await csvWriter.writeRecords(results.slice(-(bikes.length % 5)));
    }

    console.log(`\n🎉 Scraping complete! Results saved to ${OUTPUT_CSV}`);
}

main().catch(console.error);
