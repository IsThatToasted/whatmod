# RUEVANT — Static Brand Storefront v1.0

A complete, self-contained, responsive luxury streetwear brand concept storefront for RUEVANT.

## First steps

1. Open `index.html` in your browser to explore the site. (The pages also work via the included server helper.)
2. On Windows, double-click `PREVIEW-WINDOWS.bat` to start a local test server and open the site.
3. Upload **all files and folders inside this ZIP's `RUEVANT_STORE_STATIC/` folder** into your existing hosting site's `RUEVANT/` directory or `rue/` directory. Preserve the paths and filenames. Then visit `https://whatmod.com/RUEVANT/` or `https://whatmod.com/rue/` respectively.

The site uses **relative URLs only** and has no build tooling, npm dependencies, server functions, API keys, or third-party fonts. You do not need to edit any source paths to switch between `/RUEVANT/` and `/rue/`.

## Pages

- `index.html` — home/editorial landing page
- `collection.html` — product studies, category filters, search term support
- `product.html?piece=the-unseen` — individual concept page, image views, local saved list
- `product.html?piece=the-way-through`
- `product.html?piece=beneath-the-surface`
- `lookbook.html` — image-led lookbook
- `about.html` — brand philosophy

## Design rules

The approved intertwined **RV monogram is immutable**. The exact approved raster artwork has been included as:

- `assets/brand/rv-monogram-original.png`
- `assets/brand/rv-lockup-original.png`

Do not regenerate, redraw, recolor, stretch, or change the silhouette of the mark. It is displayed directly as an `<img>` and scaled proportionally with CSS. The tiny favicon is only a resized bitmap of that existing mark, not a new logo.

All garment imagery is sourced from the previously developed RUEVANT concept mockups and optimized for the web. Product pictures are concepts, **not actual photographed inventory**.

## What works

- Mobile menu and responsive navigation
- Responsive hero and editorial sections
- Product listing, category filters, working search
- Product details and image galleries / full-screen artwork zoom
- Saved items panel, stored locally in the browser via localStorage
- Accessible controls and keyboard Escape for overlays
- No dependencies or external HTTP requests; offline-capable after files are downloaded

## What is *intentionally* not live

- No shopping cart, payments, checkout, real orders, pricing, or inventory
- No email collection (there's no backend connected)
- No fake waitlist success or newsletter database
- No production specs or size charts (garments are in development)

When you are ready to sell, connect a provider such as Shopify or another hosted checkout **only after** configuring actual products, sizes, inventory, pricing, policies, and payments. Leave the existing concept disclaimer visible until the site is ready for sales.

## Hosting at whatmod.com

### Existing GitHub Pages custom-domain repository

Example existing repository structure:

```text
<repo root>/
  index.html
  other-site-files...
  RUEVANT/
    index.html
    collection.html
    product.html
    lookbook.html
    about.html
    assets/
```

If you choose the shorter address, name the new folder `rue` instead. **Do not upload this ZIP's files to the root of your existing WhatMod site**, because that could overwrite your other apps. Avoid adding a second `CNAME` inside the RUEVANT folder. GitHub Pages and most static hosts treat path capitalization as distinct; match the exact deployed folder.

For a standard GitHub Pages branch deployment, commit files to the deployed branch and directory. If your existing whatmod.com deployment is driven by Cloudflare Pages or another platform, add the folder to the repository's published output directory instead. This ZIP **does not modify your current hosting**.

### Other static hosts

Upload the directory as part of your hosted site's public assets. A static host that serves ordinary HTML files under a subdirectory is enough. The pages don't require URL rewrites.

## Updating the store

- Products / titles / stories / pictures: edit `ITEMS` at the top of `assets/js/site.js`.
- Colors and layout: edit the CSS variables near the top of `assets/css/site.css`.
- Replace photo mockups: add new optimized `.webp` files to `assets/images/` and update image names in JS.
- SEO metadata: change titles, descriptions, and social-image path in individual HTML files.
- Active release details: only after actual manufacturing and launch have been confirmed, change the placeholder labels and replace concept-only interactions with functional commerce.

## Privacy

This site has no analytics, ad pixels, tracking scripts, or outgoing network calls. Saved items are written to localStorage on the visitor's device only.

---

RUEVANT / WHAT REMAINS, BECOMES.
