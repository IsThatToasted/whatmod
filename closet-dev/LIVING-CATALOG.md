# Our Closet — Living Catalog

Studio: Discover → Living catalog. Heritage: Living catalog in the top toolbar.

1. Choose a starter retailer or enter a brand and HTTPS storefront, collection or product address.
2. Scan now to preview products. Select up to 50 new styles/color additions at a time, then Import selected. These go into Discover, not ownership or wishlist.
3. Save watch to the current closet. Optionally enable automatic import. An eligible watched source is checked once per app visit (no more than once daily per source); the next Shopify page is rotated across future visits. Other brand-vendor names are held for manual review; unknown categories are not auto-imported.
4. Browse scheduled archive to review the curated public snapshots. Comfrt and Evil Vice are initially registered; other brands remain discoverable from their verified store addresses/manual feeds. A missing sighting does not establish discontinuation.
5. If a store blocks scans, enter a Shopify `*.myshopify.com` shop address or import its public Shopify JSON file or saved product-page HTML containing Schema.org Product metadata. No HTML scripts are executed. CORS-enabled product pages can be read directly. Non-Shopify whole-store scans are not guaranteed.

## Cost and safety
No paid model, no npm dependencies, no image re-embedding. The existing catalog/closet ID and sync model are unchanged. User-entered store sources stay in their existing closet data and are never sent to the scheduled public GitHub job. Imported entries synchronize as ordinary custom styles and colors. Image previews link to retailer-provided photos; ambiguous multi-color images stay blank rather than guess. Broken external photos may need manual replacement.

The isolated `closet-catalog-scan` Supabase Edge Function authenticates the existing user token with Supabase Auth, then uses a service-only quota RPC. It fetches only HTTPS fixed Shopify product endpoints on Comfrt, Evil Vice, or an exact single-label Shopify-hosted subdomain; redirects are disabled. It has per-user (10/day), global (250/day), request-size and time limits. Direct browser fallback sends no credentials. The scanner is designed for free tiers; provider limits and GitHub scheduled-run availability still apply.

The GitHub workflow refreshes the two curated retailer feeds weekly, preserves earlier sightings, and requests the already-configured Pages workflow only after a snapshot change. It contains no private database keys. If both stores block public feeds, the snapshot reports unavailable rather than fabricating products.

## Tests
`node closet-dev/living-test.cjs` and `node closet-dev/living-integration-test.cjs` use offline fixtures, including the real existing catalog constructor. Optional browser smoke: `CLOSET_FIXTURE_DIR=/absolute/path/to/complete/cmfrt node closet-dev/living-browser-test.cjs` (Playwright + Chromium installed). The new quota migration and Edge Function were applied separately. To redeploy the Edge Function, upload both files in `closet-dev/supabase/functions/closet-catalog-scan/` and keep its built-in explicit Auth check active.
