# CLAUDE.md: StyleVersed

An interactive outfit colour-matching studio for Western menswear. Pick a garment and a colour; **Guided Mode** builds well-matched outfits from researched menswear conventions (not colour-wheel maths), explains *why* each one works in plain English, and lets you lock slots, re-roll the rest and share any outfit by URL. **Custom Mode** unlocks everything.

It is a flagship portfolio project. It must (1) make sense to a non-technical visitor within 15 seconds, and (2) show staff engineers serious frontend architecture, colour science, CSS craft, design systems and accessibility. The owner builds it with an AI coding agent (you) at about 2 hours a day over 3 weeks.

> **Ship first, perfect later.** v1 must *exist*, complete and usable, before any visual upgrade. If a task starts growing into a research or art problem, stop, write it down under *Stretch*, and move on.

---

## 1. Decisions already made (do not reopen)
- **Scope:** Western menswear, solid colours only. Patterns, womenswear, one-piece and non-Western garments are later, but the data model must not block them.
- **No garment artwork in v1.** Outfits render as a **colour-block figure** (§8.3): pure CSS, honest flat colour. Garment visuals were explored (SVG flats, procedural 3D, photo recolouring) and deliberately postponed; see §13. Everything renders through one `OutfitView` component, so a visual upgrade later is a single swap.
- **Styling rules come only from `docs/styling-rules.md`.** Never invent a rule. Thresholds are tunable, but only with golden tests.
- **The colour library and garment taxonomy are data:** `src/data/colors.ts`, `src/data/garments.ts`. The components never hard-code colours or garments.
- **The theme comes from the outfit**, not a palette picker: surface, text, borders and accents are generated from the current outfit's colours, and the outfit stays the hero.
- **Static app.** No backend, no login, no paid APIs. Persistence lives in LocalStorage.
- **Photo upload and eyedropper are stretch**, not v1.
- **UI is design-first.** No UI work (layout, components, tokens, typography, visual styling) starts until the owner has designed and approved it in Claude Design. The agent implements approved designs; it does not invent UI. Logic, data, tests and infrastructure need no design.
- **The owner writes and pushes every commit.** The agent leaves changes in the working tree and suggests a commit message.

## 2. v1 definition of done
1. Pick any slot → garment → colour (named swatches, grouped by family).
2. Guided Mode fills the other slots with a valid outfit and shows a **strategy name** plus a **one-sentence reason**.
3. Lock any slot's garment, colour or both; **Re-roll** changes only unlocked parts; no repeats among the last 20 outfits; say so clearly when the constrained space is exhausted.
4. **Custom Mode**: any garment, any colour; rule breaks show as informational notes, never blocks.
5. Every outfit is reproducible from its URL (§10).
6. **Lookbook**: save, name, reopen and delete outfits (LocalStorage).
7. The theme is generated from the outfit, in light and dark modes (following system preference, with an optional toggle), with zero layout shift and no lost state on switch.
8. WCAG 2.2 AA: everything in §9 passes, and axe reports no violations.
9. Full keyboard operation, with a shortcut sheet behind `?`.
10. Responsive: desktop-first, usable on a 360 px phone.
11. Deployed, with a README case study (architecture, colour maths, accessibility, how it was built with an agent).

## 3. Not in v1 (cut list)
Garment illustrations, 3D or photos · photo upload and colour extraction · patterns · accessories (belts, socks, watches) · accounts and sync · back views · animation beyond colour transitions · any AI or ML feature · i18n.

