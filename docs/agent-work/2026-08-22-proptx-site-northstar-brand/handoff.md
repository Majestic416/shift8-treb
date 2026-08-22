# PropTx Site — Northstar Brand + Listing Photos

Status: completed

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
- Added a separately authenticated, nine-record VOW closed slice with sold-versus-leased classification, positive close-price validation, and consent enforcement.
- Added DLA-preferred Media authorization for up to six active and six closed listing keys, with credentials isolated by request class.
- Added a `Sold / leased (VOW)` interface filter and close price/date presentation.

## Next Entrypoint

Phase 5 completed on Site version 8. The route now uses one bounded Media batch, all 12 live photos select 960px variants, and the warm authenticated API median improved from 2.049s to 1.567s. The Site still returns 9 active plus 9 closed rows, and anonymous page/API access remains 401.
