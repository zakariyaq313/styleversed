# CLAUDE.md: StyleVersed

An outfit colour-matching studio for Western menswear. **It suggests an outfit** (D45–D47): you say where you're going and, optionally, how you'd like it (jacket, weather, look, colour, colours to avoid), and it ranks every outfit that fits using researched menswear conventions (not colour-wheel maths): the best one, varied alternatives, and any piece changeable, each explained in plain English. Two tools sit beside it: **Complete my outfit** (some pieces you have; it fills in the rest) and **Check my outfit** (everything you have on; a verdict, the rule behind each point, and the smallest fix). Any outfit can be shared as a link or downloaded as a collectible **outfit card**. A later feature works out every outfit your own wardrobe makes.

> **Being redesigned (D44–D55).** Sections 2.1–2.5, 8.4 and 10 still describe the current build (three steps; find, whole outfit and check; See all; Style options in the editor). They are rewritten screen by screen as the owner approves the new designs. D48: the theme still comes from the outfit, the Style options move to "How outfits are judged", and See all is dropped. D52: "your own colour" is dropped; its chooser, pairing and link form (§6 `ColorRef` custom, §8.3, §8.4, §10) are removed at the cutover (D49). D53: the picker becomes one scrolling list of every colour (usual, less common, not usual), with no "N more" link. D55: visitors never read "he": the app speaks as "we" ("We’ll pick this", "Swap it for me"), and the photo figure is "the figure" in code and docs.

It is a flagship portfolio project. It must (1) make sense to a non-technical visitor within 15 seconds, and (2) show staff engineers serious frontend architecture, colour science, CSS craft, design systems and accessibility. The owner builds it with an AI coding agent (you) at about 2 hours a day.

> **v1 is a complete, usable product, not a beta.** A wider scope means a longer roadmap, not a thinner v1. If a task grows into a research or art problem, stop, write it down under *Stretch*, and ship the simpler version.

---

## 1. Decisions already made (do not reopen)
The full log, with reasons, is in `docs/decisions.md`.
- **Scope:** Western menswear, solid colours only. Patterns, womenswear and non-Western garments come later; the data model must not block them.
- **Deterministic ranking.** The same input always gives the same results. Variety comes from visible, ranked alternatives, never from randomness. Every valid outfit stays reachable.
- **No AI model in the product.** Research is done ahead of time and turned into data plus numeric rules that run in the browser.
- **Styling rules come only from `docs/styling-rules.md`.** Never invent a rule. Thresholds and weights are tunable, but only with the golden fixtures and ranking tests.
- **The catalogue is data:** `src/data/colors.ts` (50 colours) and `src/data/garments.ts` (29 garments). Components never hard-code colours or garments.
- **Pickable is a retail fact; suggested is an authority claim** (D17). The picker offers every colour mainstream shops sell for a garment; the engine never proposes a `pickOnlyColors` entry (a black suit, a navy formal shirt), and when the user enters one it is scored, not blocked. A piece the user owns may be any library colour (D31); one outside the garment's lists is scored like a pick-only colour. Garments show a plain name first and the precise term second (D28, D34).
- **The figure is recoloured garment photos** (2026-12-15, reversing "no garment artwork in v1"). Grey product photos, recoloured in linear light so a piece shows its exact colour (§8.3). Everything renders through one `OutfitView`, so the swap from colour blocks is a single change.
- **The theme comes from the outfit**, not a palette picker. Surface, text, borders and accents are generated from the current outfit's colours, and the outfit stays the hero.
- **The outfit card is in v1:** a designed, collectible image drawn on a canvas by our own code.
- **Static app.** No backend, no login, no paid APIs. Persistence lives in LocalStorage.
- **Photo upload and eyedropper are stretch**, not v1.
- **The design is approved** (2026-12-09; step 3 additions v2.1, 2026-12-10). Build from the v2 and v2.1 pages of the Claude Design project, exported to `design-reference/` (screenshots, a working offline prototype and the sources). That folder is **local only and git-ignored**: a build reference, not part of the repo. `design-reference/design-handoff.md` says which page specifies what. The repo's design documentation is Storybook (§8.6). No pins, no Guided/Custom switch, no palette strip, no OKLCH values in the app.
- **UI is design-first.** No UI work (layout, components, tokens, typography, visual styling) starts until the owner has approved its design. Since 2026-12-14 the agent creates the designs as Claude Design artifacts from Claude Code and the owner reviews them on the canvas. The agent implements approved designs; it doesn't invent UI. Logic, data, tests and infrastructure need no design.
- **The agent commits; the owner merges.** Each session gets a short-lived branch off `main` (e.g. `session-6-scoring`). The agent commits with the `Co-Authored-By: Claude` trailer, pushes, and opens a pull request whose description says what changed and why. Each session also updates `docs/how-it-works.md`: the guide to the app's structure, and a session log entry (what was built, the owner's calls, what is worth understanding). CI runs on the PR; the owner merges. If the previous PR isn't merged yet, the new branch stacks on it and the PR says so. The agent never merges or pushes to `main`. A GitHub ruleset enforces it on the public repo: pull requests only, CI must pass, no force-push.