## 4. Stack
- **Vite + React 19 + TypeScript** (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).
- **Styling:** CSS Modules plus one global `tokens.css`. Native CSS only: `oklch()`, `color-mix()`, `@property`, container queries, `light-dark()`. No CSS-in-JS, no Tailwind.
- **State:** `useReducer` store with typed actions and context. Add a state library only if this demonstrably hurts.
- **Validation:** Zod (URL decode, LocalStorage decode).
- **Colour:** our own implementation (conversion, gamut mapping, contrast) is the product. `colorjs.io` is a **devDependency used only in tests** as the reference oracle.
- **Tests:** Vitest, fast-check (property tests), Playwright, @axe-core/playwright.
- **Lint:** ESLint 10 (typescript-eslint strict + stylistic type-checked, jsx-a11y strict, react-hooks) and Prettier. `no-restricted-imports` enforces the React-free cores (§5).
- **Toolchain:** Node 26 LTS (`.nvmrc`), pnpm 12. **TypeScript stays below 6.1** until typescript-eslint supports TS 7. jsx-a11y 6.10.2 declares ESLint ≤ 9 but was verified working on 10; its peer warning is allowed in `pnpm-workspace.yaml`.
- **Fonts: decided in the design phase.** The working idea is a heavy grotesk for headings, an italic serif for styling notes and a small monospace for colour names, values and tags, but the families come from the approved design. Self-host via `@fontsource/*` with `font-display: swap`.
- **Deploy:** GitHub Pages at `/styleversed/` (Vite `base`). `.github/workflows/ci.yml` runs typecheck, lint, format check, unit tests and e2e plus axe on every push and PR, and deploys `main` to Pages.
- **Ask before adding any dependency** not listed here.

## 5. Repo layout
```
src/
  data/          colors.ts, garments.ts (given), strategies.ts, rules.ts
  color/         convert.ts, gamut.ts, contrast.ts, mix.ts      ← pure, 100% unit + property tested
  engine/        rng.ts, sample.ts, score.ts, generate.ts, explain.ts, history.ts
  theme/         deriveTheme.ts, applyTheme.ts
  state/         store.ts, actions.ts, url.ts, persistence.ts
  ui/            components (one folder each, with Component.tsx + Component.module.css)
  styles/        tokens.css, base.css, fonts.css
docs/            styling-rules.md, decisions.md (both given; decisions.md is an append-only log)
tests/e2e/       Playwright specs + screenshot review script
```
`color/`, `engine/` and `theme/` must not import React.

## 6. Domain model
```ts
// colour — see src/data/colors.ts for FabricColor, ColorRole, Temperature
export type ColorRef =
  | { kind: 'library'; id: ColorId }
  | { kind: 'custom'; oklch: OklchTuple; label?: string };

// surfaces: solid in v1; patterns later without touching consumers
export type SurfaceSpec =
  | { kind: 'solid'; color: ColorRef }
  | { kind: 'pattern'; patternId: string; colors: ColorRef[] };   // stretch

export interface SlotSelection { garmentId: string | null; surface: SurfaceSpec | null } // layer may be null ("none")
export interface LockState { garment: boolean; color: boolean }

export interface OutfitState {
  schema: 1;
  catalog: string;                          // 'menswear-western'
  mode: 'guided' | 'custom';
  slots: Record<SlotId, SlotSelection>;
  locks: Record<SlotId, LockState>;
  seed: { base: number; roll: number };    // uint32 + counter
  strategyId?: string;
  styleOptions: { temperatureMatched: boolean };
}

export interface RuleResult { ruleId: string; pass: boolean; score: number; note?: string; tags?: string[] }
export interface Rule {
  id: string;                               // 'R8-darker-trousers-darker-shoes'
  school: 'consensus' | 'one-school' | 'heuristic';
  kind: 'veto' | 'score';
  weight: number;
  evaluate(o: ResolvedOutfit): RuleResult;
}
export interface Strategy {
  id: string; name: (o: ResolvedOutfit) => string;   // e.g. 'Tonal Earth'
  propose(ctx: GenContext, rng: Rng): Candidate[];
  explain(o: ResolvedOutfit, top: RuleResult[]): string;
}
export interface ScoredOutfit { outfit: ResolvedOutfit; score: number; strategyId: string; notes: string[]; tags: string[]; hash: string }
```
Extension points: `SlotDef.covers` (one-piece), `SurfaceSpec.pattern` (patterns), `catalog` (womenswear, South Asian). Each catalog brings its own rule pack, so additions never require rewrites.

