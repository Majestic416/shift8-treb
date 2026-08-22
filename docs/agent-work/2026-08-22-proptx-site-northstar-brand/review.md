# Review

## Plan Review 1 — FIX FIRST

- Add required operating-brokerage attribution and render assertion.
- Pin the Media contract, deterministic selection, allowlist, and output projection.
- Test fail-soft behavior and ensure rejected listing keys never reach Media.
- Use native `<img>` with a no-referrer policy and broken-image fallback.
- Pin exact brand tokens/fonts and validate copied/generated assets.

The plan was corrected for all five findings. A fresh follow-up verdict is required before implementation.

## Plan Review 2 — APPROVE

The fresh-context reviewer confirmed that all five blockers were resolved and the declared file scope covers the implementation.

## Diff Review 1 — FIX FIRST

- Push photo/largest filtering and preferred-first ordering into the Media query before its `$top` cap.
- Darken required brokerage attribution to meet text contrast.
- Preserve live Property listings when only the optional Media configuration is invalid.

All three findings were corrected; a fresh follow-up verdict is required.

## Diff Review 2 — APPROVE

The fresh-context reviewer verified all three corrections, reran lint/tests/build/diff checks, and found no remaining concrete issue.

## Hosted Verification Follow-up

Version 2 returned live listings but no images. The code used stricter Media fields than Northstar's proven production client. The same-scope implementation now mirrors Northstar's four-field Media projection and URL-resolution ranking; a fresh diff review is required after verification.

## Diff Review 3 — FIX FIRST

The reviewer found that variant metadata must be aggregated per physical photo before final selection. The implementation now mirrors Northstar exactly: variants group by their final URL path segment, retain the highest-resolution URL, inherit any preferred flag and minimum order, then compete at the photo level. A split-flag regression case covers the production edge case.

## Diff Review 4 — APPROVE

The fresh-context reviewer confirmed exact per-photo variant aggregation, the split-flag regression case, and a clean full lint/test/build/diff gate.

## Phase 2 Plan Review — APPROVE

The fresh-context reviewer approved six bounded per-listing Media pulls with independent failure handling and required preservation of the 128-character key guard and deterministic ordering.

## Phase 2 Diff Review — APPROVE

The fresh-context reviewer verified the six-request cap, parallel and independent failure behavior, exact projection/order/timeout, consent boundaries, secret handling, and the complete green test/build gate.

## Phase 3 Plan Review 1 — FIX FIRST

- Keep Property strictly on IDX-equivalent credentials; never fall back to VOW/DLA.
- Require explicit approval and entitlement confirmation before cross-project DLA-secret reuse.
- Define a non-disclosing in-memory transfer procedure.
- Expand the token precedence, fallback, invalid-origin, and non-disclosure test matrix.

The plan is corrected and paused at the approval gate.

## Phase 3 Plan Review 2 — APPROVE

After Michael's explicit approval, the reviewer accepted the IDX-only Property boundary, DLA-preferred Media resolver, in-memory secret-transfer controls, and token-isolation test matrix.

## Phase 4 Plan Review 1 — FIX FIRST

- Bound VOW upstream and downstream and prohibit VOW/Media calls without a successful IDX result.
- Apply whole-listing consent to VOW and omit rejected keys from Media.
- Distinguish closed leases from sold transactions.
- Record the owner-only VOW authority and extend non-disclosing transfer controls to both secrets.

The plan was corrected for all findings.

## Phase 4 Plan Review 2 — APPROVE

The reviewer approved the capped, consented, separately authenticated VOW slice and DLA-preferred photo flow.

## Phase 4 Diff Review 1 — FIX FIRST

The reviewer found that a closed row without `ClosePrice` could show list price beneath a Sold/Leased label. Closed rows now require a positive close price, and the UI cannot fall back to asking price.

## Phase 4 Diff Review 2 — APPROVE

The reviewer approved the price-integrity fix and the final boundary/consent/photo implementation after a green lint, 28-unit-test, production-build, rendered-test, and diff-check gate.

## Hosted Media Diagnostic Review — APPROVE

After version 5 exposed AMPRE's HTTP 400 response to the lab's unsupported preferred-photo sort, the route was aligned to Northstar's accepted `$orderby=Order` contract while preserving local preferred-photo ranking. The reviewer approved the focused fix after the full green gate.

## Hosted OData Encoding Review — APPROVE

The exact-shape probe then isolated AMPRE's rejection of percent-encoded OData option names. The reviewer approved literal `$filter`, `$select`, `$orderby`, and `$top` names with only the escaped filter expression encoded, plus a `%24` regression guard.

## Phase 5 Plan Review 1 — FIX FIRST

- Define the global batch `$top`, ordered de-duplication, and key-length/cap rules.
- Distinguish row-level partial success from total batch failure.
- Enumerate every image-variant fallback.
- Record a reproducible hosted latency baseline.

The plan was corrected for every finding.

## Phase 5 Plan Review 2 — APPROVE

The reviewer approved the single bounded Media batch, deterministic 960px selection, loading hints, failure model, and median-of-three performance gate.

## Phase 5 Diff Review — APPROVE

The fresh reviewer found no remaining issue in batching, bounds, consent, credential isolation, fail-soft behavior, variant ranking, loading hints, or tests. The exact-copy lint/test/build results and clean workspace diff check were accepted.
