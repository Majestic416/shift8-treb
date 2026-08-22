Status: reviewing

# PropTx Site Prototype

## Goal

Fork `stardothosting/shift8-treb`, preserve the plugin as reference, and add a standalone private Codex Site that demonstrates the listing experience against the user's existing PropTx IDX credential.

## Current state

- Fork created: `Majestic416/shift8-treb`
- Working branch: `codex/proptx-site-prototype`
- No production Northstar or BrokerBase code will be changed.
- The prototype will live under `prototype/` and will not depend on WordPress.

## Crew

| Phase | Model | Effort | Runner |
| --- | --- | --- | --- |
| Scout | Codex | current | codex-desktop |
| Plan | Codex | current | codex-desktop |
| Review Plan | fresh-context reviewer | current | codex-subagent |
| Implement | Codex | current | codex-desktop |
| Verify | Codex | current | codex-desktop |
| Review Diff | fresh-context reviewer | current | codex-subagent |
| Checkpoint | Codex | current | codex-desktop |

## Overrides

- None.

## Next entrypoint

Review Diff round 2 SHIP. Publish a credential-free owner-only version, verify anonymous access is blocked for `/` and `/api/listings`, then attach the IDX secret and publish the live version.
