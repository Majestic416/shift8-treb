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
