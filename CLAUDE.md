# CLAUDE.md: StyleVersed

An outfit colour-matching studio for Western menswear. **It suggests an outfit** (D45–D47): you say where you're going and, optionally, how you'd like it (jacket, weather, look, colour, colours to avoid), and it ranks every outfit that fits using researched menswear conventions (not colour-wheel maths): the best one, varied alternatives, and any piece changeable, each explained in plain English. Two tools sit beside it: **Complete my outfit** (some pieces you have; it fills in the rest) and **Check my outfit** (everything you have on; a verdict, the rule behind each point, and the smallest fix). Any outfit can be shared as a link or downloaded as a collectible **outfit card**. A later feature works out every outfit your own wardrobe makes.

> **Two apps until the cutover (D49).** This file describes the redesign: what v1 ships. It is built screen by screen at `next.html` (`NextApp`). It is online at `/styleversed/next.html`, with what isn't built yet left out (D64), while the site's own address still runs the first app (`App`: three steps, results with See all, own colours) until one PR swaps them and deletes it. What only the first app does is marked **(first app)**. It gets fixes only, no features. How it works: `docs/how-it-works.md` §6.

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
- **The figure is recoloured garment photos** (2026-12-15, reversing "no garment artwork in v1"). Grey product photos, recoloured in linear light so a piece shows its exact colour (§8.3). Everything renders through one `OutfitView`, so a change to how it's drawn is made in one place.
- **The theme comes from the outfit**, not a palette picker. Surface, text, borders and accents are generated from the current outfit's colours, and the outfit stays the hero.
- **The outfit card is in v1:** a designed, collectible image drawn on a canvas by our own code.
- **Static app.** No backend, no login, no paid APIs. Persistence lives in LocalStorage.
- **Photo upload and eyedropper are stretch**, not v1.
- **The design is approved** (desktop, 2026-12-19). The spec is the Claude Design canvas "StyleVersed redesign"; §8.4 names the board for each screen. Phones are designed after the desktop build. The first design (2026-12-09, exported to the git-ignored `design-reference/`) specifies only the first app. The repo's design documentation is Storybook (§8.6). No OKLCH values, scores or ranks in the app.
- **UI is design-first.** No UI work (layout, components, tokens, typography, visual styling) starts until the owner has approved its design. Since 2026-12-14 the agent creates the designs as Claude Design artifacts from Claude Code and the owner reviews them on the canvas. The agent implements approved designs; it doesn't invent UI. Logic, data, tests and infrastructure need no design.
- **The agent commits; the owner merges.** Each session gets a short-lived branch off `main` (e.g. `session-6-scoring`). The agent commits with the `Co-Authored-By: Claude` trailer, pushes, and opens a pull request whose description says what changed and why. Each session also updates `docs/how-it-works.md`: the guide to the app's structure, and a session log entry (what was built, the owner's calls, what is worth understanding). CI runs on the PR; the owner merges. If the previous PR isn't merged yet, the new branch stacks on it and the PR says so. The agent never merges or pushes to `main`. A GitHub ruleset enforces it on the public repo: pull requests only, CI must pass, no force-push.

