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