## 7. Pairing engine
Pure functions, deterministic, no React.
1. **RNG:** sfc32 (or mulberry32). Seed the stream per roll as `hash(base, roll, lockMask, lockedSelections)`, so locking a slot never reshuffles unrelated history.
2. **Propose:** for each strategy, sample candidates for the unlocked slots only. Take garments whose formality fits the locked items (R7), and colours from `garment.colors` filtered by the strategy's conditions. The layer can be "none" (about 35%).
3. **Veto:** drop anything failing a `veto` rule or `VETOES`, unless it is whitelisted.
4. **Score:** sum the weighted rule scores. Initial weights (tune with golden tests): R1 3 · R2 2 · R3 1 · R5 1 · R6 −3 · R8 3 · R9 2 · R10 −3 · R11 1 · R12 2 · R13 1.
5. **Pick:** take the top-K (about 12), choose by **Efraimidis–Spirakis** weighted sampling (`key = u^(1/w)`), and skip hashes in a 20-item ring buffer. If nothing remains, return an `exhausted` state that the UI explains.
6. **Explain:** the strategy name plus a templated sentence from the top 1–2 contributing rules, using library colour names (examples in `styling-rules.md`).
7. **Custom Mode:** no proposing; evaluate the user's outfit and show failing rules as notes.

The golden fixtures in `styling-rules.md` are tests: good outfits must score above the threshold, bad ones must be vetoed or score below it.

## 8. Colour, theming and UI

### 8.1 Colour science (`src/color/`)
- OKLCH ↔ OKLab ↔ linear sRGB ↔ sRGB conversions, implemented by us.
- **Gamut mapping:** the CSS Color 4 algorithm. Binary-search chroma at constant L and h, accept once deltaEOK to the clipped colour is below a JND of 0.02 (ε 0.0001). Property-test against `colorjs.io` `toGamut({ method: 'css' })` over 10k random colours.
- **Contrast:** the WCAG 2.x formula on gamut-mapped sRGB (linearise, then `Y = 0.2126R + 0.7152G + 0.0722B`, ratio `(L1+0.05)/(L2+0.05)`). **Never** approximate contrast from OKLCH L.
- **Browser support:** `oklch()` is safe (Chrome/Edge 111+, Firefox 113+, Safari 15.4+). Relative colour syntax `oklch(from …)` has been Baseline *Newly* available since Sept 2024 and is not yet *Widely* available (expected March 2027). **JS computes every token**; use relative colour syntax only inside `@supports (color: oklch(from white l c h))` for hover and pressed tweaks.

### 8.2 Theme from the outfit (`src/theme/deriveTheme.ts`)
Goals: the outfit is the most chromatic thing on screen; text ≥ 4.5:1; outfit blocks and controls ≥ 3:1 (SC 1.4.11).
1. Outfit hue = circular mean of hues, weighted by `areaWeight × chroma` and ignoring C < 0.02.
2. **Surface:** light L 0.965 / dark L 0.19, `C = min(0.015, avgC × 0.15)`, outfit hue. If 2 or more blocks fall below 3:1, nudge L within its band (light 0.93–0.985, dark 0.15–0.24) by binary search.
3. **Block outline guard:** any block still below 3:1 gets a 1.5 px outline in its own hue, with L solved to reach ≥ 3:1 against the surface.
4. **Text:** same hue, C ≈ 0.02, L solved by binary search for ≥ 4.5:1 (aim for 7:1 on body copy); `textMuted` must also reach ≥ 4.5:1.
5. **Accent:** the most chromatic garment colour, gamut-mapped, with L solved for ≥ 3:1 (focus rings and controls). `accentText` is solved for ≥ 4.5:1.
6. Cache both modes per outfit hash.
7. **Apply:** write custom properties on `documentElement` in `useLayoutEffect`, outside React state, so nothing structural re-renders. Register tokens with `@property { syntax: '<color>' }` so they transition smoothly; disable transitions under `prefers-reduced-motion`.

**Invariant test:** for every library colour combination the engine can produce, in both modes, text is ≥ 4.5 and blocks are ≥ 3, measured with the exact maths.

### 8.3 The outfit figure (`OutfitView`)
A stylised dressed figure built from rounded CSS blocks in a fixed `aspect-ratio: 3 / 5` box (no layout shift):
- **Top:** a block across the upper body.
- **Layer:** when present, two side panels framing the top, like an open jacket. It is distinguished by shape (radius and gap), never by altering its colour from the swatch.
- **Bottom:** a taller block split into two legs with a small gap.
- **Footwear:** two small pills under the legs.

Block sizes follow `areaWeight`. Each block has a visible caption (garment name and colour name, monospace), so **colour is never the only cue**. Shape varies by slot only in v1. The whole component reads a `ResolvedOutfit` and nothing else, so it can later be swapped for photos (§13).

