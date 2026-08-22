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
- Michael explicitly approved Media-only reuse of Northstar's existing DLA credential in this owner-only lab on 2026-08-22. No raw credential value may be recorded in this packet.
- Michael then explicitly requested and approved a separate VOW sold slice and reconfirmed the photo pull. The owner-only Site identity is the registered VOW viewer. The revised boundary is IDX for active Property, VOW for closed Property, and DLA-preferred authorization for Media only; raw credential values remain excluded from this packet.

## Phase 4 Verification

- Active Property uses only the IDX credential; VOW Property uses only the VOW credential; Media resolves dedicated Media, DLA, VOW, then IDX without crossing request classes.
- VOW is called only after a successful nonempty IDX response, is capped at nine upstream and downstream, and enforces whole-listing/address consent before return or Media use.
- Closed sales and leases are labeled separately. Rows without a positive close price are omitted so list price cannot be presented as the completed transaction price.
- Media pulls are capped at six active plus six closed keys and fail independently.
- `npm run lint`: pass.
- `npm test`: pass — 28 unit tests, production build, and 3 rendered/API tests.
- `git diff --check`: pass.
- Hosted version 5 confirmed 9 active and 9 closed VOW rows but zero images. A sanitized direct probe proved the DLA credential returns 80 HTTPS Media rows for a sampled active key; the same probe reproduced HTTP 400 only when the lab added `PreferredPhotoYN desc` to `$orderby`. The route now uses Northstar's accepted `$orderby=Order` and retains local preferred-photo ranking.
- A follow-up exact-shape probe isolated a second rejection: `URLSearchParams` encoded OData option names as `%24filter` / `%24orderby` and AMPRE returned 400, while literal `$filter` / `$orderby=Order` returned 200 with the same 80 rows. The route now preserves literal dollar-prefixed option names and encodes only the filter expression.
- Hosted Site version 7 deployed successfully from commit `e8b94a106ebfa59fd8621d84c1dac347421d8900` with environment revision 2.
- Sanitized authenticated shape: `mode: live`, 18 total, 9 active, 2 sold, 7 leased, 12 with HTTPS images.
- Runtime secrets `PROPTX_IDX_TOKEN`, `PROPTX_VOW_TOKEN`, and `PROPTX_MEDIA_TOKEN` are present and redacted.
- Access remains owner-only custom: one allowed account, zero groups, zero external visitors. Anonymous page and API checks both return 401.
- Phase 5 pre-change performance baseline: three warm authenticated `/api/listings` requests took 1.553s, 2.049s, and 2.198s; median 2.049s on hosted version 7.

## Phase 5 Verification

- One sanitized live-shaped request with six active plus six closed keys returned HTTP 200, 1,200 bounded Media rows, coverage for all 12 keys, and 240 available 960px variants in 377ms.
- Lint passed from an exact temporary source copy with a fresh dependency install after the workspace dependency tree stalled on filesystem reads without producing an error.
- `npm test`: pass — 30 unit tests, production build, and 3 rendered/API tests from that exact source copy.
- Workspace `git diff --check`: pass.
- Fresh diff review: APPROVE.
- Hosted Site version 8 deployed successfully with the same owner-only policy and environment revision.
- Sanitized authenticated shape: `mode: live`, 18 total, 9 active, 9 closed, 12 HTTPS images; all 12 selected URLs are 960px `rs:fit` variants.
- Three warm authenticated requests took 1.463s, 1.567s, and 1.719s; median 1.567s versus the 2.049s baseline (about 23.5% lower).
- Anonymous page and API checks both remain 401.
