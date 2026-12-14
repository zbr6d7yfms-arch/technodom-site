# TECHNODOM catalog preview

The committed source catalog is unchanged. For a local preview with readable product URLs:

```sh
python3 scripts/build_catalog_seo.py --json-output /tmp/catalog-with-seo.json --preview-directory /tmp/technodom-preview
python3 -m http.server 8765 --directory /tmp/technodom-preview
```

Open `http://localhost:8765/catalog/`. Choose a fresh directory for each build. The generated JSON adds only `seo_url` to each product; the generated HTML includes only published rows. Old `/product/?sku=…` links remain supported. Similar names sharing a URL receive an SKU suffix; no output path is overwritten.

The draft branch serves existing URLs unless the generated build is deployed explicitly. This command does not deploy or change the current site.

`mvi-stainless-official.json` contains official titles, product pages and photos from the MVI manufacturer’s public AISI 304 catalog, matched by exact unique SKU. Prices and stock are not imported from the manufacturer. Unmatched or conflicting variants are not assigned images.

For form verification use a mocked response in the browser; confirmation of actual mail delivery requires a separate labeled test of the receiving inbox.
