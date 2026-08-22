# Audit

## What changed

- Added a standalone Vinext/Codex Sites project under `prototype/`; the existing WordPress plugin remains untouched.
- Built an editorial listing explorer with sale/lease filters and an interactive featured-listing surface.
- Added a server-only PropTx IDX route with a strict upstream `$select` and strict browser-response projection.
- Added fail-closed whole-listing consent and address masking, active/available filtering, a twelve-record ceiling, synthetic fallback data, social metadata, and an original social card.
- Added deterministic unit and rendered-worker tests.

## Repository assessment

Useful reference material in Shift8: AMPRE base URL and Bearer flow, literal OData query construction, incremental sync concepts, separate Media endpoint, geographic/agent filters, and listing-key deduplication.

Do not transplant: WordPress cron/post/media/template machinery; the plugin's query includes Closed listings and its frontend path does not enforce the two internet-display consent flags. Northstar already has the stronger normalization, persistence, search, tiering, and enrichment layer. BrokerBase should consume selected Northstar records and workflows rather than create another feed store.

## Verification results

- Review Plan: FIX FIRST, then APPROVE after all five blockers were amended.
- Unit/security tests: 11/11 pass (status, availability, consent, masking, field allowlist, cap, origin allowlist, timeout, upstream failures, token disclosure).
- Production build: pass.
- Rendered-worker tests: 3/3 pass (site shell, demo API, starter cleanup).
- Direct server-route check using the existing Northstar environment without copying the credential: live mode, 9 PropTx records, strict 12-field projection.
- Source/build/public/test/worker-log exact-token scan: clean.
- `git diff --check`: clean.
- Production dependency audit: 0 vulnerabilities after React/RSC 19.2.8 update.
- Outer-fork dry-run confirms the complete prototype, lockfile, and safe environment template are trackable; unintended nested starter Git metadata removed from the prototype and retained in a recoverable sibling backup.
- Credential-free version deployed first; Sites policy verified `custom`, owner role, exactly one allowed account, zero external visitors, and zero workspace/tenant groups.
- Before credential attachment, anonymous `/` and `/api/listings` each returned 401.
- PropTx IDX credential copied directly from the existing Northstar process environment into the Sites secret store; it was never written to the fork or printed.
- Live environment revision 1 deployed successfully to `https://proptx-lab.majestic416.chatgpt.site`; post-deploy anonymous checks remain 401 for both page and API.
- Temporary deployment archive and starter-only nested Git backup were moved to Trash after successful publish.
