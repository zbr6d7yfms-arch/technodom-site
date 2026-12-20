"""Download unchanged official product photos; never substitute an unrelated photo."""
import hashlib
import io
import json
import time
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import Request, urlopen, HTTPRedirectHandler, build_opener
from PIL import Image

HOST = "www.proaqua.pro"
MAX_BYTES = 3_000_000
LIMIT = 40
manifest = Path("assets/catalog-photo-cache.json")
cache = json.loads(manifest.read_text())
queue = json.loads(Path("assets/catalog-photo-queue.json").read_text())
out = Path("assets/catalog-cache")
out.mkdir(parents=True, exist_ok=True)

def allowed(url):
    p = urlparse(url)
    return p.scheme == "https" and p.netloc == HOST and p.path.startswith("/upload/")

class OfficialRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed(newurl):
            raise ValueError("Redirect not on manufacturer image host")
        return super().redirect_request(req, fp, code, msg, headers, newurl)

opener = build_opener(OfficialRedirect())
saved = attempted = failures = 0
for item in queue:
    url = item["url"]
    if not allowed(url):
        continue
    previous = cache.get(url, {})
    if previous.get("path", "").startswith("/assets/catalog-cache/") and Path(previous["path"].lstrip("/")).is_file():
        continue
    if attempted >= LIMIT:
        break
    attempted += 1
    try:
        req = Request(url, headers={"User-Agent": "TECHNODOM product image sync", "Accept": "image/*"})
        with opener.open(req, timeout=12) as res:
            if not res.headers.get_content_type().startswith("image/"):
                raise ValueError("Not an image")
            data = res.read(MAX_BYTES + 1)
        if not data or len(data) > MAX_BYTES:
            raise ValueError("Invalid image length")
        with Image.open(io.BytesIO(data)) as img:
            width, height = img.size
            fmt = img.format
            img.verify()
        if min(width,height)<180 or max(width,height)<400 or width*height>16_000_000:
            raise ValueError("Image dimensions outside accepted range")
        ext = {"JPEG":"jpg","PNG":"png","WEBP":"webp"}.get(fmt)
        if not ext:
            raise ValueError("Unsupported raster format")
        target = out / (hashlib.sha256(url.encode()).hexdigest()+"."+ext)
        target.write_bytes(data)
        cache[url] = {"path": "/"+target.as_posix(), "width":width, "height":height}
        saved += 1
        failures = 0
        print("Saved", target.name, width, height)
    except HTTPError as exc:
        print("Manufacturer HTTP status", exc.code)
        if exc.code in (401,403,429):
            break
        failures += 1
    except (OSError, ValueError, URLError) as exc:
        failures += 1
        print("Skipped", type(exc).__name__, str(exc)[:160])
    if failures >= 3:
        print("Stopping after repeated errors; no access restrictions bypassed.")
        break
    time.sleep(0.7)

manifest.write_text(json.dumps(cache, ensure_ascii=False, indent=2)+"\n")
print("Image attempts:",attempted,"New high-resolution files:",saved,"Cached URLs:",len(cache))