### 8.4 Layout and interaction
- **Desktop (≥ 1200 px):**
  - Left: a slot rail (about 300 px) with four slot cards, each with garment select, swatch picker and two lock toggles.
  - Centre: the stage, with the figure, strategy name (heavy grotesk), reason (italic serif), palette strip and rule tags (mono).
  - Right: the collapsible Lookbook drawer.
  - Top bar: Guided/Custom segmented control (`role="radiogroup"`), Re-roll, Share (copy link), Save, theme toggle.
- **First load:** a beautiful pre-seeded outfit is already on screen with one prominent **Re-roll**. That is the 15-second test.
- **Palette strip:** 4–6 stops ordered by L (garment colours plus `color-mix(in oklch, …)` midpoints), each with a mono name and value.
- **Swatch picker:** grouped by family, each swatch named, keyboard grid navigation (roving tabindex), selected state shown by more than colour.
- **Mobile (< 768 px):** the stage stays on top (fixed aspect ratio). Slots become a segmented tab bar plus a bottom sheet; Re-roll is a thumb-zone floating button; the Lookbook is a full-screen sheet; targets are ≥ 44 px.
- **Shortcuts** (single-key, so they can be turned off, per SC 2.1.4): `R` re-roll · `1–4` focus slot · `G`/`C` lock garment/colour on the focused slot · `L` lock both · `M` Guided/Custom · `S` save · `Shift+S` copy link · `B` Lookbook · `?` shortcut sheet.
- **Typography roles:** heavy grotesk for headings, italic serif for reasons and notes, monospace for colour names, OKLCH values and formality tags.
- **Aesthetic:** a quiet, matte workspace where colour comes from the outfit. Richness lives in detail states, the palette strip and the figure, not in decoration.

## 9. Accessibility (WCAG 2.2 AA, enforced)
1.4.1 colour never the only cue (every swatch and block is named) · 1.4.3 text ≥ 4.5:1 against generated surfaces · 1.4.11 blocks and controls ≥ 3:1 · 2.1.1 everything works by keyboard · 2.1.4 single-key shortcuts can be disabled · 2.4.7 and 2.4.11 visible focus, never obscured (two-tone focus ring) · 2.5.8 targets ≥ 24×24 (44 on touch) · 4.1.2 correct roles and names · new outfits announced via `aria-live="polite"` ("Tonal Earth: stone OCBD, camel chinos, tobacco loafers") · focus moves to the outfit heading after Re-roll only when it was triggered from a far control. Test with axe in CI, plus manual VoiceOver and NVDA passes in Week 3.

## 10. URL and persistence
- **Encode the resolved outfit, not just the seed**, so links survive rule changes:
  `?v=1&o=layer:chore-jacket.olive~top:ocbd.ecru~bottom:jeans.indigo-rinse~footwear:penny-loafer.espresso&s=3kf9a2.7&lk=40&m=g`
  - `s` is the base36 seed plus the roll counter.
  - `lk` is the lock bitmask in hex, 2 bits per slot (garment, colour) in `SLOTS` order.
  - `m` is the mode (`g`/`c`).
  - A custom colour is encoded as `c-0.66-0.09-70`, and `layer:none` is valid.
- Decode with Zod; on any failure, fall back to the default outfit and show a toast. Never crash.
- **LocalStorage:** `lookbook.v1` (array of `{id, name, url, savedAt}`) and `prefs.v1` (theme, shortcuts on/off, temperatureMatched). Wrap in try/catch and keep the schema-versioned.

## 11. Testing and the review loop
- **Unit and property tests:** `color/` (round-trips, gamut and contrast against colorjs.io), `engine/` (determinism: same input gives the same outfit; locks respected; no repeat within 20; vetoes never emitted in Guided), `theme/` (the contrast invariant), `state/url` (encode → decode identity, garbage rejected).
- **Data tests:** every library colour is in gamut; every garment colour id exists; every garment has ≥ 3 colours; slot ids are valid.
- **Golden fixtures** from `styling-rules.md`.
- **E2E:** core flows plus axe on each state.
- **Visual review loop (required for UI work):** a Playwright script screenshots the main screen at 1440, 1024, 768 and 390 px, in light and dark, with at least three outfits: one light, one dark and one saturated. Look at the screenshots before calling a UI task done. Problems hide in specific combinations; past exploration showed most visual defects appeared only in one theme, width or colour.