## 2. v1 definition of done
1. **Landing:** what the app does, in one sentence, beside a real outfit with its reason. One main button, Suggest an outfit, and the two tools.
2. **Suggest an outfit (the main path):** Where (twelve everyday events plus "No particular event", each mapped to a formality level; a wedding asks day or evening), then How (jacket, weather, look, colour, colours to avoid; every default changes nothing), then the result.
3. **The result:** six outfits, flipped on the stage, each with its name, a one-sentence reason, "Why this works" and "Classic." where earned. Tapping a piece shows our best options for it, then any garment and colour; only that piece changes. "Build an outfit around these" opens Complete with it. Nothing valid is ever unreachable.
4. **Complete my outfit:** one to three pieces you have, then Where, then How; the result fills in the rest and never changes yours.
5. **Check my outfit:** everything you have on (a jacket is optional, D65), then Where; a verdict, the rule behind each point, and the smallest fix, which is re-checked when applied, with a way back.
6. **Nothing fits:** names the pieces at fault, the fewest that explain it (D75), swaps them on request with Undo, and lists the events the pieces still work for.
7. **How outfits are judged:** every rule in plain words with its source and evidence tier, and the two options: shoe school (Continental or English) and Temperature-matched (off by default, labelled weakly sourced).
8. **Suit:** a suit is one piece and fills Bottom. Another jacket, or none, releases it and leaves trousers in its colour.
9. **Share:** Copy link (reopens the exact outfit and answers, §10) and **Download the card** (§8.5); on phones, the native share sheet.
10. **Saved:** moved to v2 (D71).
11. **Theme:** generated from the outfit, in light and dark (following the device, with a switch in the header, D56), with zero layout shift and no lost state on switch. Neutral until there is an outfit.
12. **Accessibility:** WCAG 2.2 AA; everything in §9 passes, and axe reports no violations.
13. **Keyboard:** full keyboard operation. The single-key shortcuts and their sheet moved to v2 (D71).
14. **Responsive:** desktop-first, usable on a 360 px phone.
15. **Design system:** Storybook documents the foundations and every component in every state, with axe on each story. Published at `/styleversed/storybook/`.
16. **Shipped:** deployed, with a README case study (architecture, colour maths, ranking, accessibility, how it was built with an agent).

