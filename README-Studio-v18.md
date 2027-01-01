# Our Closet v18 — Studio
Patch for production v17 (repository IsThatToasted/whatmod, production path `cmfrt/`).

## Install
1. Back up or commit the existing v17 files.
2. Extract this ZIP into the **repository root**, overwriting only its six `cmfrt/` files. Keep all existing files, especially `cmfrt/img/` (1,045 images), catalog scripts, SDK, legacy stylesheets and sizing scripts.
3. Review changes and commit to main yourself when ready. The production URL and GitHub Pages workflow remain unchanged.
4. Optional but recommended: in your **existing** Supabase project's SQL Editor, manually run `closet-dev/closet_preferences18.sql` once. This is independent of the closet data schema. Without it, all wardrobe records still sync through the original backend; new preferences, favorites, edits and wear logs remain persisted locally for each authenticated account. The Studio Settings → Data & account page reports the status and offers a retry.
5. After publishing, hard-refresh. Studio is the default for authenticated accounts. Select Settings → Appearance → Heritage to return to the original layout. In Heritage, Appearance returns to Studio.

## What changed
- A separate theme registry and presentation shell share the existing app state, catalog, native editors, fit engine and access logic. Further themes can register their own route and render handlers without forking the backend.
- Home uses previews of actual wardrobe entries and includes recent pieces, brands, favorites, wishlist and edits. Sections are individually toggleable.
- Wardrobe/Wishlist show scoped owned/wanted items grouped by style; each card lists size(s), color, quantity and wearers. Browse colors with arrow buttons. Discover is independent of wardrobe and has archive/release/brand/category filters; all available existing catalog IDs and color keys remain intact.
- Product details link catalog references and launch the existing add, edit, sizing, and preview workflow. Mobile add uses the existing camera intake and catalog matching.
- My fit exposes a concise recommendation summary and keeps the existing reference-brand, bra, pants, measurements, comparisons and feedback tools. No paid AI or new external service is required.
- Personal settings include theme, system/light/dark in Studio, accent color, density, display name/avatar, landing page, wearer, default filters, sort, homepage sections, fit notes, sharing, in-app indicators and preference backup/restore.
- My edits supports user-private collections, outfits, manual wear logs, a wardrobe summary and smart filters. These reference existing item IDs, rather than duplicating garment entries. Duplicate prompts do not block legitimate repeat purchases.
- The current assigned closet and invitation screen remain v17's access model. No change to memberships, grants, auth settings or closet records. Avatar/display name do not rename the shared wearer slots or change the Google account.

## Isolation and migration
The optional migration creates a new owner-keyed preferences table with RLS and a SECURITY INVOKER patch RPC. It grants signed-in users access only to their own preference row. It does not modify existing tables, policies, storage or functions. Top-level preference patches preserve unrelated fields when multiple devices edit them. Local preference cache keys include the authenticated UUID. Same-field edits on multiple devices are last-write-wins. Data export for personal preferences is separate from the existing wardrobe backup.

## Files and verification
- Replaced: `cmfrt/index.html`, `cmfrt/app.js`, `cmfrt/intake.js`.
- Added: `cmfrt/theme18.js`, `cmfrt/studio18.js`, `cmfrt/studio18.css`.
- Optional separate SQL and tests: `closet-dev/`.
- Regression checks: v17 owned-home, size picker, intake/guest and Lost Hills catalog/provenance tests passed. Studio fixture checks passed for actual owned images, owner/size grouping, preview cycling, native editor, wishlist, archive filter, collections, sizing, theme round-trip and per-account local settings. Isolated PostgreSQL-compatible tests passed for migration replay, user isolation and anonymous denial. Chromium desktop/mobile smoke tested with synthetic closet data and local images; no real account data was written.
- To rerun DOM tests from repository root: install jsdom in a temporary directory (or as a local dev dependency), then run `node closet-dev/studio18_test.cjs`. Set `JSDOM_PATH` to the installed package path if needed. For the SQL test install `@electric-sql/pglite` as a local dev dependency or supply `PGLITE_PATH`, then run `node closet-dev/studio18_sql_test.cjs`. These tests use simulated/isolated data, not production Supabase.

## Boundaries
No deployment or production SQL execution was performed. Production Google OAuth, real device camera capture and live cross-device sync require a post-upload smoke test. Appearance/density/accent apply to Studio; Heritage intentionally retains its original design. In-app notifications only (no push or email). Outfits and wear history are manually maintained. Preferences can be backed up and restored, while the existing app handles closet backup and account sign-out. Account deletion and a new multi-closet provisioning system are outside this non-destructive patch. No new catalog styles or image downloads are included.
