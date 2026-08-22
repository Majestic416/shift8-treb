# Plan

## Product slice

Build a one-route, owner-only listing explorer that makes the Shift8 plugin's useful idea visible without WordPress: current PropTx IDX listings, a polished catalog/detail interaction, and an explicit comparison of the source plugin with Northstar and BrokerBase.

The first meaningful preview may use synthetic fallback records. Live PropTx data is fetched only by a server route; the browser never receives the bearer token. The hosted version uses the Codex Sites owner-only access policy, and both the page and server route sit behind that platform gate.

## Data and compliance rules

- Use the IDX credential only; do not request VOW/DLA or sold data.
- Fetch only active, available listings and cap the response.
- Fail closed on display consent: normalize known boolean encodings, display a listing only when `InternetEntireListingDisplayYN` is affirmatively true, and mask the address unless `InternetAddressDisplayYN` is affirmatively true. Missing, null, or malformed flags never grant display.
- Select only the fields rendered by the prototype. Description comes only from the displayable `PublicRemarks` field. Never request or return private remarks, showing instructions, compensation, or agent contact data.
- Keep the credential in runtime environment configuration, never source, Git, logs, or browser state.
- Fail soft to clearly-labelled, wholly synthetic demo records and locally authored visual placeholders when no credential is configured or the upstream request fails. Do not reuse real listing copy or photos, and never send raw upstream error details to the browser.

## Interaction

- Listing grid with sale/lease and property-type filtering.
- Featured listing viewport with image, price, essential facts, and description.
- Source-comparison section: Shift8 plugin vs Northstar vs BrokerBase, with a single recommendation.
- Responsive and keyboard-accessible controls.

## Files Touched

- `prototype/**` — Sites starter plus the standalone prototype.
- `docs/agent-work/2026-08-22-proptx-site-prototype/handoff.md`
- `docs/agent-work/2026-08-22-proptx-site-prototype/plan.md`
- `docs/agent-work/2026-08-22-proptx-site-prototype/audit.md`
- `docs/agent-work/2026-08-22-proptx-site-prototype/review.md`

No existing plugin PHP, tests, styles, or configuration will be modified.

## Verification

- Successful production build.
- Route/API smoke checks with no credential and with the existing Northstar IDX credential inherited at process start, never copied into this repo.
- Fixture-based tests for inactive, unavailable, pending/closed/sold, false/missing/null/malformed display flags, address masking, response cap, `PublicRemarks`-only description, and a strict browser-response field allowlist.
- Secret checks proving the token is absent from source, built assets, browser responses, request URLs, client-visible errors, and captured application logs. Environment access is server-only.
- After deployment, verify the Codex Sites access policy is owner-only and an unauthenticated request cannot reach either the page or live-data route.
- Fresh-context Review Diff before checkpoint.