## 3. Not in v1 (cut list)
Saved outfits and single-key shortcuts (v2, D71) · See all and the contrast filter (D48) · colours of your own (D52) · the wardrobe feature (D45) · garment illustrations or 3D · back views of the photo figure · photo upload and colour extraction · patterns · accessories (belts, socks, ties, watches) · an `outer` slot (overcoat over a suit) · accounts and sync · decorative animation · any AI or ML feature · i18n · personalisation to skin tone or face.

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
- **Fonts:** Bricolage Grotesque at 800 (display, opsz 12–96) and DM Sans (everything else, with optical sizes), self-hosted from Fontsource with `font-display: swap`; see `src/styles/fonts.css`. The card renderer loads the same fonts through `FontFace` before drawing. Fraunces and IBM Plex Mono **(first app)** go at the cutover.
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
                 rank.ts, conflicts.ts, strategies.ts, explain.ts, diversify.ts, page.ts, swaps.ts, empty.ts, stuck.ts, odds.ts,
                 check.ts, sources.ts, whole.ts, service.ts (the worker's engine), worker.ts, client.ts,
                 bench.cases.ts
  theme/         deriveTheme.ts, applyTheme.ts
  card/          layout.ts (pure: outfit → draw list), draw.ts (paints it on a canvas)
  figure/        assets.ts (the baked photos' manifest and decoding), plan.ts (which photo each piece uses; tucking),
                 compose.ts (the compositor), blur.ts; golden/ (reference renders)              ← pure, golden-tested
                 service.ts (loads each garment once, composes), worker.ts (fetch and decode), client.ts (page side, LRU of 32)
  state/         answers.ts, results.ts (what the results screen says), flow.ts (the redesign's screens and answers, and their address), landing.ts (the landing's outfit, pinned to the
                 engine by its test), suggestion.ts (what the redesign's result says, and changing a piece), pieces.ts (the visitor's own pieces, in both tools), verdict.ts (what Check says), url.ts, store.ts, persistence.ts
  bench/         main.ts: the phone benchmark behind bench.html (built only with BENCH=1)
  next.tsx       the redesign's entry (next.html, NextApp.tsx), built screen by screen beside App until the cutover (D49).
                 It deploys beside App, at /styleversed/next.html, without the buttons of unbuilt screens (D64)
  ui/            components (one folder each: Component.tsx, Component.module.css, Component.stories.tsx)
  ui/parts/      the redesign's shared pieces (D54, canvas FD3–FD4), beside the old components until the cutover
  docs/          Storybook MDX: foundations (tokens, type, colour library, focus, accessibility)
  styles/        tokens.css (first-load theme, type scale), base.css, motion.css (what moves, D68), fonts.css, index.css
public/figure/   the baked garment photos: <id>.tone.png and <id>.mask.png (generated by the local bake script)
docs/            how-it-works.md (the owner's guide and session log), styling-rules.md, decisions.md (append-only), design-prompts.md (history),
                 reports/ and research_notes/ (the catalogue research)
tests/e2e/       Playwright specs: smoke, storybook (axe on every story), review (REVIEW=1 screenshots)
scripts/         css-module-types.ts
.storybook/      Storybook config
design-reference/  local only, git-ignored: the first design's export (first app)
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
  slots: Record<SlotId, SlotSelection>; // what the user chose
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
6. **See all** **(first app)** (`page.ts`): pages of 20 through the full ranked list in pure rank order, marking the outfit on stage; filterable by contrast band through the list's `band(rank)` table, with a cursor to the next match.
7. **Swaps** (`swaps.ts`): for the outfit on stage, each suggested slot's options with the other slots held, re-ranked. The swapped slot keeps the user's own choice (a chosen garment, colours free). A suit is one row whose options are the other suits. The list leads with the best option in each colour, in rank order, then the rest (D38); it shows five, then all.
8. **Explain** (`strategies.ts`, `explain.ts`): the strategy (specific names first, then the contrast band; soft tonal outfits named by family), a one-sentence reason in two parts, the effect and the detail, naming pieces by library colour and plain garment name and the jacket when there is one (the screen puts the event's phrase between the parts: "Easy contrast for dinner out: …"; D39), the best positive term's note as evidence, and the tags (contrast band, formality level, classic).
9. **Conflicts before results:** `conflicts(input)` returns the pieces two or more levels apart from each other, or whose range doesn't reach the event's window (target ± 1), one sentence each, for Nothing fits (and the first app's step 3). One level of give is allowed (decision 2026-12-09). **Empty result** (`empty.ts`, gates beyond formality): report which gate removed the most candidates (sampled evenly past 100,000 combinations), the choice whose release would restore the most outfits (per slot its colour if that is enough, else the piece), and the one preference whose release would (`pref`, D51). Whole outfits have only the preference (`whyEmptyWhole`). **Nothing fits** uses `whyStuck` (`stuck.ts`, D75) instead: the fewest pieces at fault, each ruled out by the event or by a rule it breaks with another piece whatever else is worn, and up to three events that take them all.
10. **Check** says the biggest problem first and only that (D76): `atOdds` (`odds.ts`) finds the pieces the event rules out or never sees, or else the ones that clash, in the terms of `whyStuck`, with one change from the ranking that settles them. Only without either do the details below speak. **Details** (`check.ts`): no enumeration. Evaluate the user's outfit; the verdict lists failing gates, then penalties of 1 or more (`LARGE_PENALTY`), with their school and sources (`sources.ts`, checked against this file's sections). **Fixes:** for each piece outside the event's window or never right there (D58), the nearest garment in that slot that fits the event (same colour if it allows it, else its first usual colour, then closest formality midpoint); brown (tobacco, chocolate, espresso, saddle, first available) for black shoes whenever R10 fires; a white jacket at a wedding in its first usual colour that works; plus "both changes" when there are two or more. A suit gets no fix. Each fix is re-checked before it is offered: it must clear what it fixes and add nothing new. `objections(outfit)` is what Check has against an outfit, and empty for any the app could have suggested. The worker's `wear` message answers it with the outfit's explanation, for the result's own changes (D63). A verdict's `points` are the issues about one piece, each in a sentence about that piece alone, with its fix or none (D65).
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
   - A plain grey (D67): light mode L 0.95, dark mode L 0.20. The outfit colours only the figure's backdrop.
   - **Raised surface:** L + 0.035 (light) or + 0.05 (dark). **Figure panel:** inverted against the page (L 0.915 on dark, 0.255 on light; C 0.004) **(first app)**.
   - Every token is gamut-mapped and rounded as written (L and C to 3 places, H to 1) before anything is measured against it.
   - **Before any piece is chosen:** derive from a neutral grey, `[0.62, 0, 0]`.
3. **Block outline guard:** any block still below 3:1 gets a 1.5 px outline in its own hue (C 0.02–0.06), with L solved to reach 3.1:1. Solved separately for the figure panel and for the page (the harder of surface and raised).
4. **Text:** same hue, C ≈ 0.02, L solved by binary search for ≥ 4.5:1 (aim for 7:1 on body copy). `textMuted` must also reach ≥ 4.5:1.
5. **Accent:** the most chromatic garment colour, gamut-mapped, with L solved for ≥ 3:1 (controls). `accentText` is solved for ≥ 4.5:1. `onAccent` is whichever of surface, text, near-white and near-black contrasts most with the accent; if none reaches 4.5:1 (a mid-grey accent), pure white or black, one of which always does.
   **Focus ring:** two 2 px rings, near-white `[0.99, 0.005, hue]` and near-black `[0.16, 0.01, hue]`, the tone nearer the surface inside.
6. **Cache:** both modes, per outfit key.
7. **Apply:**
   - Write custom properties on `documentElement` in `useLayoutEffect`, outside React state, so nothing structural re-renders.
   - The stage's colour waits for the next figure to be drawn, then fades with it (D72, `useOutfitTheme`); light to dark fades through `move('mode')` (D68).

The token *roles* are fixed by the approved design; the derivation above produces their values.

**The redesign's roles (D54),** beside the ones above until the cutover (D49), and covered by the same invariant (`roles.ts`):
- `stage`: a coloured backdrop (D67) that every piece in view is measured against (D70, `backdrop.ts`). It starts at the hue opposite the outfit's area-weighted mean colour (L 0.86, C 0.055 light; L 0.80, C 0.06 dark). If any piece is within 0.14 of it in OKLab, the nearest backdrop (L 0.70–0.92, C up to 0.08, up to 120° round) that clears them all takes its place, or the one that comes furthest. A top under a jacket doesn't count, and shoes count as much as a jacket. Before there is an outfit it's a plain grey. It replaces the inverted `panel` at the cutover.
- `on-stage` and `on-stage-muted`: fixed, #17181A and #44463F in both modes. An element with `data-on-stage` maps `--ink`, `--ink-muted`, `--surface-raised`, `--chip` and the focus ring to their light-mode look for everything inside it.
- `ink` and `ink-muted`: fixed, #17181A and #55574F light, #F7F6F1 and #A3A49C dark. Not solved: they clear 4.5:1 on the page and its cards.
- `tokens.css` also holds the redesign's fixed colours (line, chip, note, stamp, veil), its type scale (`--type-d1` … `--type-fine`, Bricolage at 800 for display), corners, lifts and space. Storybook: Foundations/Redesign (D54).

**Invariant test** (`deriveTheme.invariant.test.ts`): in both modes, every role meets its floor on its grounds, every block reaches 3:1 on the panel and the page or has an outline that does, and the focus ring shows on the page and on every block. Exhaustive over single library colours and every top-and-bottom pair; property-tested over whole library outfits (suits included) and over colours of the visitor's own.

### 8.3 The outfit figure (`OutfitView`)
Every outfit on screen is the **photo figure** (session 13b's engine, decisions 2026-12-15, D35–D37; on screen since 13c). It is composed in its own Web Worker (`figure/worker.ts`; the engine's worker stays free for ranking) and painted on a canvas in `OutfitView`, at the photos' 332:880 shape. Until the picture arrives a silver skeleton stands in its place, at its size, with light passing over it, from 0.3 s on (D79). Photos that don't load are asked for three more times; after that the skeleton stays, without the light.
- **Photos:** 33 grey invisible-mannequin photos in one frame (the 29 garments, the suit as jacket and trousers, a shorter T-shirt and polo, an untucked casual shirt), with magenta-painted masks for regions brightness can't separate. Local only, in the git-excluded `Outfit Creators/`; the repo holds the baked result.
- **Baked** (`public/figure/`, 332 × 880): per garment a tone PNG (brightness ÷ median, gamma-coded with a per-garment, per-channel scale) and a mask PNG (main, second region, outline or floor shadow). `src/figure/assets.json` is the manifest.
- **Recolour (D66):** `colour × response(tone)` in linear light (`toneResponse`). The lit cloth (the tone at the garment's 75th percentile) shows the exact colour, folds fall away from it, and highlights roll off to a ceiling, so no colour clips to white. A dark piece also throws some light back off its surface (`GLOSS`, more on leather), with stronger folds, so black shoes and dark suits keep their shape; its lit cloth is then a little lighter than its colour (D70). The picture is transparent around the outfit: the page's colour shows behind it, and a theme change redraws nothing. Paint order: the floor shadow (drawn from the shoes' outline, `floorShadow`; the photos' own isn't used), shoes and sole, jacket lining, then tucked (waistband back, top, trousers) or untucked (trousers, the top's soft hem shadow, top), then the jacket, over the soft shadow it casts on them.
- **Rules** (`plan.ts`): tucking (D35), shorter tops under hip-length jackets (D36), the top below a short jacket (D37).
- **Tests:** the app's compositor against reference renders of eight outfits, with the photos' plain light and without the floor (`golden.test.ts`); exact colour on the lit cloth and no clipping, over library colours; a soft floor shadow; the rules; every garment has its assets.
- **No outline on dark pieces** in the photo figure (a named exception to 1.4.11; 2026-12-15): pieces are named in text, so the figure isn't needed to tell them apart.
- A suit draws its jacket and trousers in the same colour. The figure carries no captions; every piece is named in the editor beside its chip, and the figure has an accessible name listing the pieces, so **colour is never the only cue**. The component reads a `ResolvedOutfit`, plus the visitor's own colours by slot, shown exactly (D32; decision 2026-12-13).

### 8.4 Screens and interactions
The canvas is the layout spec (desktop, 1440 × 900); the boards are in brackets. The shared controls and pieces are in `ui/parts/` (FD3, FD4). No visitor ever reads "he": the app speaks as "we" (D55).
- **Landing** (L4): the promise, Suggest an outfit, the two tool cards, and the engine's real first pick for the office on the stage.
- **Where** (S1f, S1d): events as tiles in three groups; beside them, what the chosen one means. "No particular event" chooses and continues.
- **How** (D69): five closed rows (jacket, weather, look, colour, colours to avoid), nothing chosen, each with a hint of what it holds. A row opens when pressed, one at a time; an answer closes it and shows on it with Clear (colours to avoid take several, then Done). A card beside them repeats what was asked for.
- **Result** (R3, R5–R9): the stage on the left with the figure, previous and next, six dots and the "Classic." stamp. On the right: where and how with Change, the name, the reason in two parts, "Why this works" (opens the notes in place), the pieces outside in. Share sits at the top, in the ink pill (Save joins it in v2). The words start at the top and nothing moves when a piece opens (D79). A piece opens in place of the list: our five best, then Show all; "Any shoes, any colour" (garment chips, the tell, the colours); "Build an outfit around these". A choice goes on at once and nothing else moves. Where Check would object to the visitor's change, its points take the place of the name and the reason ("One thing to look at."), with no stamp (D63).
- **Complete** (CP4, P1, D73): the figure on the left with your pieces in colour and the rest grey. Four rows, one per slot: "We'll pick this · Add yours", or yours with Remove. The open row holds the picker: garment chips, the tell, search, and the colours: the garment's usual ones, then every library colour under its family's chip, each family in full (D73).
- **Check** (KP, then KV7): the same rows, all but the jacket needed (D65), then Where, then the verdict: "Not for a client meeting." or "These don’t go together." in the words of Nothing fits, or else the details (D76). The figure compares yours with the fix by a line with a handle, open a little on arrival, which is also a slider for the keyboard. Its two names stay in the stage's corners, and each hides while the line is over it. Every point is in the card (D74): what is said of the outfit together has the first row, and a flagged piece says why and offers the fix ("Put on tobacco") or Change them. A fix goes on at once, with Undo.
- **Nothing fits** (N7, then N2b): your pieces in colour, the unpicked ones grey, a warning stamp, the piece at fault named, Swap it for me (then the result, with Undo) or Change it, and the events that still work. Several pieces go in one swap, and two that clash give the rule they break (D75).
- **How outfits are judged** (J2, D77): the evidence tiers and the two options beside every rule the engine uses, one group at a time. It opens from the header of any screen and from "Why this works", and Back returns there. `state/judged.ts` holds its words; a new gate or score term needs an entry there (tested).
- **Saved** (SV1, SV0; v2, D71): a grid of cards, newest first, with Remove; the empty state leads to Suggest an outfit.
- **Share** (SH1, D78): a dialog over the result in two halves (D79): the card on its own panel; beside it the title, the outfit's name and event, Copy link and Download the card, with Close in the corner. The address shows only when copying isn't allowed. The link always spells out the outfit. An outfit with something to look at has no Share button.
- **Motion** (D68): screens, panels and rows open and close through `move()` (`ui/motion.ts`, View Transitions), with what glides marked by `data-move` and styled in `styles/motion.css`. The direction (`data-way`) says where you went: further in comes from the right, back from the left, and a row that opens in place unfolds downwards and folds up. Things that arrive or leave carry `data-enter` and `data-leave` (`useLinger` keeps them until they've gone); `Reveal` opens in place; `OutfitView` fades from the last outfit, and the backdrop with it (`--fade`). States use `--quick`, arrivals and movements `--smooth`. Nothing moves under `prefers-reduced-motion`.
- **Small states:** ranking for more than 150 ms dims the figure and says what is being ranked (ST1); toasts bottom-left with Undo (ST2); the shortcut sheet (ST3); dark mode (DK1, with D67's backdrop).
- **Search for a colour** (D33, `searchFor`): a colour's own name, a shop name or an alias selects exactly that colour ("“maroon” is called Burgundy here."), under "Not usual for …" when the garment isn't usually made in it. Thirteen family words ("green", "greys") filter the garment's colours, or show the whole family as not usual. Part of a name filters. Search never jumps to a different colour.
- **A piece you own** may be any library colour (D31), under "Not usual for chinos · yours might be".
- **Theme:** neutral until there is an outfit on screen, then from that outfit.
- **Phones (< 768 px):** designed after the desktop build: sheets for the picker and the piece options, targets ≥ 44 px, the native share sheet.
- **Shortcuts** (v2, D71; single-key, can be turned off, per SC 2.1.4): `←`/`→` previous/next outfit · `1–4` change a piece · `S` save · `Shift+S` copy the link · `D` download the card · `B` Saved · `T` light or dark · `Enter` next step · `Alt+←` back · `?` this sheet · `Esc` close.
- **(First app)**, until the cutover: the three steps, the garment combobox, the colour chooser (D32), the alternatives' cards, See all, and the editor with its Style options.

### 8.5 The outfit card (`src/card/`)
A designed, collectible image of one outfit, the kind people keep. It is not a screenshot.
- `layout.ts` turns a `RankedOutfit` plus theme into a **draw list** (rects, text runs, positions) at a fixed card size. This is pure and unit-tested: text fits, contrast passes, and nothing overflows with the longest names.
- `draw.ts` paints the list on a canvas. It gamut-maps every colour with `src/color/` and converts it to sRGB, and places letters one by one, since a canvas's own `letterSpacing` isn't in every browser.
- **The face (D50, D78, canvas OC11; built in `layout.ts`):** 1080 × 1512 on the outfit's backdrop (the light mode's `stage`, D67). Left: "StyleVersed" above the name (Bricolage, 108 px on two lines, smaller if it doesn't fit), then the event's phrase and "{effect} · {level name}". The figure stands centred in the 760 px column, 1070 px tall, 44 px off the bottom; "Classic." is stamped by the figure's shoulder when the outfit holds a canon pair. Right: a 320 px column of one colour block per piece by area weight (a suit is one block), each named with its colour and garment (shoes in the plural), in ink or paper by contrast (black or white if neither reaches 4.5:1). No raw numbers on the face: the level is named. The site's address joins "StyleVersed" once there is a domain (D78).
- `ui/Share/paintCard.ts` loads the fonts and the figure, then paints the card on the dialog's canvas; Download saves that canvas as a PNG with `toDataURL` (not `toBlob`, which Chrome puts off until the page is idle). `state/share.ts` makes the link and the file name, which carries the outfit's strategy and colours. Phones will use the Web Share API with files.
- Text is measured by a function the caller passes (the canvas's `measureText` in the app), so the layout is tested without a canvas: fit with every strategy name, event and the longest names, and contrast for every library colour and backdrop hue (`layout.test.ts`).

### 8.6 Design system documentation (Storybook)
The repo's design documentation is Storybook, not the design export.
- **Foundations (MDX):** each token role and how `deriveTheme` solves it, with a live outfit control that shows the theme and contrast ratios updating; the type scale (Bricolage Grotesque, DM Sans); the focus ring; the colour library with roles, shopper families and aliases; the accessibility guarantees.
- **Components:** a story per state from the approved component sheet (default, hover, selected, pressed, disabled, keyboard focus), under at least a light, a dark and a saturated outfit theme.
- **Quality:** the a11y add-on runs axe on every story in CI; stories feed the screenshot review loop.
- Published from CI next to the app, at `/styleversed/storybook/`.

## 9. Accessibility (WCAG 2.2 AA, enforced)
- **1.4.1:** colour is never the only cue; every swatch and block is named.
- **1.4.3:** text ≥ 4.5:1 against generated surfaces.
- **1.4.11:** blocks and controls ≥ 3:1.
- **2.1.1:** everything works by keyboard.
- **2.1.4:** the app has no single-key shortcuts in v1 (D71).
- **2.4.7 and 2.4.11:** focus is always visible and never obscured (a two-tone focus ring).
- **2.5.8:** targets ≥ 24×24 (44 on touch).
- **4.1.2:** correct roles and names. The results list is a list; the alternatives are buttons or links with full outfit names.
- **Announcements:** each step's question, and each new result, via `aria-live="polite"`, for example "Colour Pop: coral dress shirt, sand wool trousers, chocolate Derbies. 5 alternatives." or "Two things to look at." Step-3 conflicts use `role="alert"`.
- **Card:** the downloaded image comes with an accessible text equivalent on screen (the outfit's pieces and reason).
- **Testing:** axe in CI, plus manual VoiceOver and NVDA passes before release.

## 10. URL and persistence
- The keys below are the first app's, kept by the redesign's links as each screen joins.
- **Encode the resolved outfit and the inputs, not a seed**, so links survive rule changes:
  `?v=1&pa=f&ev=office&o=layer:none~top:dress-shirt.coral~bottom:wool-trousers.sand~footwear:derby.chocolate&p=0c&sh=c`
  - `pa`: the path (`f` find, `c` check, `w` whole outfit). Kept by D47 for Complete, Check and Suggest; old links still decode.
  - `ev`: the event id (`none` for Any); the occasion is derived from it.
  - `o`: the outfit on stage (on the check path, the user's outfit). An own colour is written after its paired-as id: `top:ocbd.burgundy.6b2337` (the design wrote `~72303f`, but `~` separates slots).
  - `p`: the pin bitmask in hex, i.e. what the user chose. Slot *i* in `SLOTS` order uses bit 2*i* for its garment and bit 2*i*+1 for its colour; `0c` means the top's garment and colour were chosen.
  - A link with no `o` reopens on the step it describes. On step 3 it carries the pieces chosen so far in `c`, a colour only where one was chosen: `c=top:ocbd.optic-white~footwear:derby`.
  - A query with none of these keys (a tracking tag on a visit) is a fresh start, not a broken link.
  - `sh`: the shoe school (`c`/`e`), read from and decoded into `Answers.style`.
  - `tm=1`: Temperature-matched is on.
  - A suit is written once, on the layer: `layer:suit.navy`.
  - `layer:none` is valid.
- The redesign's questions (`next.html`, until the cutover joins them to the links above): `s=pieces`, `s=where`, `s=how`, `s=result` or `s=judged`, `ev` and, for a wedding, `t=day` or `t=evening` (`state/flow.ts`). How's answers follow under their own names when they aren't the default: `jacket`, `weather`, `look`, `colour`, and `avoid` as families joined by dots (`state/how.ts`). On the result, `o` (as above) is the outfit on the stage, once it isn't the first suggestion; a new answer drops it. Complete my outfit adds `pa=f`, and Check my outfit `pa=c`, with the visitor's pieces in `c` (as above, each with its colour). The options on How outfits are judged are `sh=e` and `tm=1`, left out when they are the usual ones; they outlast a journey, so the landing has them too (D77). A new screen adds a history entry, so the browser's Back works; an answer updates the entry. Going back or forward between the questions changes the screen and keeps the latest answers (each entry's `history.state` says when its answers were given).
- Decode with Zod. Colour ids go through `resolveColorName`, so retired ids still open. On any failure, fall back to the default input and show a toast. Never crash.
- **LocalStorage** (v2, with Saved, D71): `lookbook.v1` (array of `{id, name, url, savedAt}`) and `prefs.v1` (theme, shortcuts on/off, style options). Wrap in try/catch and keep the schema versioned.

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
  - A Playwright script screenshots each screen and the card at 1440, 1024, 768 and 390 px, in light and dark, with at least three outfits: one light, one dark and one saturated.
  - E2E runs with reduced motion, so pages are checked at rest; `motion.spec.ts` turns it back on.
  - Look at the screenshots before calling a UI task done. Past exploration showed most visual defects appear in only one theme, width or colour.

## 12. How to work in this repo
- Before each milestone, write a short plan. Keep each pull request small enough for the owner to skim in one sitting. Write tests first for `color/`, `engine/` and `card/layout`.
- Before any UI task, check that an approved design for it exists. If it doesn't, create the design as a Claude Design artifact for the owner to review on the canvas, and work on non-UI tasks meanwhile.
- `pnpm check` runs everything CI runs.
- Record any decision that changes this file in `docs/decisions.md` (date, decision, why), then update this file.
- Keep `docs/how-it-works.md` current: the owner studies the app from it. Update the sections a session changes and add its log entry, in plain language.
- If a task balloons (more than one session over budget), stop, log it under Stretch, and ship the simpler version.
- Never weaken an accessibility requirement to make something look nicer.

## 13. Roadmap
One short-lived branch and PR per item, at about 2 hours a day. The first plan's 25 sessions, and what each became, are in `docs/how-it-works.md` (§9, "The first plan").

**Done**
- **Foundations and colour science:** scaffold, CI and deploy; conversion, gamut mapping and contrast; the catalogue (50 colours, 29 garments).
- **Engine:** gates, scoring, exact enumeration to budget, diversity, swaps, explanations, links, check and fixes, `deriveTheme`. Since the redesign: events, looks, colour approach, weather, jacket and colours to avoid (D51, D58–D61).
- **The photo figure** (D35–D37) and the outfit card's layout (D50).
- **The redesign:** research, every desktop screen approved, foundations and dark mode (D54), the shared parts.
- **New screens:** Landing, Where, How, the result, Complete my outfit, Check my outfit, How outfits are judged and Share.

**Left for v1, in order**
1. **Phones:** design, then build, then the native share sheet.
2. **Cutover** (D49): the new app replaces the first; the first app's code, tests, fonts and notes here are deleted.
3. **Accessibility audit** (with a manual screen-reader pass) and **Storybook polish**.
4. **Launch:** first-load polish, README case study, the domain (and its address on the card), final deploy.

**v2 (D71):** Saved (SV1, SV0) and what the device remembers (§10); single-key shortcuts (ST3).

**Later, not blocking v1:** no shoes at home; the leather jacket and the roll-neck (research, photos, bake); your wardrobe (D45).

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
- **Theming without re-renders:** custom properties written in a layout effect, light to dark as one view transition, zero CLS.
- **Motion that never blocks:** one helper over View Transitions; during one the browser gives clicks to the page, not the control, so the helper ends it and hands the click on; a test presses a button mid-movement.
- **Tested design tokens:** the first-load theme is checked against its contrast targets with our own maths, and axe runs on every Storybook story in both modes, driven by Storybook's own index so new stories are covered automatically.
- **Agentic workflow:** this file, the decision log, test-first cores and the screenshot review loop.

## 15. Open decisions for the owner
None open (D42, 2026-12-16). Settled: no backend in v1 (revisit after launch); the domain is chosen at launch (§13), and the card shows no address until then (D78); the owner reads the ten key blocked sources in a browser, and until then they stay "excerpt, unverified".
