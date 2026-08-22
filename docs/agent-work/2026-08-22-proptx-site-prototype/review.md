# Review

## Review Plan — round 1

Verdict: **FIX FIRST**.

Required changes: name and test the owner-only access control; fail closed on whole-listing and address display flags; add deterministic compliance fixtures and a strict response allowlist; extend secret checks to responses, request URLs, errors, and logs; make fallback content wholly synthetic and visibly labelled.

All five items were incorporated into `plan.md`. Round 2 pending.

## Review Plan — round 2

Verdict: **APPROVE**. The fresh reviewer confirmed all five blockers closed and the implementation scope testable.

## Review Diff — round 1

Verdict: **DO NOT SHIP**. No P0; four P1 and two P2 findings:

- availability filtering failed open for missing or unexpected contract states;
- a configurable listings URL could receive the bearer token without an origin allowlist;
- owner-only access remained an unverified platform assumption;
- the Sites starter left an unborn nested Git repository and the outer ignore rules excluded the lockfile and environment template;
- the RSC runtime needed the patched React 19.2.8 line;
- the upstream fetch lacked a timeout and deterministic security-path tests.

Remediation applied: exact `Available` matching upstream and locally; exact HTTPS origin/path allowlist; an eight-second abort timeout; mocked success, invalid-origin, non-2xx, malformed-JSON, timeout, URL, response, log, and token-disclosure tests; React/RSC 19.2.8; production audit clean; nested starter metadata moved to a recoverable sibling backup; lockfile and `.env.example` explicitly tracked. The owner-only platform gate remains the hard pre-credential deployment gate and is intentionally pending the demo deployment.

Round 2 pending.

## Review Diff — round 2

Verdict: **SHIP**. No P0, P1, or P2 findings remain. The reviewer independently reran the relevant tests and confirmed all six findings resolved. Live IDX credential attachment remains forbidden until the external owner-only gate blocks anonymous access to both `/` and `/api/listings`.
