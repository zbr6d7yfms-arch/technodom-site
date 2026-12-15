#!/usr/bin/env python3
"""Add seo_url to the catalog JSON and optionally build a private static preview."""
import argparse
import collections
import html
import json
from pathlib import Path
import re
import shutil
import unicodedata

RU = dict(zip("абвгдеёжзийклмнопрстуфхцчшщъыьэюя",
    "a b v g d e yo zh z i y k l m n o p r s t u f kh ts ch sh shch ~ y ~ e yu ya".split()))
RU = {ord(key): (value if value != "~" else "") for key, value in RU.items()}
UNIT_TAIL = re.compile(
    r"(?:[,;\s]+)(?:кв\.?\s*м|пог\.?\s*м|шт|м|м²|м³|кг|л|уп|упак|компл|комплект|рул|пар)\.?\s*$", re.I
)

def slug(value, fallback):
    ascii_value = unicodedata.normalize("NFKD", str(value).lower().translate(RU))
    result = re.sub(r"[^a-z0-9]+", "-", ascii_value).strip("-")
    return (result[:150].rstrip("-") or fallback)

def add_urls(data):
    used = set()
    for product in data["products"]:
        category = slug(re.sub(r"^\s*\d+[.)]\s*", "", product.get("category") or ""), "prochee")
        brand = slug(product.get("brand") or "", "bez-brenda")
        name = slug(UNIT_TAIL.sub("", product.get("name") or ""), "tovar")
        prefix = f"/catalog/{category}/{brand}/"
        url = f"{prefix}{name}/"
        if url in used:
            model = f"{name}-{slug(product.get('sku') or '', 'pozitsiya')}"
            url = f"{prefix}{model}/"
            n = 2
            while url in used:
                url = f"{prefix}{model}-{n}/"
                n += 1
        used.add(url)
        product["seo_url"] = url
    return data

