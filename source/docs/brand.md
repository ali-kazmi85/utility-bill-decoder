# Brand guide (web) — 10Pearls Indigo V2

The web version of the 10Pearls **Indigo V2** design system. Source: the `10pearls-branded-deck` skill, which targets PowerPoint.
Tokens and signature values below are copied from the skill's `lib/indigo.js`. Slide-specific rules are adapted for an app, as recorded in [decision 007](decisions/007-branding.md).

> **Voice in one line:** confident and calm. The user is the hero. Short headlines, plain words, concrete outcomes, no buzzwords.

## 1. Colour tokens

A screen uses **base + ink + violet**. Violet is *the* accent: one highlight moment per view.

| Token | Hex | Use |
|---|---|---|
| `--violet` | `#6366F1` | The accent: keyword in a heading, primary button, focus ring, icon accent, chart bars |
| `--violet-350` | `#818CF8` | Hover, mesh glow, accent on dark |
| `--violet-300` | `#9193F4` | Secondary chart tint |
| `--violet-200` | `#B3B5F8` | Light chart tint, accent text on navy |
| `--violet-50` | `#EDEDFD` | Selected rows, chips, empty-state panels |
| `--highlight` | `#D8D9FB` | Highlight bar behind a key phrase (rare) |
| `--wavedot` | `#C9C6FF` | Wave-dot texture (light surfaces) |
| `--card-border` | `#C7C8E6` | Hairline around the bill image panel and inputs |
| `--divider` | `#D8D9E4` | Table rules and section dividers |
| `--navy` | `#070B1A` | Mesh base (dark surfaces) |
| `--midnight` | `#13163A` | Text on light violet; deep dark-surface panels |
| `--ink` | `#171616` | Primary text (warm near-black). Never pure `#000` |
| `--white` | `#FFFFFF` | Content surfaces; text on dark |
| `--canvas` | `#F3F5F7` | App background (`GLITE`) |
| `--g200` | `#E6E9ED` | Subtle fills, skeleton loaders |
| `--g400` | `#9AA0A8` | Captions, placeholders, disabled |
| `--g500` | `#6B7280` | Secondary text |
| `--g600` | `#3F4248` | Body text on canvas |

**Status colours (app-only addition, not in the skill).** Use them only for states, never decoration:

| Token | Hex | Use |
|---|---|---|
| `--danger` / `--danger-bg` | `#B42318` / `#FEF3F2` | Errors: unreadable image, missing API key, model failure |
| `--warning` / `--warning-bg` | `#B54708` / `#FFFAEB` | Low-confidence fields, values flagged by verification |

Success uses violet (for example a check icon), not green.

**Discipline**
- No multi-colour charts: violet tints only.
- The mesh and the keyword gradient are the only gradients. No gradients on buttons, cards or body.
- No stock photography. The bill image is the only picture.

## 2. Typography

**Font stack:** `"Avenir Next LT Pro", "Avenir Next", "Nunito Sans", system-ui, sans-serif`

- **Avenir Next LT Pro** is commercial. **Never commit or serve its font files.** Devices that already have Avenir Next (macOS, iOS) render it; everyone else gets Nunito Sans.
- **Nunito Sans** (open licence) is self-hosted via `next/font/google`.
- **Caveat** (handwritten) is not used in the app.

A compressed scale, with one step between neighbours:

| Role | Size / weight | Notes |
|---|---|---|
| Hero heading | 40 px / 700 (mobile 32) | Upload screen only; one violet keyword |
| Page / section heading | 28 px / 700 (mobile 24) | One violet keyword at most |
| Sub-heading | 20 px / 700 | Card and table titles |
| Stat number | 32 px / 700 | Payable amount, units; keep to one line |
| Lead | 18 px / 400, `--g600` | Intro lines |
| Body | 16 px / 400, `--g600` or `--ink` | Answers, explanations |
| Table / data | 15 px / 400; numbers tabular (`font-variant-numeric: tabular-nums`) | Right-align amounts |
| Eyebrow | 12 px / 700, uppercase, `letter-spacing: 0.18em`, `--violet` | Above every section heading |
| Caption | 13 px / 400, `--g400`/`--g500` | Sources, timestamps, footnotes |

Headings are **sentence case**. Flush left everywhere except the hero.

## 3. The four signatures

### 3.1 Violet mesh (dark surface)
For the hero/upload area or a dark statement band. Not behind data tables. Values from `meshBg()`:

```css
.mesh {
  background-color: #070B1A;
  background-image:
    radial-gradient(95% 95% at 82% 12%, rgba(129,140,248,.45) 0%, rgba(99,102,241,0) 52%),
    radial-gradient(90% 90% at 12% 92%, rgba(99,102,241,.42) 0%, rgba(99,102,241,0) 55%),
    radial-gradient(62% 62% at 55% 50%, rgba(99,102,241,.16) 0%, rgba(99,102,241,0) 60%);
  color: #FFFFFF;
}
```

On the mesh: white text, `--violet-200`/`--violet-350` for the keyword, **white logo**.

### 3.2 Corner wave-dots
The only texture. **One per view**, in a corner, behind content, never under text that needs contrast. Values from `wave()`: 27 px grid, 2.1 px dots, faded radially from the corner, 50% opacity.

```css
.wave-dots-tr::before {
  content: ""; position: absolute; top: 0; right: 0; width: 560px; height: 560px;
  pointer-events: none; z-index: 0; opacity: .5;
  background-image: radial-gradient(circle at 2.3px 2.3px, #C9C6FF 2.1px, transparent 2.2px);
  background-size: 27px 27px;
  -webkit-mask-image: radial-gradient(68% 68% at 100% 0%, #000 0%, transparent 100%);
          mask-image: radial-gradient(68% 68% at 100% 0%, #000 0%, transparent 100%);
}
/* on dark surfaces use dot colour #6f74d8 */
```

