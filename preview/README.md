# TECHNODOM Premium — isolated preview

This directory is an isolated visual and interaction prototype. It does not replace or modify the production homepage, catalogue, cart, forms, Cloudflare Worker, Resend, or current product routes.

## Included
- Premium Engineering visual direction.
- Original current TECHNODOM brand asset, loaded from the existing production logo path.
- Service blocks: project design, installation/commissioning, maintenance.
- Brand directory and category cards generated from the published product catalogue.
- Dynamic brand filters: options are recalculated for the selected category; brands without matching products are hidden.
- Product cards with SKU, description, source image when present, and price from the base catalogue marked as indicative.
- Responsive desktop/mobile layout.

## Data and safety
- Reads `TECHNODOM_catalog_2.json` from the public `main` branch as a read-only source.
- Images are loaded from existing public TECHNODOM asset paths.
- This preview does not connect the live offer/stock resolver, cart, order submission, Cloudflare Worker, or Resend.
- Prices from the base catalogue are not a commercial offer. Stock is not displayed as confirmed.
- No production files or `main` branch files are changed by this preview.

## Local testing
Serve this folder over HTTP (not `file://`), e.g. `python -m http.server 8080`, then open `http://localhost:8080/preview/`.
