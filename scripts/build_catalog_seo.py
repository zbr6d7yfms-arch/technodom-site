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

def build_preview(root, out, products):
    if out.exists() or out.resolve() == root.resolve():
        raise ValueError("Choose a new, empty preview destination")
    out.mkdir(parents=True)
    for name in ("assets", "about", "brands", "catalog", "contacts", "library", "product", "request", "solutions"):
        shutil.copytree(root / name, out / name)
    for file in ("index.html", "favicon.ico", "favicon.svg", "TECHNODOM_catalog_2.json",
                 "enrichment-index.json", "mvi-stainless-official.json"):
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
    return sum(count - 1 for count in seen.values() if count > 1)

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--json-output", type=Path, required=True)
    parser.add_argument("--preview-directory", type=Path)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    source = root / "TECHNODOM_catalog_2.json"
    if args.json_output.resolve() == source.resolve():
        parser.error("Choose a separate output; the source catalog is not modified")
    data = add_urls(json.loads(source.read_text(encoding="utf-8")))
    args.json_output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f'{len(data["products"])} unique seo_url values')
    if args.preview_directory:
        duplicates = build_preview(root, args.preview_directory, data["products"])
        print(f"Preview built. Indistinguishable extra catalog rows: {duplicates}")

if __name__ == "__main__":
    main()