## 12. How to work in this repo
- Before each milestone, write a short plan. Keep changes small enough for the owner to review and commit in one sitting; tests first for `color/` and `engine/`.
- Before any UI task, check that an approved design for it exists. If it doesn't, write the Claude Design prompt the owner needs and work on non-UI tasks meanwhile.
- `pnpm check` runs everything CI runs.
- Record any decision that changes this file in `docs/decisions.md` (date, decision, why) and update this file.
- If a task balloons (more than one session over budget), stop, log it under Stretch, and ship the simpler version.
- Never weaken an accessibility requirement to make something look nicer.

## 13. Roadmap (about 2 h/day, roughly 15 sessions)
**Owner prep (outside the 15):** about 10% of the effort is design done outside Claude Code: this brief plus one main-screen reference mockup. Use the mockup for layout and tone; the tokens in code are the source of truth.

**Week 1: foundations and colour core**
1. Scaffold, strict TS, lint, CI, deploy pipeline. ✅ 2026-12-07 (`tokens.css` and fonts moved to after the design is approved).
2. `color/convert` + `contrast` with tests.
3. `color/gamut` with property tests against colorjs.io; data tests for the two given files.
4. App shell layout (desktop + mobile skeleton), slot rail with garment select and swatch picker (static state).
5. `OutfitView` colour-block figure + palette strip, fed by the store.

**Week 2: engine, URL, theming**
6. Rules as data + scoring + golden fixtures.
7. Strategies, proposing, vetoes, explanations.
8. RNG, weighted sampling, locks, re-roll, history ring, exhausted state.
9. URL encode/decode + Zod + default outfit.
10. `deriveTheme` + apply + `@property` transitions + the contrast invariant suite + dark mode.

**Week 3: product and polish**
11. Guided/Custom modes + Custom notes + temperature-matched option.
12. Lookbook + persistence + Share/Save.
13. Shortcuts + shortcut sheet + mobile bottom sheets.
14. Accessibility audit and fixes (axe clean, manual screen-reader pass).
15. First-load polish, README case study, final deploy.
If ahead: the Week-3 garments (`tier: 'week3'`).

**Stretch, in priority order**
1. **Garment visuals via photo recolouring** (the preferred approach from exploration). Photograph light-coloured real garments (owner shoots them) and ship per garment a cut-out photo, alpha mask, trim mask (buttons, labels) and precomputed shading. Recolour in a WebGL shader in **linear light**: `out = targetLinear × (Y_pixel / Y_median)`, which renders the garment's median-lit area exactly as the swatch (measured ΔEok < 0.001 in a prototype). Add an automated ΔE test for every garment × colour. Footwear is recoloured only within leather colours. Plugs into `OutfitView`.
2. Photo upload + accessible magnifier eyedropper (snap to library or keep the exact colour).
3. More garments: Chelsea boot, overcoat, shorts (activating the lounge veto), polo.
4. Patterns via `SurfaceSpec.pattern`.
5. Womenswear catalogue (new slots, `covers`).
6. Non-Western catalogues, with separately researched rule packs.
7. Side-by-side compare; export a lookbook card.

## 14. Interview talking points (keep notes as you build)
- **Gamut mapping:** naive clipping shifts hue; CSS Color 4 reduces chroma at constant L and h; property-tested against a reference implementation.
- **Contrast against generated surfaces:** solved, not designed: binary search plus an outline guard, with an invariant enforced across the whole combination space.
- **Deterministic weighted randomness:** per-roll stream hashing, Efraimidis–Spirakis sampling, the no-repeat ring buffer, and graceful exhaustion.
- **URL design:** encode results, not seeds, so links survive rule changes.
- **Rules as labelled data:** consensus vs one school vs heuristic, golden tests as the spec.
- **Theming without re-renders:** custom properties written in a layout effect, `@property` transitions, zero CLS.
- **Agentic workflow:** this file, the decision log, test-first cores and the screenshot review loop.

## 15. Open decisions for the owner
- **Design (Claude Design):** main screen (desktop and mobile), fonts, design tokens, component states. Implement only once approved.
- **Default outfit** for first load (part of the design brief).

Resolved: the name is **StyleVersed** and the deploy target is **GitHub Pages** (see `docs/decisions.md`).
