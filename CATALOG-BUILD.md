# TECHNODOM catalog preview

The committed source catalog is unchanged. For a local preview with readable product URLs:

```sh
python3 scripts/build_catalog_seo.py --json-output /tmp/catalog-with-seo.json --preview-directory /tmp/technodom-preview
python3 -m http.server 8765 --directory /tmp/technodom-preview
```

Open `http://localhost:8765/catalog/`. Choose a fresh directory for each build. The generated JSON adds only `seo_url` to each product; the generated HTML includes only published rows. Old `/product/?sku=…` links remain supported. Similar names sharing a URL receive an SKU suffix; no output path is overwritten.

The draft branch serves existing URLs unless the generated build is deployed explicitly. This command does not deploy or change the current site.

To stage files for GitHub Pages, add `--stage-release` and use a new output directory. That mode preserves the repository's CNAME, writes `.nojekyll`, a sitemap and canonical URLs, and omits unpublished products from the public catalog JSON. The separate JSON produced by `--json-output` remains a complete, unmodified copy except for the added `seo_url` field. Do not replace the live site until the release conditions are met.

`mvi-stainless-official.json` contains official titles, product pages and photos from the MVI manufacturer’s public AISI 304 catalog, matched by exact unique SKU. Prices and stock are not imported from the manufacturer. Unmatched or conflicting variants are not assigned images.

For form verification use a mocked response in the browser; confirmation of actual mail delivery requires a separate labeled test of the receiving inbox.

`manufacturer-photos.json` contains official catalog photos matched by explicit SKU. The image and manufacturer product page are preserved in each record. Where the source displays one gallery for multiple models, the site labels the image as a series photo; it does not claim variant-specific photography. Source product prices, stock, and names are not imported from this manifest.

`manufacturer-photos-batch-2.json` supplies additional manufacturer matches without replacing earlier photo records. The public listing or product page must show the exact article and a compatible title; ambiguous variants are not assigned images.

`manufacturer-photos-batch-3.json` adds further data checked against articles and names on manufacturer pages or a distributor’s exact catalogue table. Distributor links appear as photo sources, not manufacturer pages. The loader keeps existing images before looking up new batches.
