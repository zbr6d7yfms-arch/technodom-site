"""Cache existing, allowlisted manufacturer image URLs without changing product associations."""
import hashlib
import io
import json
import time
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import Request, HTTPRedirectHandler, build_opener
from PIL import Image

# Separate per-manufacturer limits; never retry or switch hosts after an access denial.
HOSTS = {
    "www.proaqua.pro": ("PRO AQUA", "/upload/"),
    "proaqua.pro": ("PRO AQUA", "/upload/"),
    "rtp.ru": ("РТП", "/upload/"),
    "www.rtp.ru": ("РТП", "/upload/"),
    "mvi-rus.ru": ("MVI", "/upload/"),
    "www.mvi-rus.ru": ("MVI", "/upload/"),
    "www.rommer.ru": ("ROMMER", "/upload/"),
    "rommer.ru": ("ROMMER", "/upload/"),
    "slt-aqua.ru": ("SLT AQUA", "/upload/"),
    "www.slt-aqua.ru": ("SLT AQUA", "/upload/"),
    "ld-global.com": ("LD", "/upload/products/images/"),
    "www.ld-global.com": ("LD", "/upload/products/images/"),
    "valtec.ru": ("VALTEC", "/image/goods/"),
    "www.valtec.ru": ("VALTEC", "/image/goods/"),
}
MAX_BYTES = 3_000_000
LIMIT_PER_BRAND = 18
manifest = Path("assets/catalog-photo-cache.json")
cache = json.loads(manifest.read_text())
queue = json.loads(Path("assets/catalog-photo-queue.json").read_text())
out = Path("assets/catalog-cache")
out.mkdir(parents=True, exist_ok=True)

def brand_for(url):
    p = urlparse(url)
    rule = HOSTS.get(p.netloc)
    if p.scheme != "https" or not rule or not p.path.startswith(rule[1]):
        return None
    return rule[0]

class OfficialRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not brand_for(req.full_url) or brand_for(newurl) != brand_for(req.full_url):
            raise ValueError("Redirect not on the same manufacturer image host")
        return super().redirect_request(req, fp, code, msg, headers, newurl)

def cache_exists(url):
    previous = cache.get(url, {})
    path = previous.get("path", "")
    return path.startswith("/assets/catalog-cache/") and Path(path.lstrip("/")).is_file()

groups = defaultdict(list)
seen = set()
for item in sorted(queue, key=lambda x: (x.get("priority", 10), -x.get("products", 0), x["url"])):
    url = item["url"]
    brand = brand_for(url)
    if not brand or url in seen or cache_exists(url):
        continue
    seen.add(url)
    # Skip known thumbnail dimensions rather than requesting larger guessed URLs.
    if "/220_200_" in url or "/178_178_" in url:
        continue
    groups[brand].append(item)

def download_brand(task):
    brand, items = task
    opener = build_opener(OfficialRedirect())
    updated = {}
    attempted = failures = covered = 0
    for item in items[:LIMIT_PER_BRAND]:
        url = item["url"]
        attempted += 1
        try:
            req = Request(url, headers={"User-Agent": "TECHNODOM product image sync", "Accept": "image/*"})
            with opener.open(req, timeout=12) as res:
                if brand_for(res.geturl()) != brand or not res.headers.get_content_type().startswith("image/"):
                    raise ValueError("Not an allowlisted manufacturer image")
                data = res.read(MAX_BYTES + 1)
            if not data or len(data) > MAX_BYTES:
                raise ValueError("Invalid image length")
            with Image.open(io.BytesIO(data)) as img:
                width, height = img.size
                fmt = img.format
                img.verify()
            if min(width, height) < 180 or max(width, height) < 400 or width * height > 16_000_000:
                raise ValueError("Image dimensions outside accepted range")
            with Image.open(io.BytesIO(data)) as img:
                img.load()
            ext = {"JPEG": "jpg", "PNG": "png", "WEBP": "webp"}.get(fmt)
            if not ext:
                raise ValueError("Unsupported raster format")
            target = out / (hashlib.sha256(url.encode()).hexdigest() + "." + ext)
            target.write_bytes(data)
            updated[url] = {"path": "/" + target.as_posix(), "width": width, "height": height}
            if item.get("priority") == 0:
                covered += item.get("products", 0)
            failures = 0
            print(brand, "Saved", target.name, width, height, flush=True)
        except HTTPError as exc:
            print(brand, "Manufacturer HTTP status", exc.code, flush=True)
            if exc.code in (401, 403, 429):
                break
            failures += 1
        except (OSError, ValueError, URLError) as exc:
            failures += 1
            print(brand, "Skipped", type(exc).__name__, str(exc)[:160], flush=True)
        if failures >= 3:
            print(brand, "Stopping after repeated errors; no access restrictions bypassed.", flush=True)
            break
        time.sleep(0.7)
    return brand, updated, attempted, covered

if __name__ == "__main__":
    with ThreadPoolExecutor(max_workers=4) as executor:
        for brand, updates, attempted, covered in executor.map(download_brand, groups.items()):
            cache.update(updates)
            print("RESULT", brand, "attempts", attempted, "files", len(updates), "current card references", covered, flush=True)
    manifest.write_text(json.dumps(cache, ensure_ascii=False, indent=2) + "\n")
    print("Cached URLs:", len(cache))
