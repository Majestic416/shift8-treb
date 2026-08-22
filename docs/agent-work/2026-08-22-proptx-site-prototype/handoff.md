Status: done

# PropTx Site Prototype

## Goal

Fork `stardothosting/shift8-treb`, preserve the plugin as reference, and add a standalone private Codex Site that demonstrates the listing experience against the user's existing PropTx IDX credential.

## Current state

- Fork created: `Majestic416/shift8-treb`
- Working branch: `codex/proptx-site-prototype`
- No production Northstar or BrokerBase code will be changed.
- The prototype will live under `prototype/` and will not depend on WordPress.
- Fork branch published: `Majestic416/shift8-treb`, `codex/proptx-site-prototype`.
- Owner-only Site deployed: `https://proptx-lab.majestic416.chatgpt.site`.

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

Task complete. Review Diff round 2 SHIP; credential-free version proved the owner-only gate; live IDX environment revision deployed successfully. Anonymous `/` and `/api/listings` both return 401 after the live deployment.
