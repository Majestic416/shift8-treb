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
2. Run those requests in parallel, with exact endpoint allowlisting, escaped keys, a strict four-field projection, Northstar's accepted literal OData option names, `$orderby=Order`, `$top=100`, and the existing timeout. Rank `PreferredPhotoYN` locally after retrieval because AMPRE rejects it in this endpoint's order clause. Do not use `URLSearchParams` for option names: AMPRE rejects `%24filter` / `%24orderby` even though the dollar-prefixed literal form succeeds.
3. Reuse the reviewed per-photo variant aggregation and allow each listing request to fail independently.
4. Preserve live listing facts and placeholders for any request without a usable photo.
5. Add regression coverage for the six-listing request cap, rejected-key omission, partial failure, and token non-disclosure.
6. Deploy privately and require an authenticated hosted `withImage > 0` result before marking complete.

Phase 2 files remain within the previously declared file list.

## Phase 3 — Separate Private Media Credential

Phase 2 proved request shape and batch size are not the blocker: six independent hosted Media requests still returned no photo URLs with the lab's IDX credential. Northstar's production resolver deliberately prefers DLA, then VOW, then IDX for Media.

1. Keep Property strictly on an IDX-equivalent credential (`PROPTX_IDX_TOKEN`, then the existing generic access-token compatibility path). DLA/VOW presence alone must never trigger a Property request.
2. Resolve Media independently: dedicated `PROPTX_MEDIA_TOKEN`, then DLA, VOW, and finally the resolved IDX Property token. Higher-tier credentials may be used only for the six Media requests keyed from already consent-filtered IDX Property results.
3. Approval satisfied: Michael explicitly approved this cross-project reuse on 2026-08-22. Entitlement basis: the credential is already configured by Northstar for the same read-only PropTx Media operation; reuse is limited to the same operation in Michael's owner-only lab.
4. After approval, transfer the value only inside one in-memory tool orchestration: it must not appear in shell arguments/history, direct tool output, screenshots, packet/audit text, logs, or fixtures. Record only the variable name, secret presence, environment revision, and sanitized response shape.
5. Keep the same active/available/display-consent Property filters and the six bounded per-listing Media pulls.
6. Test dedicated Media-token precedence, DLA/VOW Media fallbacks, IDX-only legacy behavior, no higher-tier Property fallback, invalid Media URL receiving no Media secret, and both token values absent from URLs, results, and captured logs.
7. Deploy privately and require `mode: live`, 9 listings, and `withImage > 0` in a sanitized hosted shape check.

Phase 3 touches only the previously declared route/test/packet files plus the private hosted environment configuration.

## Phase 4 — VOW Sold Slice + DLA Photos

Michael extended the private-lab comparison to include sold records and reconfirmed that live photos should be pulled.

1. Preserve the active Property request on the IDX credential only. Only after a successful, nonempty IDX result, make a second independently fail-soft Property request using only `PROPTX_VOW_TOKEN`, filtered to `(StandardStatus eq 'Closed' or StandardStatus eq 'Sold')`, ordered newest close first, with `$top=9`, and projected to the existing safe listing fields plus `ClosePrice`, `CloseDate`, `OriginalListPrice`, and `DaysOnMarket`. The sold normalizer is also hard-capped at nine.
2. Normalize VOW records separately and require `InternetEntireListingDisplayYN === true` before return or Media use. Sold price/date and days on market may appear only on closed VOW rows; active rows must never receive them. Continue withholding an address unless `InternetAddressDisplayYN` is explicitly true. A rejected VOW key must never enter a Media request.
3. Model closed sale and lease outcomes distinctly: `Sold` for sale transactions and `Leased` for lease transactions, with matching card/filter labels and monthly-price suffix for leases. Add a closed-lease counterexample test so `Closed` is never blindly relabeled `Sold`.
4. Return active IDX and closed VOW records together while keeping credentials and queries independent. A VOW failure preserves live IDX results. Missing, failed, or empty IDX returns the safe synthetic fallback and makes zero VOW or Media requests; VOW/DLA presence cannot impersonate IDX.
5. Resolve photo authorization independently (`PROPTX_MEDIA_TOKEN`, then DLA, VOW, IDX). Use it only against the exact Media allowlist and only for consent-eligible keys returned by the bounded Property queries. Pull up to six active and six closed photos in parallel, preserving per-listing fail-soft behavior and returning only `imageUrl`.
6. Add a distinct `Sold / leased (VOW)` filter and closed-card treatment. Closed cards show close price and date; active sale/lease filters exclude closed rows. Label live mode `IDX + VOW` so this remains a mechanism comparison rather than a production VOW portal.
7. Extend tests for `$top` and normalizer caps, token separation, whole-listing rejection, rejected-key Media omission, sold-field isolation, partial VOW failure, zero VOW/Media calls without successful IDX, closed-lease handling, split Media cap, Media-token precedence/fallback, non-disclosure, and invalid-origin rejection.
8. Approval and authority: Michael explicitly requested VOW sold data in this owner-only lab and confirmed approval to proceed. The single allowed Site identity is the registered viewer; VOW data remains behind that authentication boundary. Apply Phase 3's one-orchestration, non-disclosing transfer rules to both VOW and Media secrets, and record only names/presence/revision.
9. Configure the owner-only Site with separate `PROPTX_VOW_TOKEN` and `PROPTX_MEDIA_TOKEN` secrets, deploy, and require a sanitized authenticated check with nonzero active, closed, and photo counts. Anonymous page/API access must remain 401.