def build_preview(root, out, products, release_host=None):
    if out.exists() or out.resolve() == root.resolve():
        raise ValueError("Choose a new, empty preview destination")
    out.mkdir(parents=True)
    for name in ("assets", "about", "brands", "catalog", "contacts", "library", "product", "request", "solutions"):
        shutil.copytree(root / name, out / name)
    for file in ("index.html", "favicon.ico", "favicon.svg", "TECHNODOM_catalog_2.json",
                 "enrichment-index.json", "mvi-stainless-official.json", "manufacturer-photos.json", "manufacturer-photos-batch-2.json", "manufacturer-photos-batch-3.json", "manufacturer-photos-batch-4.json", "manufacturer-photos-batch-5.json", "manufacturer-photos-batch-6.json", "manufacturer-photos-batch-7.json", "manufacturer-photos-batch-8.json", "manufacturer-photos-batch-9.json", "manufacturer-photos-batch-10.json", "manufacturer-photos-batch-11.json", "manufacturer-photos-batch-12.json", "manufacturer-photos-batch-13.json", "manufacturer-photos-batch-14.json", "manufacturer-photos-batch-15.json", "manufacturer-photos-batch-16.json", "manufacturer-photos-batch-17.json","manufacturer-photos-batch-18.json","manufacturer-photos-batch-19.json","manufacturer-photos-batch-20.json","manufacturer-photos-batch-21.json","manufacturer-photos-batch-22.json","manufacturer-photos-batch-23.json","manufacturer-photos-batch-24.json","manufacturer-photos-batch-25.json","manufacturer-photos-batch-26.json","manufacturer-photos-batch-27.json","manufacturer-photos-batch-28.json","manufacturer-photos-batch-29.json","manufacturer-photos-batch-30.json","manufacturer-photos-batch-31.json","manufacturer-photos-batch-32.json","manufacturer-photos-batch-33.json","manufacturer-photos-batch-34.json","manufacturer-photos-batch-35.json","manufacturer-photos-batch-36.json","manufacturer-photos-batch-37.json","manufacturer-photos-batch-38.json","manufacturer-photos-batch-39.json","manufacturer-photos-batch-40.json","manufacturer-photos-batch-41.json","manufacturer-photos-batch-42.json","manufacturer-photos-batch-43.json","manufacturer-photos-batch-44.json","manufacturer-photos-batch-45.json","manufacturer-photos-batch-46.json","manufacturer-photos-batch-47.json","manufacturer-photos-batch-48.json","manufacturer-photos-batch-49.json","manufacturer-photos-batch-50.json","manufacturer-photos-batch-51.json","manufacturer-photos-batch-52.json","manufacturer-photos-batch-53.json","manufacturer-photos-batch-54.json","manufacturer-photos-batch-55.json","manufacturer-photos-batch-56.json","manufacturer-photos-batch-57.json","manufacturer-photos-batch-58.json","manufacturer-photos-batch-59.json","manufacturer-photos-batch-60.json","manufacturer-photos-batch-61.json","manufacturer-photos-batch-62.json","manufacturer-photos-batch-63.json","manufacturer-photos-batch-64.json","manufacturer-photos-batch-65.json","manufacturer-photos-batch-66.json","manufacturer-photos-batch-67.json"):
        if (root / file).is_file():
            shutil.copy2(root / file, out)
    for file in root.glob("*_enrichment.json"):
        shutil.copy2(file, out)
    product_template = (root / "product/index.html").read_text(encoding="utf-8")
    if len(re.findall(r"\bdata-product\b", product_template)) != 1:
        raise ValueError("Unexpected product template")
    routes = {}
    seen = collections.Counter()
    for item in products:
        if item.get("published") is False:
            continue
        key = tuple(str(item.get(k) or "") for k in ("sku", "name", "category"))
        seen[key] += 1
        # The old URLs cannot disambiguate identical SKU/name/category rows either.
        if seen[key] == 1:
            routes[json.dumps(key, ensure_ascii=False, separators=(",", ":"))] = item["seo_url"]
        attrs = "".join(f' data-{k}="{html.escape(value, quote=True)}"'
                        for k, value in zip(("sku", "name", "category"), key))
        template = re.sub(r"\bdata-product\b", lambda _: "data-product" + attrs, product_template, count=1)
        title = html.escape(str(item.get("name") or "Товар") + " — TECHNODOM")
        template = re.sub(r"<title>.*?</title>", lambda _: f"<title>{title}</title>", template, count=1)
        if release_host:
            canonical = html.escape(f'https://{release_host}{item["seo_url"]}', quote=True)
            template = template.replace("</head>", f'<link rel="canonical" href="{canonical}"></head>', 1)
        dest = out / item["seo_url"].strip("/") / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(template, encoding="utf-8")
    (out / "assets/seo-routes.js").write_text("window.TD_SEO_ROUTES=" + json.dumps(routes, ensure_ascii=False) + ";\n", encoding="utf-8")
    for path in (out / "catalog").rglob("index.html"):
        if len(path.relative_to(out).parts) == 5:
            continue
        markup = path.read_text(encoding="utf-8")
        marker = '<script src="/assets/catalog.js">'
        if marker in markup:
            path.write_text(markup.replace(marker, '<script src="/assets/seo-routes.js"></script>' + marker, 1), encoding="utf-8")
    if release_host:
        out.joinpath(".nojekyll").touch()
        shutil.copy2(root / "CNAME", out)
        # Keep the source JSON intact, but do not ship unpublished products.
        public = json.loads((root / "TECHNODOM_catalog_2.json").read_text(encoding="utf-8"))
        public["products"] = [product for product in products if product.get("published") is not False]
        (out / "TECHNODOM_catalog_2.json").write_text(json.dumps(public, ensure_ascii=False, separators=(",", ":"))+"\n", encoding="utf-8")
        locs = "\n".join(f'<url><loc>https://{release_host}{html.escape(product["seo_url"])}</loc></url>' for product in public["products"])
        (out / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+locs+'\n</urlset>\n', encoding="utf-8")
        (out / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: https://{release_host}/sitemap.xml\n", encoding="utf-8")
    return sum(count - 1 for count in seen.values() if count > 1)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json-output", type=Path, required=True)
    parser.add_argument("--preview-directory", type=Path)
    parser.add_argument("--stage-release", action="store_true", help="Prepare release files locally; never publishes")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    source = root / "TECHNODOM_catalog_2.json"
    if args.json_output.resolve() == source.resolve():
        parser.error("Choose a separate output; the source catalog is not modified")
    data = add_urls(json.loads(source.read_text(encoding="utf-8")))
    args.json_output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f'{len(data["products"])} unique seo_url values')
    if args.stage_release and not args.preview_directory:
        parser.error("--stage-release requires --preview-directory")
    if args.preview_directory:
        host = None
        if args.stage_release:
            host = (root / "CNAME").read_text(encoding="utf-8").strip()
            if not re.fullmatch(r"[a-z0-9]+(?:[.-][a-z0-9]+)+", host):
                parser.error("Expected an existing DNS hostname in CNAME")
        duplicates = build_preview(root, args.preview_directory, data["products"], host)
        print(f"Preview built. Indistinguishable extra catalog rows: {duplicates}")

if __name__ == "__main__":
    main()