## 2. v1 definition of done
1. **Guided start:** three full-screen steps (path, event, pieces) with Back, Continue and visible progress. Twelve everyday events plus "No particular event", each mapped to a formality level. Conflicting pieces are flagged on step 3 with the reason and a way out.
2. **Find and whole-outfit results:** the best match with strategy name, one-sentence reason, rank, rule tags and "The Classic Choice" where earned; six compact alternatives chosen for variety; **See all** pages through the full ranked list with a contrast filter. Nothing valid is ever unreachable.
3. **Editor:** everything changes in place, nothing returns to the steps (owner, 2026-12-14). Every piece is listed as Yours (Change opens step 3's garment list and colour picker under its row) or Suggested (Swap: a ranked list, best five then Show all); the event is the same kind of list as the garments; a suit is one row; Start over sits at the top, with Undo.
4. **Check results:** a verdict, one line per check naming its source and evidence tier, and computed fixes that re-check when applied, with a way back.
5. **Style options:** shoe school (Continental or English) and Temperature-matched (off by default, labelled weakly sourced), tucked under "Style options".
6. **Suit:** choosing a suit fills Bottom; "Wear separate trousers" releases it, with Undo.
7. **Share:** Copy link (reopens the exact answers and outfit, §10) and **Download card** (§8.5); on phones, one button through the native share sheet.
8. **Lookbook:** save, reopen and delete outfits (LocalStorage), with Undo on delete and an empty state.
9. **Theme:** generated from the outfit, in light and dark (following the system, with a toggle in the header, D56), with zero layout shift and no lost state on switch. Neutral until the first piece is chosen.
10. **Accessibility:** WCAG 2.2 AA; everything in §9 passes, and axe reports no violations.
11. **Keyboard:** full keyboard operation, with a shortcut sheet behind `?`.
12. **Responsive:** desktop-first, usable on a 360 px phone.
13. **Design system:** Storybook documents the foundations (token roles and how each is derived from the outfit, type scale, focus ring, colour library, accessibility guarantees) and every component in every state, with axe on each story. Published at `/styleversed/storybook/`.
14. **Shipped:** deployed, with a README case study (architecture, colour maths, ranking, accessibility, how it was built with an agent).

## 3. Not in v1 (cut list)
Garment illustrations or 3D · back views of the photo figure · photo upload and colour extraction · patterns · accessories (belts, socks, ties, watches) · an `outer` slot (overcoat over a suit) · accounts and sync · animation beyond colour transitions · any AI or ML feature · i18n · personalisation to skin tone or face.

## 4. Stack
- **Vite + React 19 + TypeScript** (strict, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).
- **Styling:** CSS Modules plus one global `tokens.css`. Native CSS only: `oklch()`, `color-mix()`, `@property`, container queries, `light-dark()`. No CSS-in-JS, no Tailwind.
- **State:** `useReducer` store with typed actions and context. Add a state library only if this demonstrably hurts.
- **Ranking runs in a Web Worker** (native; no library), so input never janks.
- **Card:** Canvas 2D plus the Web Share API (native). Screenshot libraries such as html2canvas can't parse `oklch()`.
- **Validation:** Zod (URL decode, LocalStorage decode).
- **Colour:** our own implementation (conversion, gamut mapping, contrast) is the product. `colorjs.io` is a **devDependency used only in tests** as the reference oracle; lint blocks it elsewhere.
- **Tests:** Vitest, fast-check (property tests), Playwright, @axe-core/playwright.
- **Lint:** ESLint 10 (typescript-eslint strict + stylistic type-checked, jsx-a11y strict, react-hooks) and Prettier. `no-restricted-imports` enforces the React-free cores (§5).
- **Toolchain:** Node 26 LTS (`.nvmrc`), pnpm 12. **TypeScript stays below 6.1** until typescript-eslint supports TS 7. jsx-a11y 6.10.2 declares ESLint ≤ 9 but was verified on 10; its peer warning is allowed in `pnpm-workspace.yaml`.
- **Fonts:** Fraunces (display, italic reasons), DM Sans (interface), IBM Plex Mono (ranks, tags, data). Self-hosted from Fontsource (`@fontsource-variable/fraunces` and `/dm-sans` with optical sizes, `@fontsource/ibm-plex-mono` at 400–600) with `font-display: swap`; see `src/styles/fonts.css`. The card renderer loads the same fonts through `FontFace` before drawing. The redesign adds Bricolage Grotesque (`@fontsource-variable/bricolage-grotesque`, opsz 12–96) for display (D49, D54), loaded beside the others until the cutover.
- **Deploy:** GitHub Pages at `/styleversed/` (Vite `base`). `.github/workflows/ci.yml` runs typecheck, lint, format check, unit tests, and e2e plus axe on every push to `main` and every PR. Every push to `main` deploys. The repo is public again (2026-12-14): a public showcase, as first planned.
- **Design system:** Storybook **11.0.3, pinned** (React + Vite builder, docs and accessibility add-ons; checked against Vite 8, React 19 and TypeScript 6). MDX pages for the foundations. Built into `dist/storybook`, so it deploys with the app. Axe on every story runs through Playwright (`tests/e2e/storybook.spec.ts`), not a separate runner.
- **CSS Module types:** `scripts/css-module-types.ts` writes an exact `.module.d.css.ts` per module; `pnpm typecheck` fails if one is stale; `pnpm css-types` refreshes them.
- **Ask before adding any dependency** not listed here.

## 5. Repo layout
```
src/
  data/          colors.ts, garments.ts (catalogue), occasions.ts, eventGuide.ts (what each event means, from the events report)
  color/         convert.ts, gamut.ts, contrast.ts, mix.ts            ← pure, unit + property tested
  engine/        resolve.ts, metrics.ts, rules.ts, gates.ts, score.ts (terms, canon, weights), enumerate.ts,
                 rank.ts, conflicts.ts, strategies.ts, explain.ts, diversify.ts, page.ts, swaps.ts, empty.ts,
                 check.ts, sources.ts, whole.ts, service.ts (the worker's engine), worker.ts, client.ts,
                 bench.cases.ts
  theme/         deriveTheme.ts, applyTheme.ts
  card/          layout.ts (pure: outfit → draw list), draw.ts (canvas), share.ts
  figure/        assets.ts (the baked photos' manifest and decoding), plan.ts (which photo each piece uses; tucking),
                 compose.ts (the compositor), blur.ts; golden/ (reference renders)              ← pure, golden-tested
                 service.ts (loads each garment once, composes), worker.ts (fetch and decode), client.ts (page side, LRU of 32)
  state/         answers.ts, results.ts (what the results screen says), flow.ts (the redesign's screens and answers, and their address), landing.ts (the landing's outfit, pinned to the
                 engine by its test), url.ts, store.ts, persistence.ts
  bench/         main.ts: the phone benchmark behind bench.html (built only with BENCH=1)
  next.tsx       the redesign's entry (next.html, NextApp.tsx), built screen by screen beside App until the cutover (D49).
                 `pnpm dev` serves it at /styleversed/next.html; NEXT=1 builds it (e2e); it never deploys
  ui/            components (one folder each: Component.tsx, Component.module.css, Component.stories.tsx)
  ui/parts/      the redesign's shared pieces (D54, canvas FD3–FD4), beside the old components until the cutover
  docs/          Storybook MDX: foundations (tokens, type, colour library, focus, accessibility)
  styles/        tokens.css (first-load theme, type scale), base.css, fonts.css, index.css
public/figure/   the baked garment photos: <id>.tone.png and <id>.mask.png (generated by the local bake script)
docs/            how-it-works.md (the owner's guide and session log), styling-rules.md, decisions.md (append-only), design-prompts.md (history),
                 reports/ and research_notes/ (the catalogue research)
tests/e2e/       Playwright specs: smoke, storybook (axe on every story), review (REVIEW=1 screenshots)
scripts/         css-module-types.ts
.storybook/      Storybook config
design-reference/  local only, git-ignored: the Claude Design export
```
`color/`, `engine/`, `theme/`, `figure/` and `card/layout.ts` must not import React.

## 6. Domain model
```ts
// colour: see src/data/colors.ts for FabricColor, ColorRole, Temperature, aliases
export type ColorRef =
  | { kind: 'library'; id: ColorId }
  | { kind: 'custom'; oklch: OklchTuple; pairedAs: ColorId };  // "Can't find your colour?" (D32): shown exactly as picked; the rules judge pairedAs

// garments (src/data/garments.ts): name is the plain name (≤ 21 characters, "Formal shirt"), term the precise one
// ("Dress shirt"), plural for sentences, tell? one line on telling it from look-alikes (D28, D34)

// surfaces: solid in v1; patterns later without touching consumers
export type SurfaceSpec =
  | { kind: 'solid'; color: ColorRef }
  | { kind: 'pattern'; patternId: string; colors: ColorRef[] };   // stretch

export interface SlotSelection { garmentId: string | null; surface: SurfaceSpec | null } // layer may be null ("none")
export interface Pin { garment: boolean; color: boolean }        // what the user fixed in a slot

export type Occasion = 'lounge' | 'casual' | 'smart-casual' | 'business-casual' | 'business-formal' | 'any';
export interface StyleOptions { shoeSchool: 'continental' | 'english'; temperatureMatched: boolean }

export interface OutfitInput {          // what the user asked for
  schema: 1;
  catalog: string;                      // 'menswear-western'
  path: 'find' | 'check' | 'whole';
  event: EventId;                       // 12 everyday events + 'none'; each maps to an Occasion (src/data/occasions.ts)
  slots: Record<SlotId, SlotSelection>; // what the user chose on step 3
  pins: Record<SlotId, Pin>;            // derived from slots: a chosen garment or colour is pinned; no UI toggle
  occasion: Occasion;                   // derived from event
  styleOptions: StyleOptions;
}

export interface RuleResult { ruleId: string; pass: boolean; score: number; note?: string; tags?: string[] }
export interface Prefs { jacket: 'either' | 'jacket' | 'none'; avoid: readonly ShopperFamily[] } // src/engine/prefs.ts (D51)
export interface EvalContext { occasion: Occasion; options?: StyleOptions; prefs?: Prefs }   // see src/engine/rules.ts
export interface Rule {
  id: string;                           // 'light-shoe-dark-tailoring', 'R8-lighter-shoe'
  school: 'consensus' | 'one-school' | 'heuristic';
  kind: 'gate' | 'score';
  ref: string;                          // the styling-rules.md entry
  reads: Read[];                        // slots and facts ('level', 'nudged') it depends on; tested
  perPiece?, perPair?, allOf?, counts?; // optional shapes the enumerator can tabulate (rules.ts)
  evaluate(o: ResolvedOutfit, ctx: EvalContext): RuleResult;
  scoreOf?(o, ctx): number;             // score terms: the number without building the note
}
export interface RankedOutfit {
  outfit: ResolvedOutfit; score: number; rank: number;
  strategyId: string; classic: boolean;  // holds a canon pair
  terms: RuleResult[];                   // for the explanation and the check verdict
  key: string;                           // canonical slot:garment.colour string (URLs, caching)
}
```
- A suit is one garment with `covers: ['layer','bottom']`. `ResolvedOutfit` gives both slots the suit's colour, and the bottom slot is then not free.
- Extension points:
  - `GarmentDef.covers` (one-piece garments)
  - `SurfaceSpec.pattern` (patterns)
  - `catalog` (womenswear, South Asian), where each catalogue brings its own rule pack

## 7. Pairing engine
Pure functions, deterministic, no React. The rules, weights, canon, occasions, ranking tests and golden fixtures are specified in `docs/styling-rules.md`.
1. **Candidates:** for each free slot, take every garment whose formality fits the occasion window and is within one step of every pinned piece (R7). Colours come from `suggestedColors(garment)` (the picker's colours minus `pickOnlyColors`); a pinned piece may be any colour the garment is sold in. The layer can also be "none". A suit fills Bottom too.
2. **Prune early** (`enumerate.ts`):
   - Per-piece rules are settled once per candidate (occasion window, rare and pick-only colours).
   - Pairwise gates (formality gap, two accents, too few neutrals, double denim) and the two-garment vetoes become pair tables. The longer vetoes and the high-low canon become bitmasks, and the business-formal canon a bit per slot (`EveryPiece`).
   - The three-slot clothing rules (restraint, N10, R3, R6a, R12, R13, three accents, tonal, the white-shirt canon) are folds of their pairs (`Rule.pairFold`). Each is evaluated once per distinct combination of the three pair words; `pairFold.test.ts` checks every fold against the rule's direct definition.
   - Every other rule declares what it `reads`. Rules with the same reads are grouped, evaluated once per distinct combination by the rule's own code, and reused from a table. Groups that read at most two clothing slots are summed into the pair tables up front. Groups that read the shoes or a level run per outfit, merged while their tables stay small.
   - The sort is lazy: classes of equal score by a counting sort, each tie-broken when first read.
   - A differential test checks the result equals the one-by-one evaluation exactly, and a fuzz test checks every `reads` declaration.
3. **Score:** add the weighted score terms (canon bonus first). Every term records its rule id so the explanation can cite it. **Events lean the score** (`eventLeans.ts`, `events.ts`; D41, D58): each garment leads, leans in, is neutral, leans out or is never right at the chosen event. Never-right garments aren't suggested. A canon pair, and N4 and N5, count only where the event leans towards their garments. A mild lean only ranks: it is never evidence and never a Check issue. **Colours lean too** (`eventColours.ts`, D59), by kind of piece, with how welcome an accent is; a wedding's `time` (day or evening) picks its palette, and its window is 3–5 (`windowAt`). A white, cream or ecru jacket is never suggested at a wedding, and Check says so. Without an event none of this applies. **The look and the colour approach lean it too** (`data/looks.ts`, `engine/looks.ts`, D60): a look by its garments and palette, Neutrals, Earthy and Pop by colour. They only rank, and the event wins: where it expects a tailored jacket, it settles the jacket and trousers. **So does the weather** (`data/weather.ts`, `engine/weather.ts`, D61): by garment, and by season for colours (hot is summer, cold is winter). What it leans away from carries a one-line reason.
4. **Rank:** sort by score, then the fixed tie-break (non-tonal first, darker shoe, common before rare, library order). Never a hash.
5. **Diversify the first screen** (`diversify.ts`): the top pick, then up to 5 alternatives (shown as six cards with the top pick on stage) taken in rank order. Each must differ from every outfit already shown in what you see (D40): the jacket's colour, else the trousers' colour; without a jacket, the top's or the trousers' colour; a jacket against none always differs. A change of cut doesn't count (D38). No jacket colour more than twice, nor a trouser colour without a jacket. The mix follows the event (D41, D58): its own share of tailored jackets among the six (none needed for a look that wears none, where the event only welcomes them, D60, nor on a hot day, D61), and, where it welcomes both, at least two outfits with a jacket and two without. The kind the scan has too few of is searched for up to 10,000 ranks deep (skipped when the user's jacket is fixed). A list that can't give that much relaxes the mix, then the repeats, then falls back to two slots' colour or another strategy (D38) within the first 2,000 ranks, then fills by rank.
6. **See all** (`page.ts`): pages of 20 through the full ranked list in pure rank order, marking the outfit on stage; filterable by contrast band through the list's `band(rank)` table, with a cursor to the next match.
7. **Swaps** (`swaps.ts`): for the outfit on stage, each suggested slot's options with the other slots held, re-ranked. The swapped slot keeps the user's own choice (a chosen garment, colours free). A suit is one row whose options are the other suits. The list leads with the best option in each colour, in rank order, then the rest (D38); it shows five, then all.
8. **Explain** (`strategies.ts`, `explain.ts`): the strategy (specific names first, then the contrast band; soft tonal outfits named by family), a one-sentence reason in two parts, the effect and the detail, naming pieces by library colour and plain garment name and the jacket when there is one (the screen puts the event's phrase between the parts: "Easy contrast for dinner out: …"; D39), the best positive term's note as evidence, and the tags (contrast band, formality level, classic).
9. **Conflicts before results:** `conflicts(input)` returns the pieces two or more levels apart from each other, or whose range doesn't reach the event's window (target ± 1), one sentence each, for step 3. One level of give is allowed (decision 2026-12-09). **Empty result** (`empty.ts`, gates beyond formality): report which gate removed the most candidates (sampled evenly past 100,000 combinations), the choice whose release would restore the most outfits (per slot its colour if that is enough, else the piece), and the one preference whose release would (`pref`, D51). Whole outfits have only the preference (`whyEmptyWhole`).
10. **Check** (`check.ts`): no enumeration. Evaluate the user's outfit; the verdict lists failing gates, then penalties of 1 or more (`LARGE_PENALTY`), with their school and sources (`sources.ts`, checked against this file's sections). **Fixes:** for each piece outside the event's window or never right there (D58), the nearest garment in that slot that fits the event (same colour if it allows it, else its first usual colour, then closest formality midpoint); brown (tobacco, chocolate, espresso, saddle, first available) for black shoes whenever R10 fires; a white jacket at a wedding in its first usual colour that works; plus "both changes" when there are two or more. A suit gets no fix. Each fix is re-checked before it is offered: it must clear what it fixes and add nothing new.
11. **One main path and two tools (D45–D47):** Suggest an outfit is today's whole outfit, Complete my outfit is today's find, and Check my outfit is today's check. **Find needs at least one chosen piece.** With nothing chosen the space is tens of millions of outfits. **Whole outfit** (`whole.ts`): one seed per canon pair that can hold at the event, as two pins: its most usual pieces for the event (formality fit and lean, then the most common colour, then catalogue order). An event adds one seed per top that leads there, with the garments that lead the other slots, in any colour (D58); a look seeds the tops it wears instead, and two kinds of trousers where no classic pair counts (D60). Rank each seed, merge lazily by score and tie-break (each outfit once; size by inclusion–exclusion), then diversify. Anything else is reachable by swaps. If the preferences rule out every canon pair, the most usual top that leaves any outfit seeds the list alone, so it is empty only when nothing fits (D51).
12. **Budget:** with one chosen piece (the worst case: 400–630k *valid* outfits at casual, smart casual or Any), ranking takes under 300 ms on a mid-range phone, in the worker.
   - **Desktop (session 7b):** 60–90 ms in Chrome and 70–110 ms in Node, about 4× faster than session 7 with a top, bottom or jacket chosen and about 13× faster with shoes chosen.
   - **Phone proxy** (Chromium at 4× CPU throttling, on the main thread, since throttling doesn't reach workers): 250–290 ms with a top, bottom or jacket chosen; about 350 ms with shoes chosen, where every clothing combination is distinct.
   - **Through the worker (session 9),** desktop Chrome: 65–85 ms for the first screen with explanations; whole outfits 53–75 ms the first time per event, then 2–3 ms. On the owner's phone (a flagship), through the worker: 31–87 ms typical with one chosen piece (shoes included), 51–182 ms on a case's first run, the slowest being the very first request; whole outfits 63–68 ms the first time per event, then 2–5 ms. Each event now has seeds of its own (session 17): in Node on the desktop, the first answer for an event takes up to 145 ms (up to 135 ms before), and it is not yet measured on a phone. A mid-range phone, perhaps up to twice as slow, keeps typical runs under budget, but the very first request could pass 300 ms. So the results screen starts the worker early and warms it with one small ranking (session 13).
   - `enumerate.perf.test.ts` guards against regressions (bounds about 10× desktop); `BENCH=1 pnpm exec vitest run enumerate.bench` prints eight cases.
13. **Preferences** (`prefs.ts`, D45–D46, D51): jacket (Either, Jacket, No jacket) and colours to avoid (any shopper family; the screen offers D46's five, `AVOIDABLE`) filter the candidates in `rankAll` and the whole-outfit seeds; swap lists follow. These two never change a score, so what is left keeps its order, and the default preferences give exactly the old ranking (`prefs.test.ts`). A colour the visitor chose is never removed, and a worn jacket (or none) wins over the jacket preference. The weather removes three garments (shorts and linen trousers when cold, an overcoat when hot, D42) and leans the rest (D61; `weather.test.ts`). The look and the colour approach remove nothing: they only lean the ranking (item 3, D60; weights in `styling-rules.md`, ranking tests in `looks.test.ts`).

## 8. Colour, theming and UI

### 8.1 Colour science (`src/color/`): built and tested
- OKLCH ↔ OKLab ↔ linear sRGB ↔ sRGB conversions, with the same matrices as CSS Color 4 and colorjs.io.
- **Gamut mapping:** the CSS Color 4 algorithm. Binary-search chroma at constant L and h; accept once deltaEOK to the clipped colour is below a JND of 0.02 (ε 0.0001). Property-tested against `colorjs.io` `toGamut({ method: 'css' })` over 10k random colours.
- **Contrast:** the WCAG 2.x formula on gamut-mapped sRGB. **Never** approximate contrast from OKLCH L.
- **Browser support:** `oklch()` is safe (Chrome/Edge 111+, Firefox 113+, Safari 15.4+). Relative colour syntax has been Baseline *Newly* available since Sept 2024, not yet *Widely* (expected March 2027). **JS computes every token**; relative colour syntax is used only inside `@supports (color: oklch(from white l c h))` for hover and pressed tweaks.

### 8.2 Theme from the outfit (`src/theme/deriveTheme.ts`)
Goals: the outfit is the most chromatic thing on screen; text ≥ 4.5:1; outfit blocks and controls ≥ 3:1 (SC 1.4.11).
1. **Outfit hue:** the circular mean of the hues, weighted by `areaWeight × chroma`, ignoring C < 0.02.
2. **Surface:**
   - Light mode L 0.95, dark mode L 0.20; `C = min(0.015, avgC × 0.15)`, at the outfit hue.
   - If two or more blocks fall below 3:1, nudge L within its band (light 0.92–0.97, dark 0.17–0.24): scan the band in 40 steps for the fewest blocks under 3:1, nearest the usual L on a tie (the count isn't monotonic, so a binary search could miss).
   - **Raised surface:** L + 0.035 (light) or + 0.05 (dark). **Figure panel:** inverted against the page (L 0.915 on dark, 0.255 on light; C = min(0.012, 1.2 × surface C + 0.004)).
   - Every token is gamut-mapped and rounded as written (L and C to 3 places, H to 1) before anything is measured against it.
   - **Before any piece is chosen:** derive from a neutral grey, `[0.62, 0, 0]`.
3. **Block outline guard:** any block still below 3:1 gets a 1.5 px outline in its own hue (C 0.02–0.06), with L solved to reach 3.1:1. Solved separately for the figure panel and for the page (the harder of surface and raised).
4. **Text:** same hue, C ≈ 0.02, L solved by binary search for ≥ 4.5:1 (aim for 7:1 on body copy). `textMuted` must also reach ≥ 4.5:1.
5. **Accent:** the most chromatic garment colour, gamut-mapped, with L solved for ≥ 3:1 (controls). `accentText` is solved for ≥ 4.5:1. `onAccent` is whichever of surface, text, near-white and near-black contrasts most with the accent; if none reaches 4.5:1 (a mid-grey accent), pure white or black, one of which always does.
   **Focus ring:** two 2 px rings, near-white `[0.99, 0.005, hue]` and near-black `[0.16, 0.01, hue]`, the tone nearer the surface inside.
   The prototype's implementation is `design-reference/source/theme.js`; rebuild it test-first here.
6. **Cache:** both modes, per outfit key.
7. **Apply:**
   - Write custom properties on `documentElement` in `useLayoutEffect`, outside React state, so nothing structural re-renders.
   - Register tokens with `@property { syntax: '<color>' }` so they transition smoothly.
   - Disable transitions under `prefers-reduced-motion`.

The token *roles* are fixed by the approved design; the derivation above produces their values.

**The redesign's roles (D54),** beside the ones above until the cutover (D49), and covered by the same invariant (`roles.ts`):
- `stage`: L 0.905 light (the outfit card's tint, D50), 0.255 dark (a step above the page); C = min(0.012, 4 × surface C) at the outfit hue. The figure is composed on it in each mode. It replaces the inverted `panel` at the cutover.
- `ink` and `ink-muted`: fixed, #17181A and #55574F light, #F7F6F1 and #A3A49C dark. Not solved: they clear 4.5:1 on every surface, raised surface and stage.
- `stage-accent` and `on-stage-accent`: the outfit's most chromatic colour, moved in L to 3.1:1 against the stage (the accent sits only on the stage: the next-outfit arrow and the current dot), and the icon on it.
- `tokens.css` also holds the redesign's fixed colours (line, chip, note, stamp, veil), its type scale (`--type-d1` … `--type-fine`, Bricolage at 800 for display), corners, lifts and space. Storybook: Foundations/Redesign (D54).

**Invariant test** (`deriveTheme.invariant.test.ts`): in both modes, every role meets its floor on its grounds, every block reaches 3:1 on the panel and the page or has an outline that does, and the focus ring shows on the page and on every block. Exhaustive over single library colours and every top-and-bottom pair; property-tested over whole library outfits (suits included) and over colours of the visitor's own.

### 8.3 The outfit figure (`OutfitView`)
Every outfit on screen is the **photo figure** (session 13b's engine, decisions 2026-12-15, D35–D37; on screen since 13c). It is composed in its own Web Worker (`figure/worker.ts`; the engine's worker stays free for ranking) and painted on a canvas in `OutfitView`, at the photos' 332:880 shape. The panel stays empty at its final size until the picture arrives; if the photos can't load, the first design's colour-block figure stands in (flat shapes, the layer told apart by shape, an outline in its own hue on a block below 3:1).
- **Photos:** 33 grey invisible-mannequin photos in one frame (the 29 garments, the suit as jacket and trousers, a shorter T-shirt and polo, an untucked casual shirt), with magenta-painted masks for regions brightness can't separate. Local only, in the git-excluded `Outfit Creators/`; the repo holds the baked result.
- **Baked** (`public/figure/`, 332 × 880): per garment a tone PNG (brightness ÷ median, gamma-coded with a per-garment, per-channel scale) and a mask PNG (main, second region, outline or floor shadow). `src/figure/assets.json` is the manifest.
- **Recolour:** `colour × tone` in linear light, so tone 1 is the exact colour. Paint order: panel, shoe shadow, shoes and sole, jacket lining, then tucked (waistband back, top, trousers) or untucked (trousers, the top's soft hem shadow, top), then the jacket.
- **Rules** (`plan.ts`): tucking (D35), shorter tops under hip-length jackets (D36), the top below a short jacket (D37).
- **Tests:** the app's compositor against reference renders of eight outfits (`golden.test.ts`); exact colour where the tone is 1, over library colours; the rules; every garment has its assets.
- **No outline on dark pieces** in the photo figure (a named exception to 1.4.11; 2026-12-15): pieces are named in text, so the figure isn't needed to tell them apart.
- A suit draws its jacket and trousers in the same colour. The figure carries no captions; every piece is named in the editor beside its chip, and the figure has an accessible name listing the pieces, so **colour is never the only cue**. The component reads a `ResolvedOutfit`, plus the visitor's own colours by slot, shown exactly (D32; decision 2026-12-13).

### 8.4 Screens and interactions (the approved design is the layout spec; see `design-reference/design-handoff.md`)
- **Steps:** full-screen, one question each: path (three radio cards), event (grouped radio cards, each showing its level), pieces (rows of garment `<select>` + colour button; jacket optional via "+ Add"). Back and Continue; Continue is `aria-disabled` until the step is answered, and its label says what happens next ("Show outfits", "Check my outfit").
- **Garment list** (D34): a select-only combobox (APG pattern), not a native `<select>`, because each option shows the plain name, then the term in smaller, quieter type. On desktop the highlighted option's tell sits in a footer under the list (so the list never jumps under the pointer); each option also carries it for screen readers. On phones it's a bottom sheet: a tap selects and keeps the sheet open with the tell under that option; Done closes. The same component (`Combobox`) is the results' event list: step 2's events in their groups, each with its level, and what it's for in the footer.
- **Swatch picker:** a popover (desktop) or bottom sheet (phone) for one garment: a search field, "Any colour" (find path only), then *Usual for a …* and *Less common*, each light to dark, then a quiet "Can't find your colour?" link. Selected shown by a ring and a check badge, not colour alone; roving-tabindex grid.
- **Colours for a piece you own** (D31): after the two groups, "Show N more colours" lists the rest of the library (`otherColors`), under "Not usual for formal shirts" with the sub line "but yours might be". (D53: at the cutover these follow in the same scrolling list, with no link.)
- **Colour search** (D33, `searchFor`): a colour's own name, a shop name or an alias selects exactly that colour ("“maroon” is called Burgundy here."), under "Not usual for …" when the garment isn't usually made in it. Thirteen family words ("green", "greys") filter the garment's colours, or show the whole family as not usual. Part of a name filters. Search never jumps to a different colour.
- **Your own colour** (D32; dropped by D52, removed at the cutover): "Can't find your colour?" opens an in-page chooser: hue, lightness and strength sliders (plain range inputs) plus a colour code field. "Choose this colour" accepts it at once. The row reads "Your colour · deep red" (`describeColor`), and the figure, chips and theme show the exact colour. The engine pairs it silently with the nearest of all library colours (`pairColor`), stored as `pairedAs`. Beyond ΔE 0.10 (`ROUGH_PAIRING`) the chooser says suggestions will be rough ("Use it anyway", "Adjust the colour", "Back to the list"), and the results carry one muted line that the pairings are approximate. Never say the app sells anything.
- **Result:** stage on the left (figure panel, rank line, name, italic reason, seal, rule tags, Save, Share), six alternative cards under it, the editor on the right (Start over at the top, the event list, piece rows, Style options). The seal and tags are text, not pills; each alternative card shows its figure at 64 × 170 px; the piece rows run outside in (Jacket, Top, Bottom, Shoes); on phones the alternatives rail starts at the first alternative (D39). Each card is named by what it changes from the outfit on stage, with a "Same …" line for what it keeps; the card on stage is filled and badged. On tablets (768–1279) the cards are two columns and the editor spans the width in two columns. After a swap the rank line reads "YOUR SWAP · FROM NO. 01", with "Back to No. 01"; a re-rank slower than 150 ms dims the photo and says "Ranking for …"; a swap list or See all page that fails to load says so, with Try again. Save and Share wait for sessions 17–18. Change and Add open step 3's own fields under their row, the colour picker open; each change re-ranks or re-checks in place. On phones the stage comes first, alternatives become a sideways rail, the editor follows, and Swap and the colour picker open bottom sheets.
- **Check result:** verdict heading, the checks list (pass ring or issue mark, text, italic source), and fix cards in place of alternatives.
- **Overlays:** See all, Lookbook (grid on desktop, list on phones, empty state), shortcut sheet; toasts bottom-left with at most one action besides Undo.
- **Theme:** neutral grey before any piece is chosen, then from the chosen pieces, then from the outfit on stage.
- **Mobile (< 768 px):** sticky Back/Continue on the steps; sheets for the picker and swaps; targets ≥ 44 px.
- **Shortcuts** (single-key, can be turned off, per SC 2.1.4): `←`/`→` previous/next outfit · `1–4` a piece's options · `A` see all · `S` save · `Shift+S` copy link · `D` download card · `B` Lookbook · `T` theme · `Enter` continue · `Alt+←` back · `?` this sheet · `Esc` close.

### 8.5 The outfit card (`src/card/`)
A designed, collectible image of one outfit, the kind people keep. It is not a screenshot.
- `layout.ts` turns a `RankedOutfit` plus theme into a **draw list** (rects, text runs, positions) at a fixed card size. This is pure and unit-tested: text fits, contrast passes, and nothing overflows with the longest names.
- `draw.ts` paints the list on a canvas. It gamut-maps every colour with `src/color/`, converts to sRGB for the canvas (and Display P3 where supported), and waits for fonts through `FontFace.load()`.
- **The face (D50, canvas OC11; built in `layout.ts`):** 1080 × 1512 on a tint `oklch(0.905 C hue)` of the outfit's hue, C = min(0.012, 4 × the light theme's surface C). Left: "StyleVersed" and the link above the name (Bricolage, 108 px on two lines, smaller if it doesn't fit), then the event's phrase and "{effect} · {level name}". The figure stands centred in the 760 px column, 1070 px tall, 44 px off the bottom; "Classic." is stamped by the figure's shoulder when the outfit holds a canon pair. Right: a 320 px column of one colour block per piece by area weight (a suit is one block), each named with its colour and garment (shoes in the plural), in ink or paper by contrast (black or white if neither reaches 4.5:1). No raw numbers on the face: the level is named, and the card number (FNV-1a of the outfit key, mod 10000) is only in the link, `[your domain]/c/NNNN` until the domain is set.
- `share.ts`: `canvas.toBlob` → Web Share API with files on phones (`navigator.canShare`), a download link elsewhere. The file name carries the outfit's strategy and colours.
- Text is measured by a function the caller passes (the canvas's `measureText` in the app), so the layout is tested without a canvas: fit with every strategy name, event and the longest names, and contrast for every library colour and tint hue (`layout.test.ts`).

### 8.6 Design system documentation (Storybook)
The repo's design documentation is Storybook, not the design export.
- **Foundations (MDX):** each token role and how `deriveTheme` solves it, with a live outfit control that shows the theme and contrast ratios updating; the type scale (Fraunces, DM Sans, IBM Plex Mono); the focus ring; the colour library with roles, shopper families and aliases; the accessibility guarantees.
- **Components:** a story per state from the approved component sheet (default, hover, selected, pressed, disabled, keyboard focus), under at least a light, a dark and a saturated outfit theme.
- **Quality:** the a11y add-on runs axe on every story in CI; stories feed the screenshot review loop.
- Published from CI next to the app, at `/styleversed/storybook/`.

## 9. Accessibility (WCAG 2.2 AA, enforced)
- **1.4.1:** colour is never the only cue; every swatch and block is named.
- **1.4.3:** text ≥ 4.5:1 against generated surfaces.
- **1.4.11:** blocks and controls ≥ 3:1.
- **2.1.1:** everything works by keyboard.
- **2.1.4:** single-key shortcuts can be turned off.
- **2.4.7 and 2.4.11:** focus is always visible and never obscured (a two-tone focus ring).
- **2.5.8:** targets ≥ 24×24 (44 on touch).
- **4.1.2:** correct roles and names. The results list is a list; the alternatives are buttons or links with full outfit names.
- **Announcements:** each step's question, and each new result, via `aria-live="polite"`, for example "Colour Pop: coral dress shirt, sand wool trousers, chocolate Derbies. 5 alternatives." or "Two things to look at." Step-3 conflicts use `role="alert"`.
- **Card:** the downloaded image comes with an accessible text equivalent on screen (the outfit's pieces and reason).
- **Testing:** axe in CI, plus manual VoiceOver and NVDA passes before release.

## 10. URL and persistence
- **Encode the resolved outfit and the inputs, not a seed**, so links survive rule changes:
  `?v=1&pa=f&ev=office&o=layer:none~top:dress-shirt.coral~bottom:wool-trousers.sand~footwear:derby.chocolate&p=0c&sh=c`
  - `pa`: the path (`f` find, `c` check, `w` whole outfit). Kept by D47 for the three features (suggest, complete, check); old links still decode.
  - `ev`: the event id (`none` for Any); the occasion is derived from it.
  - `o`: the outfit on stage (on the check path, the user's outfit). An own colour is written after its paired-as id: `top:ocbd.burgundy.6b2337` (the design wrote `~72303f`, but `~` separates slots).
  - `p`: the pin bitmask in hex, i.e. what the user chose. Slot *i* in `SLOTS` order uses bit 2*i* for its garment and bit 2*i*+1 for its colour; `0c` means the top's garment and colour were chosen.
  - A link with no `o` reopens on the step it describes. On step 3 it carries the pieces chosen so far in `c`, a colour only where one was chosen: `c=top:ocbd.optic-white~footwear:derby`.
  - A query with none of these keys (a tracking tag on a visit) is a fresh start, not a broken link.
  - `sh`: the shoe school (`c`/`e`), read from and decoded into `Answers.style`.
  - `tm=1`: Temperature-matched is on.
  - A suit is written once, on the layer: `layer:suit.navy`.
  - `layer:none` is valid.
- The redesign's questions (`next.html`, until the cutover joins them to the links above): `s=where` or `s=how`, `ev` and, for a wedding, `t=day` or `t=evening` (`state/flow.ts`). How's answers follow under their own names when they aren't the default: `jacket`, `weather`, `look`, `colour`, and `avoid` as families joined by dots (`state/how.ts`). A new screen adds a history entry, so the browser's Back works; an answer updates the entry. Going back or forward between the questions changes the screen and keeps the latest answers (each entry's `history.state` says when its answers were given).
- Decode with Zod. Colour ids go through `resolveColorName`, so retired ids still open. On any failure, fall back to the default input and show a toast. Never crash.
- **LocalStorage:** `lookbook.v1` (array of `{id, name, url, savedAt}`) and `prefs.v1` (theme, shortcuts on/off, style options). Wrap in try/catch and keep the schema versioned.

## 11. Testing and the review loop
- **Unit and property tests:**
  - `color/`: round-trips, gamut and contrast against colorjs.io.
  - `engine/`: determinism (same input, same order); pins respected; no gated outfit ever emitted on the find or whole-outfit paths; conflicts; check fixes re-check clean; every valid outfit reachable by paging; diversity rules; swap lists; empty-result reasons.
  - `theme/`: the contrast invariant.
  - `card/layout`: fit and contrast with the longest names.
  - `state/url`: encode → decode identity, retired ids, garbage rejected.
- **Data tests:** every garment has a plain name of 21 characters or fewer, a plural, and a tell if it is in a confusable group; the family words cover every colour; every library colour is in gamut and matches its hex; roles and aliases are consistent; every garment colour exists and respects `allowedRoles`; colour tiers don't overlap; `peakColors` are proposable; every slot covers every formality level; vetoes reference real garments and tags.
- **Golden fixtures and ranking tests** from `styling-rules.md`. They are the spec for weights.
- **Performance:** a Node test that the worst-case one-pin ranking stays inside a generous bound.
- **E2E:** core flows plus axe on each state.
- **Stories:** every component state has a story; the a11y add-on runs axe on each in CI, and stories double as interaction tests where useful.
- **Visual review loop (required for UI work):**
  - A Playwright script screenshots each step, the find and check results and the card at 1440, 1024, 768 and 390 px, in light and dark, with at least three outfits: one light, one dark and one saturated.
  - Look at the screenshots before calling a UI task done. Past exploration showed most visual defects appear in only one theme, width or colour.

## 12. How to work in this repo
- Before each milestone, write a short plan. Keep each pull request small enough for the owner to skim in one sitting. Write tests first for `color/`, `engine/` and `card/layout`.
- Before any UI task, check that an approved design for it exists. If it doesn't, create the design as a Claude Design artifact for the owner to review on the canvas, and work on non-UI tasks meanwhile.
- `pnpm check` runs everything CI runs.
- Record any decision that changes this file in `docs/decisions.md` (date, decision, why), then update this file.
- Keep `docs/how-it-works.md` current: the owner studies the app from it. Update the sections a session changes and add its log entry, in plain language.
- If a task balloons (more than one session over budget), stop, log it under Stretch, and ship the simpler version.
- Never weaken an accessibility requirement to make something look nicer.

## 13. Roadmap (about 2 h/day; 25 sessions, roughly 5 weeks)
The design phase runs in parallel with the engine work. The UI sessions start only after the matching design is approved.

**Phase 1: foundations**
1. Scaffold, strict TS, lint, CI, deploy pipeline. ✅ 2026-12-07
2. `color/convert` + `contrast` with tests. ✅ 2026-12-07
3. `color/gamut` with property tests; data tests. ✅ 2026-12-07
4. Catalogue research applied: 48 colours, 29 garments, rules rewrite, data tests. ✅ 2026-12-08

**Phase 2: engine (no design needed)**
5. Resolved outfit, colour metrics (ΔL, hue family, chroma) and the gates as labelled data; the "bad" golden fixtures. ✅ 2026-12-09 (all 9 good fixtures pass every gate; the 7 gate-based bad fixtures fail theirs; B1 and B3 are score-based and land in session 6)
6. Score terms, canon and weights; the tie-break; the golden fixtures against a threshold; the ten ranking tests. Weights tuned here. ✅ 2026-12-09
6b. Catalogue retail audit applied (D17–D30): pick vs suggest, burgundy formal shirts, Mid Blue and Red, aliases and colour search, plain garment names. ✅ 2026-12-10
6c. Design v2.1 applied (D31–D34): every colour for pieces you own, silent pairing for your own colour, search that never jumps, the lace-up names, plurals. ✅ 2026-12-10
7. Enumeration with pairwise pruning; the full ranked list; perf test. ✅ 2026-12-10 (exact against the naive ranking; 4–16× faster than it, short of the budget)
7b. Speed to budget: express the clothing rules (restraint, N10, R3, R6a, R12, R13, three accents, tonal, the white-shirt canon) as per-piece and per-pair combinators so the clothing stage is tabulated, not run per combination; measure on a real phone through the worker. ✅ 2026-12-10 (pair folds, exact by property and differential tests; 4–13× faster; under budget at 4× throttling except chosen shoes, about 350 ms; the real-phone measurement moves to session 9 with the worker)
8. Diversity selection, paging, swaps, strategies, explanations, empty-result reasons. ✅ 2026-12-10 (strategy order: specific names first; swap lists proven equal to the filtered full ranking; every rank reachable by paging, filtered or not)
9. URL encode/decode with Zod, the check verdict and fixes, the whole-outfit seeding, the worker wrapper, and the real-phone measurement through it (§7.12). ✅ 2026-12-10 (links round-trip by property test; fixes re-check by property test; whole outfits one seed per canon pair; the worker and `bench.html`; on the owner's phone 31–87 ms typical, 182 ms at worst on the very first request).
10. `deriveTheme` and the contrast invariant suite. ✅ 2026-12-11 (reproduces the first-load `tokens.css`; the suite found a mid-grey accent with no text colour at 4.5:1, fixed with a white-or-black fallback)

**Phase 3: design (owner, in Claude Design, alongside phase 2):** ✅ approved 2026-12-09. Build from the pages listed in `design-reference/design-handoff.md` (local only); prompts 1–5 in `docs/design-prompts.md` are history.

**Phase 4: interface (after approval)**
*Order (owner, 2026-12-10): 11 and 12 come before 7b–10, so the product is visible sooner; then 7b, 8, 9, 10, then 13 onwards.*
11. `tokens.css`, fonts, Storybook set-up with the Foundations docs, app shell (desktop and mobile skeleton). From here on, every UI session ships its components' stories and docs. ✅ 2026-12-10 (axe on every story and docs page in both modes; the first-load tokens tested against their targets)
12. The three steps: path, events, pieces with the garment combobox and swatch picker (search, more colours, your own colour), and step-3 conflicts (`conflicts(input)`, moved here from session 9). ✅ 2026-12-10 (flows, combobox and picker keyboard paths and axe covered in `tests/e2e/steps.spec.ts`; Continue on the last step waits for session 13)
13. `OutfitView`, the result layout (stage, alternatives, See all) and the editor. Start the engine worker by step 2 and warm it with one small ranking, so the first real request isn't a cold one (§7.12). ✅ 2026-12-13 (find and whole-outfit results with rule tags and the Classic seal; the event re-ranks in place; Change returns to step 3 with that piece's picker open; axe clean on every state and story. "Nothing fits" waits for its design)
13b. The photo figure: garment photos in `OutfitView`, behind the same interface. Engine ✅ 2026-12-15 (33 baked photos; tucking and layering rules; the compositor within 0.4 of a level on average of the reference renders; exact colour where the tone is 1). On screen in 13c.
13c. The results with photos (D38, D39) ✅ 2026-12-16 (the photo figure in a worker, drawn on every screen with the blocks as fallback; variety by colour; the two-part reason with the event; cards that say what they change; the seal and tags as text; the editor outside in; the tablet layout; Undo on Start over, the rank line after a swap, list retries and the waiting state; axe clean on every state and story)
13d. Variety in what you see (D40) ✅ 2026-12-16 (the jacket's colour changes across the six; no jacket colour more than twice; two outfits without a jacket where the event allows). The paths, the questions and each event's leanings are next: research first, then design.
13e. Two paths and more questions (D41, D42; partly built). Research ✅ 2026-12-16 (`docs/reports/Menswear events weather and looks.md`). Then, in order: the per-event leans and the scoped canon in the engine, with ranking tests per event, and the jacket mix per event ✅ 2026-12-20 (D58); the questions in the engine (jacket, look, colour approach, colours to avoid, weather with rain, a wedding's day or evening); no shoes at home; the leather jacket and the roll-neck (research, photos, bake); then the redesign and "Nothing fits", on the canvas before any UI (the two-path flow became one path, D45, 13h). The redesign runs alongside the engine work (D43): research ✅ 2026-12-17 (`docs/reports/StyleVersed product and UX direction.md`); the owner chose concept C, "Dress him" (D44); its screens are designed one at a time.
14. Swaps, Style options, the check result with fixes, suit release with Undo. ✅ 2026-12-13 (swap lists, best five then all, as a dropdown or a phone sheet; Style options re-rank in place and survive Start over; the check verdict with sourced checks and fixes that re-check at once; the Undo toast lifted above the phones' sticky footer; axe clean on every state and story)
13l. Foundations (D49, D54). Designed and approved ✅ 2026-12-19 (canvas FD1–FD5; dark mode DK1). Tokens, the Bricolage face and the Storybook page ✅ 2026-12-19; the shared pieces in `ui/parts/` ✅ 2026-12-19 (13m: fifteen parts, 53 stories, axe clean in both modes; FD4's name tooltip left out with MC3).
14-next. The redesign's desktop screens, one PR each at `next.html`, then one cutover PR (D49): the landing (L4) ✅ 2026-12-20, with the theme applied from the outfit (`applyTheme`); Where (S1f, S1d) ✅ 2026-12-20, with what each event means (`eventGuide.ts`) and the flow in the address; How (S2f) ✅ 2026-12-20, with its answers in the flow. Next the per-event engine work, in four small PRs (garment leans, scoped canon and jacket mix ✅ 2026-12-20; colour leans and the wedding's day or evening ✅ 2026-12-20 (D59); look and colour approach ✅ 2026-12-20 (D60); weather ✅ 2026-12-20 (D61)), so the first real results follow what the two questions say; then the result (R3, R5–R9), Complete (CP4, P1, MC1), Check (KP, KV7), then the rest. Phones are designed after the desktop build.
13h. One path, "Suggest an outfit" (D45). Decision and docs ✅ 2026-12-18; stage 1, stage 2, the result (R3, R5) and "Nothing fits" designed ✅ 2026-12-18 (13i). Then, alternating per D43: the screens on the canvas, one at a time (stage 1, stage 2, the result, the verdict and Nothing fits, then phones); and the engine's preferences, test-first, starting with an identity test (default preferences give today's ranking exactly), then D41's per-event leans, jacket, colours to avoid, colour approach, look, weather, and a wedding's day or evening. The UI is rebuilt screen by screen after approval. The wardrobe feature follows. Engine: jacket and colours to avoid ✅ 2026-12-18 (13k, D51); look and colour approach ✅ 2026-12-20 (D60); weather ✅ 2026-12-20 (D61).
14b. The "Nothing fits" screen: designed inside the redesign (13h), with the new questions (D42, D45). Designed 2026-12-18 (13i, canvas N7 then N2b): your pieces in colour, the unpicked greyed, a warning stamp, the piece at fault named with "Swap it for me", and the events your pieces still work for.
14c. Edit in place on the results (owner, 2026-12-14): Change and Add open step 3's own fields under the row, the event uses the same list as the garments, "Edit answers" removed. ✅ 2026-12-14
15. Theme apply (the writing ✅ 2026-12-20, with the landing), `@property` transitions, dark mode, screenshot review loop.
16. Outfit card: layout, canvas renderer, font loading, tests. Layout ✅ 2026-12-18 (13k, D50); the renderer and fonts follow the foundations.
17. Share: copy link, download card, Web Share on phones.
18. Lookbook and persistence.
19. Shortcuts, shortcut sheet, mobile sheets.
20. Accessibility audit and fixes (axe clean, manual screen-reader pass).
21. Design-system polish: complete the Storybook docs, publish at `/styleversed/storybook/` from CI.
22. First-load polish, README case study, final deploy.

**Stretch, in priority order**
1. An `outer` slot, so the overcoat can go over a suit and reach level 5.
2. Photo upload + an accessible magnifier eyedropper.
3. Later garments (from the research): knit polo, linen shirt, camp-collar shirt, henley, V-neck, quarter-zip, hoodie; corduroy, drawstring trousers; overshirt, Harrington, field jacket, cardigan, trench, peacoat, parka; monk strap, tassel loafer, work boot, boat shoe, espadrille; cargo trousers (D29). Brights: pale yellow (D15), royal blue, purple, fuchsia, orange, clear yellow, emerald, turquoise, peach, mint (D26).
4. Patterns via `SurfaceSpec.pattern`.
5. Womenswear catalogue (new slots, `covers`).
6. Non-Western catalogues, with separately researched rule packs.
7. Side-by-side compare.

## 14. Interview talking points (keep notes as you build)
- **Gamut mapping:** naive clipping shifts hue; CSS Color 4 reduces chroma at constant L and h; property-tested against a reference implementation.
- **Contrast against generated surfaces:** solved, not designed: binary search plus an outline guard, with an invariant enforced across the whole combination space.
- **Deterministic ranking at scale:** exhaustive enumeration in a Web Worker; rules declare what they read, so the enumerator memoises each rule group by exactly those inputs, with pair tables and bitmasks for the rest; a differential test proves it equals the one-by-one evaluation; a fixed visible tie-break packed into integer keys; diversity on the first screen; full reachability by paging.
- **Rules as pair folds:** a three-piece rule rewritten as a function of the OR of its three pairs' flags ("every pair passes" as "no pair fails", a spread as its widest pair), so 600k outfits cost a few thousand rule evaluations; property-tested against the old direct definitions. Measured, not guessed: a profiler and a benchmark guided each step, and three plausible optimisations were dropped because they measured no faster.
- **Rules as labelled data:** consensus vs one school vs heuristic, every threshold checked against named pairs, and golden plus ranking tests as the spec.
- **Research to data:** a sourced catalogue (50 colours, 29 garments) with honest evidence tiers and an excluded-conventions list; retail evidence decides what can be picked, style authorities what is suggested.
- **The photo figure:** generated grey photos recoloured in linear light, so a piece shows its exact colour; masks painted by an image model where brightness can't separate regions; baked to small PNGs with a per-garment tone scale; the app's compositor checked pixel by pixel against a full-size reference.
- **The card:** a pure layout model drawn to canvas from OKLCH, because screenshot tools can't read modern CSS colour.
- **URL design:** encode results, not seeds, so links survive rule changes; aliases keep old links working.
- **Theming without re-renders:** custom properties written in a layout effect, `@property` transitions, zero CLS.
- **Tested design tokens:** the first-load theme is checked against its contrast targets with our own maths, and axe runs on every Storybook story in both modes, driven by Storybook's own index so new stories are covered automatically.
- **Agentic workflow:** this file, the decision log, test-first cores and the screenshot review loop.

## 15. Open decisions for the owner
None open (D42, 2026-12-16). Settled: no backend in v1 (revisit after launch); the domain is chosen at launch (session 22), the card keeps `[your domain]/c/NNNN` until then; the owner reads the ten key blocked sources in a browser, and until then they stay "excerpt, unverified".