Phase 4 remains within the declared route, normalizer, UI, test, and packet files plus private hosted environment configuration.

## Phase 5 — Photo Delivery Performance

The live Site now returns photos correctly, but the current route selects the largest feed variant and makes one Media request per displayed key. A sanitized live sample measured 3840px at roughly 1.7 MB, 1920px at 452 KB, and 960px at 153 KB.

1. Preserve the existing six-active plus six-closed cap and credential/consent boundaries, but combine those eligible keys into one literal-OData Media request. De-duplicate keys while retaining active-first order, preserve the 128-character key limit, and set the global `$top` to `min(uniqueKeyCount * 100, 1200)`. This bounds the total response but does not promise exactly 100 rows per key. Keep strict origin allowlisting, apostrophe escaping, literal `$` option names, four-field projection, `$orderby=Order`, timeout, and fail-soft behavior.
2. Keep physical-photo grouping and preferred/order ranking, but select the 960px `rs:fit` variant when available. Otherwise choose the smallest valid variant above 960px, then the largest below it, then an unknown-size HTTPS fallback. This removes the current automatic 3840px choice without degrading cards to thumbnails.
3. Mark the featured image high-priority and all remote images async-decoding; keep below-fold card images lazy. Preserve native `<img>`, no-referrer, and broken-image fallback.
4. With one HTTP request, row-level partial success means missing, invalid, or unrequested rows leave only their corresponding listing on a placeholder. A 4xx, malformed payload, or timeout leaves placeholders for every requested key while preserving all IDX/VOW facts.
5. Update regression coverage to prove one-key `$top=100`, twelve-unique-key `$top=1200`, de-duplication and ordering, the split cap, rejected-key omission, literal OData names, credential isolation, row-level partial success, total batch failure, and apostrophe safety. Variant tests must prove: exact 960 beats 1920/3840; smallest above 960 wins without exact; largest below wins without a larger variant; unknown size is last resort; and preferred/order picks the physical photo before resolution picks its variant.
6. Run lint, unit, production-build, and rendered checks. Deploy to the existing owner-only Site and require 18 live records, 12 HTTPS photos, 960px selected variants where offered, and anonymous 401s. Performance gate: compare the median of three warm authenticated `/api/listings` requests on the same hosted environment against the recorded Phase 4 median of 2.049 seconds; the Phase 5 median must be lower.

### Phase 5 Files Touched

- `prototype/app/api/listings/route.ts`
- `prototype/app/components/listing-explorer.tsx`
- `prototype/tests/proptx-route.test.ts`
- `prototype/tests/rendered-html.test.mjs`
- `docs/agent-work/2026-08-22-proptx-site-northstar-brand/handoff.md`
- `docs/agent-work/2026-08-22-proptx-site-northstar-brand/plan.md`
- `docs/agent-work/2026-08-22-proptx-site-northstar-brand/audit.md`
- `docs/agent-work/2026-08-22-proptx-site-northstar-brand/review.md`
