# Audit

## Implementation

- `PublicListing` now carries only one optional `imageUrl`; raw Media rows are never returned.
- Media is requested only for consent-eligible listing keys from the exact `query.ampre.ca/odata/Media` resource.
- Rows must be requested-key and HTTPS. Selection follows Northstar's production Media contract: preferred-first, then ascending `Order`, then highest detected URL resolution, then feed order.
- Media errors preserve live listing facts with null images.
- The user interface uses Northstar's canonical logo plus Outfit/Instrument Serif, `#faf9f6`, `#1b4332`, and `#b45309`.

## Verification Results

- `npm run lint`: pass, zero warnings.
- `npm test`: pass.
  - 17 unit tests for listing consent, resource allowlists, Media projection/selection/bounds/escaping, privacy, invalid optional configuration, and failure behavior.
  - production build passed.
  - 3 server-render/API shell tests passed.
- `git diff --check`: pass before final packet update.
- Local preview: HTTP 200 on explicit unclaimed port 4178 and opened in the Codex browser.
- Logo: source and copied SHA-256 both `7e73eba77667ff1a0d8ffe07f20a90255ae540e5a76df79681a02349b06fb6ba`; 1024 x 1024 PNG.
- Social preview: valid 1200 x 630 PNG.
- Site access pre-deploy: owner-only custom policy; one allowed account, zero groups, zero external visitors.
- A transient full-disk error interrupted one rebuild after the fixes. Stopping the preview released space; the complete test/build gate then passed cleanly.
- Hosted version 2 returned 9 live listings but 0 images. That proved `MediaCategory` / `ImageSizeDescription` was not a viable live projection for this feed; the implementation was corrected to mirror Northstar's URL-variant Media selection and must be redeployed before completion.
- Hosted version 3 deployed successfully from commit `f0631802a3fca6c87e5635cb95e1a95a3d3e7db8` with environment revision 1. Authenticated shape check still returned `mode: live`, 9 listings, and 0 HTTPS image URLs. Anonymous page and API access remain 401. The remaining problem is unresolved and requires a narrow upstream Media status/count diagnostic.

## Changelog Notes

Northstar visual identity and preferred PropTx listing photos are now applied to the private WordPress-free lab. Listing and address consent remains fail-closed, and photo failure no longer downgrades live listing data.

## Phase 2 Verification

- Replaced the empty multi-listing Media batch with at most six parallel Shift8-style per-listing pulls.
- Each pull is capped at 100 rows, preserves exact origin and key-length guards, and fails independently.
- `npm run lint`: pass.
- `npm test`: pass — 19 unit tests, production build, and 3 rendered/API tests.
- New regression gates cover the six-request cap, consent-rejected key omission, apostrophe escaping, partial Media failure, and token non-disclosure.
- Hosted version 4 succeeded, but its sanitized authenticated check still returned `mode: live`, 9 listings, and 0 HTTPS image URLs. Request shape and batch size are ruled out; the remaining likely boundary is Media credential tier.
