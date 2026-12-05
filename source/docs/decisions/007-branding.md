# 007 — Branding: 10Pearls Indigo V2

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

The app should follow 10Pearls branding. The available brand source is the installed `10pearls-branded-deck` skill, which defines the **Indigo V2** design system for PowerPoint decks: tokens, type, four visual signatures (violet mesh, corner wave-dots, violet keyword, two-tone line icons), logos and voice rules.
It cannot style a web app directly. Its design system has to be translated, and some slide-specific rules adapted.

## Decisions

1. **Translate the system into web tokens and a brand guide.** [`source/docs/brand.md`](../brand.md) holds the colour tokens, type scale, CSS for the mesh and wave-dots (values copied from the skill's `lib/indigo.js`), icon rules, component patterns, voice rules and a brand checklist. The build reads that file and does not depend on the skill being installed.
2. **Fonts: no Avenir files in the repo or on the public URL.** Avenir Next LT Pro is a commercial font, and redistributing it through a public repo or website is very likely outside its licence. The font stack is `"Avenir Next LT Pro", "Avenir Next", "Nunito Sans", system-ui, sans-serif`: devices that already have Avenir Next render it, and everyone else gets self-hosted Nunito Sans (open licence).
3. **Logo: used on the public URL**, as the participant decided.
   - Files from the skill, as specified there: `logo-black.svg` on light backgrounds (the default) and `logo-white.svg` on dark/mesh surfaces only.
   - Copied to `source/public/brand/` as `10pearls-logo-black.svg` and `10pearls-logo-white.svg`.
   - Top-right, as in the skill, and the only brand mark. The footer states "Built for the 10P App Challenge".
4. **Slide rules adapted for an app:**
   - Body text is 16 px (not ≥ 20 pt).
   - "No boxes around content" becomes hairlines, whitespace and tint, with white panels allowed a 1 px hairline and no shadows or edge stripes (following the skill's own image-panel pattern).
   - No page numbers.
5. **Status colours added.** The palette has no error or warning colours. Muted red (`#B42318`) and amber (`#B54708`) are added, for error and low-confidence states only. Success uses violet.
6. **The challenge's rules take precedence over the brand voice.** The voice applies to interface text. Level 2 answers must still label estimates, explain calculations and state when the bill lacks a value, even though the brand voice discourages hedging.

## Consequences

- Visual fidelity on non-Apple devices depends on Nunito Sans approximating Avenir: close, not identical.
- The brand check in `brand.md` §7 becomes a task in M7.
- The base theme (CSS variables, fonts) is set up in M1, so components are on-brand from the start rather than restyled at the end.
- The logo files' source (the 10Pearls skill) is noted in the README.