### 3.3 Violet keyword
One word per heading in `--violet`, for example "Your bill, **decoded**." This is plain text in violet. The gradient version (`#6366F1 → #9193F4 → #B3B5F8`, via `background-clip: text`) is only for the single hero heading, if used at all.

### 3.4 Two-tone line icons
- Stroke-only, `stroke-width: 2.2` on a 48 × 48 viewBox, round caps and joins, stroke `--ink`, with **one** accent element in `--violet`.
- Reuse the skill's glyph set (`ICONS` in the skill's `lib/indigo.js`): `doc`, `search`, `chat`, `growth`, `alert`, `check`, `clock`, `checklist`, `bolt`, `shield`, `eye` and others. Copy the ones needed into a React `<Icon name>` component during M7. The skill lives at `~/.claude/skills/synced/*/10pearls-branded-deck/`.
- For UI glyphs the set lacks (upload, close, chevrons, copy), use **Lucide** at stroke 2, in `--ink` or `--g500`.
- **One concept, one glyph**, used everywhere:

| Concept | Glyph |
|---|---|
| Bill / document | `doc` |
| Charges | `layers` |
| Taxes | `shield` |
| Consumption / history | `growth` |
| Due date / deadlines | `clock` |
| Ask a question | `chat` |
| Verified | `check` |
| Low confidence / warning | `alert` |
| Net metering / solar | `bolt` |
| Extracted details | `checklist` |
| Commands (CSV generation) | `code` |

## 4. Logo

| File | Use |
|---|---|
| `/brand/10pearls-logo-black.svg` | On light backgrounds (canvas, white). **Default.** |
| `/brand/10pearls-logo-white.svg` | On the navy/mesh surface only |

- **Top-right** of the header, about 120 px wide on desktop and 96 px on mobile. Keep clear space of at least the logo's height on all sides.
- Never recolour, stretch, add effects, or place the black logo on dark (or the white logo on light).
- The logo is the only brand mark: no other badges.
- The footer says "Built for the 10P App Challenge".

## 5. Layout and components

| Slide rule (skill) | App adaptation |
|---|---|
| Body ≥ 20 pt | Body 16 px; minimum 13 px for captions |
| No box, border or shadow around body content | Sections are separated by whitespace, hairlines (`--divider`) and tint (`--canvas` vs `--white`). Content panels may be white with a 1 px `--card-border` hairline and 12 px radius, as the skill's image panel is. **No drop shadows, no coloured edge stripes, no under-heading rules.** |
| A slide can be 80% empty | Generous whitespace: 24–32 px gaps between sections; maximum content width 1200 px |
| Logo top-right, page number bottom-right | Logo top-right; no page numbers |
| One highlight moment per slide | One violet keyword and one primary (violet) button per view |
| Diagrams as native shapes | Charts as SVG (Recharts or similar) in violet tints, with no gridline clutter |

**Components**
- **Primary button:** violet fill, white 15 px/600 text, 10 px radius, hover `--violet-350`. **Secondary button:** white with a `--card-border` hairline and `--ink` text.
- **Tables (charges, taxes, history):** no outer box; header row as an eyebrow-style label (12 px uppercase `--g500`); rows split by `--divider` hairlines; amounts right-aligned in tabular numbers; total row bold with a hairline above.
- **Stat row:** three to four stats (payable, due date, units, current bill). Number 32 px/700, label as an eyebrow; no boxes.
- **Chips:** `--violet-50` fill, `--midnight` text, 999 px radius. Use for provider, tariff and "Net metered".
- **Low-confidence marker:** `alert` icon plus `--warning` text on `--warning-bg`, with a tooltip explaining why the value was flagged.
- **Error panel:** `--danger-bg` with a `--danger` hairline, the `alert` icon, a plain-language message and the next step. No stack traces.
- **Focus:** 2 px `--violet` outline with a 2 px offset. Keep keyboard navigation and WCAG AA contrast (`--g400` is for captions on white only, never body text).

## 6. Voice (interface text)

- Lead with the user's world: "your bill", "you paid". Use "you" far more than "we".
- Headlines: sentence case, one idea, six to ten words.
- Numbers as numerals: `PKR 3,430`, `151 units`, `16.6%`.
- Active voice, concrete. "Upload your bill to see what you're paying for", not "Leverage AI-powered insights".
- **Avoid:** buzzwords ("solutions", "leverage", "seamless", "next-generation"), vague superlatives, emoji.
- Errors say what happened and what to do: "We couldn't read this image. Try a sharper photo, taken straight on."

**Exception:** the "no hedging" voice rule does **not** apply to Level 2 answers. The challenge rules come first: answers must label estimates, explain how they were calculated, and say when the bill doesn't show something.

## 7. Brand check (run in M7 on every view)

- [ ] One violet keyword and one primary button per view at most
- [ ] Logo top-right, with the correct variant for the background
- [ ] Eyebrow above each section heading
- [ ] No drop shadows, edge stripes or under-heading rules; panels use hairlines and tint only
- [ ] At most one wave-dot texture, in a corner, behind content
- [ ] Icons are two-tone line icons, one concept per glyph
- [ ] Charts in violet tints only; no stock photos; no emoji
- [ ] Status colours used only for errors and warnings
- [ ] Text follows the voice rules; answers follow the challenge rules
- [ ] Contrast meets WCAG AA; layout works at 375 px wide
