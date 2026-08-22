# Plan

## Scope

1. Replace the editorial PropTx shell with Northstar's real 1024 x 1024 logo, exact Outfit + Instrument Serif type pairing, `#faf9f6` canvas, `#1b4332` deep-green accent, `#b45309` warm lab accent, rounded search surface, and soft listing cards.
2. Keep `PropTx Lab` visible as a private-mode badge, retain the repo comparison narrative, and include the required operating-brokerage attribution: Forest Hill Real Estate Inc Brokerage Boutique, 401-900 Yonge St, Toronto, Ontario M4W 3P5, 416-766-1600.
3. Extend the server route with an exact `https://query.ampre.ca/odata/Media` allowlist. After Property consent filtering, issue one bounded, apostrophe-escaped OData query for eligible `ResourceRecordKey` values only, matching Northstar's proven production contract with a strict `$select` of `ResourceRecordKey,MediaURL,Order,PreferredPhotoYN`.
4. Group Media rows by `ResourceRecordKey`; reject invalid, non-HTTPS, and unrequested-key rows; choose one URL by preferred-photo status first, then ascending `Order`, then highest detected `rs:fit` resolution, then feed order; return only `imageUrl`, never raw Media metadata. Media 4xx, malformed JSON, or timeout must preserve `mode: "live"` and listing facts with `imageUrl: null`.
5. Render remote photos with native `<img>`, `referrerPolicy="no-referrer"`, generic/property-safe alt text, and a client-side broken-image fallback. Do not send arbitrary URLs through the Next image optimizer.
6. Render brand-consistent architectural placeholders in synthetic or media-missing mode.
7. Generate a valid 1200 x 630 social preview framed as `Northstar PropTx Lab`, not a production announcement.
8. Build, run route/render tests, preview locally, deploy to the existing owner-only Site, and re-check access controls.

## Files Touched

- `prototype/app/api/listings/route.ts`
- `prototype/app/components/listing-explorer.tsx`
- `prototype/app/globals.css`
- `prototype/app/layout.tsx`
- `prototype/app/lib/listings.ts`
- `prototype/app/page.tsx`
- `prototype/public/northstar-logo.png`
- `prototype/public/og.png`
- `prototype/tests/proptx-route.test.ts`
- `prototype/tests/rendered-html.test.mjs`
- `docs/agent-work/2026-08-22-proptx-site-northstar-brand/handoff.md`
- `docs/agent-work/2026-08-22-proptx-site-northstar-brand/plan.md`
- `docs/agent-work/2026-08-22-proptx-site-northstar-brand/audit.md`
- `docs/agent-work/2026-08-22-proptx-site-northstar-brand/review.md`

## Verification

- Unit tests prove exact Property/Media origin allowlists, token non-disclosure, bounded/escaped media batching, deterministic selection, and that consent-rejected keys never enter the Media request.
- Unit tests prove Media 4xx, malformed JSON, and timeout preserve live listing facts with `imageUrl: null`; invalid/unrequested/non-HTTPS rows are rejected; highest-resolution preferred variants win; and neither raw Media metadata nor credentials escape.
- Render test proves the Northstar shell, private-lab framing, brokerage attribution, logo, and social metadata are server-rendered.
- Asset checks prove the copied logo matches the source and `og.png` is a valid 1200 x 630 image.
- `npm run build` succeeds.
- Local preview returns HTTP 200 and is opened in the app browser.
- Hosted deploy is `SUCCESS`, owner-only access remains unchanged, and authenticated Site/API checks succeed while anonymous checks remain 401.

## Phase 2 — Private-Lab Photo Pull

The production-style multi-listing Media request returned no photos in two hosted checks. For this private comparison lab, switch to the simpler Shift8 mechanism:

1. Query Media separately for at most the first six consent-eligible listing keys.
2. Run those requests in parallel, with exact endpoint allowlisting, escaped keys, a strict four-field projection, `$top=100`, and the existing timeout.
3. Reuse the reviewed per-photo variant aggregation and allow each listing request to fail independently.
4. Preserve live listing facts and placeholders for any request without a usable photo.
5. Add regression coverage for the six-listing request cap, rejected-key omission, partial failure, and token non-disclosure.
6. Deploy privately and require an authenticated hosted `withImage > 0` result before marking complete.

Phase 2 files remain within the previously declared file list.
