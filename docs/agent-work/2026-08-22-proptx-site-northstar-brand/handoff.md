# PropTx Site — Northstar Brand + Listing Photos

Status: waiting

## Objective

Restyle the private PropTx Lab Site with Northstar's current identity and consumer-search patterns, and show the preferred PropTx listing image when the IDX feed supplies one.

## Guardrails

- Keep the Site private and clearly labelled as a prototype lab.
- Reuse the real Northstar logo and current design tokens; do not imply this lab is the production Northstar product.
- Preserve Northstar's required operating-brokerage name, address, and telephone attribution in the footer.
- Keep the PropTx credential server-side and maintain the exact upstream allowlist.
- Enforce whole-listing and address-display consent before returning public listing fields.
- Media failure must degrade to the synthetic architectural placeholder without breaking listings.

## Crew

| Phase | Model | Effort | Runner |
|---|---|---|---|
| Scout / Plan / Implement / Verify | GPT-5.5 | high | codex-desktop |
| Review Plan | fresh-context reviewer | high | codex subagent |
| Social Preview | image generation specialist | high | codex subagent |
| Review Diff | fresh-context reviewer | high | codex subagent |

Overrides: none.

## Current State

- Existing private Site: `appgprj_6a89fe785df08191ab53998f922bc1a9`
- Existing branch: `codex/proptx-site-prototype`
- Northstar source of truth: `/Users/michaeljacobson/Projects/northstar-portal`

## What Changed

- Rebuilt the Site shell with Northstar's real logo, exact font pairing and current green/warm token system.
- Added a Northstar-style search hero, featured-home treatment, soft listing cards, and required brokerage attribution.
- Added one batched, bounded PropTx Media query after listing-consent filtering, returning only a selected HTTPS `imageUrl`.
- Added direct, no-referrer image rendering with placeholder fallback and a new 1200 x 630 private-lab social card.

## Next Entrypoint

Diagnose the live PropTx Media response without exposing listing details or credentials. Version 3 is deployed and returns 9 live listings but 0 non-null `imageUrl` values; do not call the photo work complete until the hosted count is nonzero or the upstream limitation is proven.
