# Decision log (append-only)

Format: date · decision · why. Newest at the bottom. Update CLAUDE.md whenever a decision changes it.

---

**2026-12-03 · Scope: Western menswear, solid colours.**
Keeps v1 shippable in 3 weeks, and the data model leaves room to grow.

**2026-12-04 · Guided Mode uses researched conventions, not colour-wheel harmonies.**
Menswear sources agree that value contrast and chroma restraint matter more than hue relationships. Rules live in `docs/styling-rules.md`, each labelled consensus, one school or product heuristic.

**2026-12-04 · JS computes every colour token; CSS relative colour syntax is an enhancement only.**
Relative colour syntax was Baseline "newly available" (Sept 2024) but not yet "widely available" at decision time. The contrast guarantees need exact maths in JS anyway.

**2026-12-07 · No garment artwork in v1; outfits render as a CSS colour-block figure.**
Garment visuals were explored in depth, and all three routes stalled the project before any app code existed:
- **SVG technical flats:** no free set is redistributable in a public repo; hand-drawn-in-code flats reached product-catalogue quality but looked illustrated rather than real.
- **Procedural 3D (three.js):** a full OCBD reached a credible product render (~263k triangles, 118 draw calls, ~0.2 s build), but folds were hand-placed, and contrast guarantees and file size got harder.
- **Photo recolouring:** recolouring a light garment photo in linear light (`target × Y/Y_median`) looked real and matched swatches within ΔEok < 0.001. It is the preferred future approach, but it needs a photo shoot.

A flat swatch is also the most honest colour display. `OutfitView` isolates rendering, so visuals become a later single-component upgrade (CLAUDE.md §13, stretch 1).

**2026-12-07 · The app has a name.**
Chosen by the owner (since changed, D84). It replaces the working name "Outfit Colour Studio" and the earlier candidate list.

**2026-12-07 · UI is design-first: the owner designs in Claude Design, the agent implements.**
No layout, component, token, typography or styling work starts without an approved design. Fonts, `tokens.css` and the visual system were moved out of session 1 for this reason. Logic, data, tests and infrastructure go ahead without a design.

**2026-12-07 · Deploy to GitHub Pages; the owner writes the commits.**
One platform for code, CI and hosting, with no extra account. The app keeps its state in query params, so Pages' lack of SPA rewrites doesn't matter. Vite `base` is `/suittheday/`.

**2026-12-07 · Toolchain: Node 26.14 LTS, pnpm 12, TypeScript 6.0, ESLint 10.**
typescript-eslint 8.74 supports TypeScript only up to 6.0, so TypeScript 7 waits. ESLint 9 is end-of-life. jsx-a11y 6.10.2 still declares ESLint ≤ 9 but was checked to report correctly on ESLint 10, so its peer range is allowed in `pnpm-workspace.yaml`.

**2026-12-07 · v1 is a complete, usable product, not a beta.**
Everything in v1 ships finished. A wider scope means a longer roadmap, not a thinner v1.

**2026-12-07 · Deterministic ranking replaces weighted randomness; alternatives are visible.**
For the same input the app always gives the same best match. Variety comes from showing the ranked alternatives, not from rolling dice. The owner's reasoning: a lookup like "what goes with this shirt?" should give one consistent best answer; random picks erode trust and hide that one option scored better. App research backs it up: users of Whering and Cladwell complain about random or repetitive suggestions they can't steer. Rules:
- Show a main pick plus ranked alternatives on screen, never hidden behind a button. The agent chooses how many and how they're laid out.
- Limiting what's shown must never cut results: every valid candidate stays reachable (for example, "show more" pages through the full ranked list).
- The visible set should be diverse, so near-identical options don't crowd it.
- Ties break by a fixed rule. The RNG, Efraimidis–Spirakis sampling, the 20-item history ring and the URL seed are dropped.
- Golden tests grow into ranking tests (A must rank above B).

**2026-12-07 · No AI model in the product.**
The research is done ahead of time and turned into data plus numeric rules that run in the browser. That keeps results consistent, traceable to sources and testable, keeps the contrast guarantees provable, and needs no backend, keys or running cost. AI may help with research at build time, with the owner reviewing it. A runtime model may be reconsidered after v1.

**2026-12-07 · The outfit card (downloadable image) moves into v1, next to the share link.**
Share offers both: Copy link (opens the live, editable outfit) and Download card (a designed image). On phones the card can go through the native share sheet. The card is a designed, collectible object, not a screenshot of the screen; the owner compares it to the game and Pokémon cards people collect, and wants them for himself. It's drawn on a canvas by our own code, since screenshot libraries such as html2canvas can't parse `oklch()`. The card gets its own design brief.

**2026-12-07 · The catalogue widens, backed by deeper research.**
The v1 catalogue (8 garments, 32 colours) can't express ordinary requests such as a coral dress shirt with light beige formal trousers, and limited garments and colours are a top complaint about competing apps. New research covers garments, colours, rules and ranking, with better sources than retailer blogs. Additions still follow the rule in `styling-rules.md`: no rule without a source.

**2026-12-08 · Catalogue decisions D1–D16 accepted as recommended.**
The owner accepted every recommendation in `docs/reports/Menswear catalogue and pairing rules.md` and delegated the styling details. In short:
- **D1** Pastels (pale pink, lavender) get a `soft-accent` role: they count as neither a neutral nor the one accent, so "pink shirt + grey trousers" passes R1.
- **D2** An **English / Continental** shoe-school option (charcoal and navy at level 5: black first, or black ≈ dark brown). The Temperature-matched option stays, opt-in and labelled weakly sourced.
- **D3** The suit is **one garment** that covers Layer and Bottom. What the UI does when Bottom is edited with a suit selected is a design question.
- **D4** The "oxblood bridge" and the *Navy Bridge* strategy are dropped. Oxblood with navy or indigo stays as one school; oxblood with light grey or black is soft-penalised.
- **D5** The full catalogue: 27 garments and 48 colours (29 garments with D6).
- **D6** Suede as separate garment ids: `chukka` (suede by default), `suede-loafer`, `suede-chelsea`, with a `suede` colour role.
- **D7** Add `tan`; keep both chocolate and espresso.
- **D8** Pale pink and lavender have formality bias 0.
- **D9** Tonal is an equal peer strategy; within one strategy, ties prefer non-tonal.
- **D10** Suit + leather sneaker is Custom-only; sport coat + sneaker and polo under a blazer are score penalties; black shoes at smart casual are a soft penalty.
- **D11** The overcoat ships capped at formality 4, worn over a top; an `outer` slot is stretch.
- **D12** Ranking: hard gates, then a weighted sum in which the canon bonus outweighs any single stylistic rule, then a fixed tie-break. The ten ranking pairs become tests.
- **D13** Renames before any URL is public: ink → navy, heather-grey → light-grey, oxford-blue → light-blue. Colours gain `aliases`.
- **D14** 60/30/10 is removed from the rule text.
- **D15** Pale yellow is deferred.
- **D16** Navy at level 5: black ≈ dark brown (the shoe-school option breaks the tie), then oxblood, cognac last.
The blocked sources (Permanent Style, MR PORTER, Emily Post, Debrett's) are cited as "excerpt, unverified" until someone reads them in a browser.

**2026-12-08 · Thresholds re-tuned against the new 48-colour library.**
The old thresholds were set against the old colour values, and several broke on the new ones. Each change is checked against named pairs in `docs/styling-rules.md`:
- **R1:** "at least 2 neutrals" became "at least n − 1 of n clothing slots". The old count failed every accent shirt with neutral trousers, including the owner's coral-shirt example.
- **R2:** low contrast is a peer called **Soft**, no longer allowed only as Tonal. Coral shirt + sand trousers (ΔL 0.079) is plainly two different colours. Soft pairs that blur together (ΔE < 0.08) are penalised instead.
- **R5:** double-denim gap 0.20 → 0.15, so mid wash over indigo (one library step) passes.
- **R8:** shoe margin 0.10 → 0.13, now a score. Navy + chocolate, a canon pair, failed by 0.007. The hard case, tan or cognac with dark tailoring, is the N6 gate. That keeps cognac with indigo jeans ranked (low) rather than hidden, as ranking test 7 requires.
- **N1:** shirt-over-jacket gap 0.25 → 0.20, so light blue under camel passes.
The scoring weights are still starting values; the engine session tunes them against the golden and ranking tests.

**2026-12-08 · Data model: the suit moves `covers` onto the garment; colour lists gain tiers.**
`covers` moved from `SlotDef` to `GarmentDef`. The `tier` field is gone (everything in the file is v1). Each garment now has `colors` (common), `rareColors` (proposed, ranked lower), `customOnlyColors` (never proposed, such as a black suit) and `peakColors` (the only colours that reach the garment's top formality). Shoes use two colour roles, `leather` for smooth and `suede`; sneakers take their colours from their lists. Colours gain `aliases`, and `resolveColorName()` maps retired ids and retailer names (ink, heather-grey, oxford-blue, beige, French blue…) to library ids.

**2026-12-09 · The design is approved in Claude Design; build from the v2 pages.**
The canvas is the SuitTheDay Claude Design project. Build from the pages *New flow (v2)*, *States (v2)*, *Phone (v2)*, *Component sheet (v2)* and *Outfit card*. Pages marked "superseded" are kept for reference only; the token roles and type scale on *Foundations* still apply. `docs/design-handoff.md` maps each page to what it specifies.

**2026-12-09 · Typefaces: Fraunces, DM Sans, IBM Plex Mono.**
Fraunces for display and for the italic reasons; DM Sans for the interface; IBM Plex Mono for ranks, tags and small data. All three are on `@fontsource`. The design direction is the "Editorial" one, with the stage, the editor and the alternatives each kept as one cohesive unit.

**2026-12-09 · A guided start replaces the prefilled first load.**
The owner's review found the prefilled result confusing: a result only means something relative to what you own and where you're going. The app now opens on three short full-screen steps:
1. **What do you need?** Find what goes with something I own · Check an outfit I've put together · Suggest a whole outfit.
2. **Where are you going?** Twelve everyday events in three groups (Work, Social, Everyday), each mapped to a formality level and showing it, plus "No particular event" (Any).
3. **What do you have / what are you wearing?** Top, bottom and shoes, each a garment and a colour; a jacket is optional. Skipped on the whole-outfit path.
The 15-second test now means: a first-time visitor understands the three choices and reaches a result in three taps.

**2026-12-09 · Custom Mode becomes "Check my outfit".**
A separate Guided/Custom switch asked people to understand a mode before they had a result. Checking a complete outfit is what Custom Mode was for, so it becomes the second path. The result is a verdict ("This works", "Two things to look at"), one line per check with its source and evidence tier, and computed fixes: for each failing piece, the nearest garment that fits the event, keeping the colour where it can; brown for black shoes with khaki, stone or sand; and "both changes" when there are several. Applying a fix re-checks at once and offers to go back. Custom colours outside the library are not exposed in v1; `ColorRef.custom` stays in the model.

**2026-12-09 · Pins are removed from the interface.**
Choosing a garment or colour keeps it; "Not decided" and "Any colour" let the app suggest. The engine's `Pin` stays, derived from what was chosen. Nothing else needs a pin toggle.

**2026-12-09 · Result layout: stage left, editor right, compact alternatives below.**
The editor lists every piece as *Yours* (Change goes back to step 3 on that piece) or *Suggested* (Swap opens its ranked list, best five first with "Show all N"). The jacket is optional and listed last. The alternatives are six small cards (on stage included) that lead with the pieces that differ, then rank and strategy; pieces identical in every card are left out. "See all N" opens the full ranked list with a contrast filter.

**2026-12-09 · Cut from the app: the palette strip, OKLCH values, repeated captions on the figure and "less common" notes.**
They were noise to the people the app is for. Colour names stay visible next to their chips in the editor, so colour is still never the only cue (1.4.1), and the figure keeps accessible names. Rank and rule tags stay. The colour science is the engineering story; it lives in the README case study and the component sheet, not on the main screen.

**2026-12-09 · Conflicts are caught on step 3, before a results page.**
When chosen pieces share no formality level, or one sits outside the event's level, the step flags those rows, explains in one sentence per conflict, keeps Continue off and offers "Change the event". The engine's empty-result reasons still exist for gates beyond formality.

**2026-12-09 · Suit: release, don't block, with Undo (D3 resolved).**
Choosing a suit fills Bottom with its trousers. "Wear separate trousers" removes the suit, opens Bottom, and offers Undo in a toast. In the result, a suit is one editor row.

**2026-12-09 · Focus ring, share, card.**
- **Focus ring:** two 2 px rings, near-white `[0.99, 0.005, hue]` and near-black `[0.16, 0.01, hue]`; the tone nearer the surface sits inside. Worst case across the 48 colours: 4.57:1.
- **Share:** a two-item menu on desktop (Copy link, Download card); on phones one button calls the Web Share API with the card PNG and the link, falling back to the menu where files can't be shared.
- **Card:** no raw numbers on the face. The colour band shows the outfit's colours top to bottom, sized by area. Stats: formality level (1–5); contrast band from the top-to-bottom ΔL (< 0.15 Soft, < 0.30 Balanced, else High); intensity = area-weighted chroma ÷ the library's maximum chroma (0.131) × 100, worded quiet, moderate or vivid; classic pairs = canon pairs held. The link reads `[your domain]/c/NNNN` until a domain is chosen; NNNN is FNV-1a of the outfit key.

**2026-12-09 · Theme settings tuned in the design; the design is exported to `docs/design/`.**
While designing, the surface moved to L 0.95 (light, band 0.92–0.97) and L 0.20 (dark, band 0.17–0.24), with a raised surface 0.035 / 0.05 above, and an inverted figure panel (L 0.915 on dark pages, 0.255 on light). `CLAUDE.md` §8.2 now uses these. The whole design is exported to `docs/design/`: a screenshot of every board, an offline prototype that renders the design files, and the sources (templates, `flow_logic.js`, `theme.js`, sample data). It is a reference only: the sample results in it are hand-made, and the app is rebuilt in React.

**2026-12-09 · Contrast bands follow the design: High from ΔL 0.30.**
The approved prototype and card use High ≥ 0.30, Balanced 0.15–0.30, Soft < 0.15, while `styling-rules.md` R2 said 0.35. Both were heuristics, and the bands are equal peers, so the cut-off changes labels and the See-all filter, not the ranking. One definition now serves the engine, the filter and the card: 0.30. Also from the design: the colour picker offers `colors` and `rareColors` on every path (`guidedColors()` is renamed `pickerColors()`), and the occasion comes from one of twelve events, listed in `styling-rules.md`.

**2026-12-09 · Formality allows one level of give (owner decision).**
The design's step 3 blocked pieces sharing no formality level, while R7 allowed pieces one level apart. That would have blocked ordinary outfits such as an ecru tee, indigo jeans and espresso loafers, or a tee at dinner (YouGov: about half count a plain tee as smart casual). The owner chose the looser test: pieces two or more levels apart conflict, and a piece conflicts with an event only when its range misses the occasion's window (target ± 1). Near misses are allowed and ranked lower. Step 3 keeps the design's look and wording. Also, N6 now applies only to dress shoes: sneakers with dark tailoring are left to the vetoes and the D10 penalties.

**2026-12-09 · The agent commits and opens pull requests; the owner merges.**
Committing by hand cost the owner time for little gain: the tests and CI check behaviour, and his real need is being able to explain the project, which is better served by per-session summaries, a deep read of the modules he'll talk about, and a walkthrough before applying. Each session now gets a short-lived branch and a pull request whose description is the review. Commits carry the `Co-Authored-By: Claude` trailer, matching the README's openness about how the app was built. A permanent `dev` branch was considered and rejected: it either grows one unreadable PR or drifts from `main`.

**2026-12-09 · The design export stays local; Storybook is the design-system documentation.**
The Claude Design export (screenshots, prototype runtime, sample data, design-tool templates; 11 MB) is a build reference, not something a production repo carries, and it goes stale once real components exist. It was taken out of PR #1 before reaching `main` and now lives in the git-ignored `design-reference/`. The original remains in the owner's Claude Design project. The decisions the design produced stay in this log and `CLAUDE.md`. Instead, the repo gets a real design system documented in Storybook: foundations pages (token roles and their derivation, type, focus ring, colour library, accessibility) and a story for every component state, with axe on each story, published at `/suittheday/storybook/`. Set-up lands in session 11 with `tokens.css`; the roadmap grows to 22 sessions.

**2026-12-09 · `main` is protected by a GitHub ruleset.**
Pull requests only, the CI job must pass, and no force-pushes or deletion; no approvals required, because GitHub doesn't let a pull request's author approve it and the agent opens pull requests through the owner's account. This turns "the agent never pushes to `main`" from a promise into a rule GitHub enforces.

**2026-12-09 · Scoring weights tuned; two ranking tests corrected (session 6).**
The score terms, canon and tie-break are implemented (`src/engine/score.ts`, `src/engine/rank.ts`) and tuned until every golden fixture and ranking test passes. The final weights are in `styling-rules.md`. Changes from the initial table, each forced by a test:
- *Navy with black shoes* counts as canon only at level 5 or under the English school. Ranking test 5 wants espresso > oxblood > black with navy at level 4, which a +4 canon for black made impossible.
- *R7 shoe colour:* the lightest browns lose a point at level 4 and above. The consensus formality order (black > dark brown > … > tan) was in the rules but not in the engine, and ranking test 3 needs cognac last with mid grey.
- *R11 oxblood with navy* gets a +1. It was in the rules as one school but had no engine term; test 5 needs oxblood above black.
- *N3 odd jacket matching its trousers* is −4, not −2. Navy trousers under a navy jacket otherwise kept enough canon to outrank stone (test 8).
- *N7 English* penalises brown with navy at every level, not only at 5, as test 5's English row already said.
- *Versatility* (+1 per common colour) is folded into the rare-colour cost: both measured the same fact.
- *R6a* fires only when at least one of the two colours is not a neutral. Literally applied, it penalised light blue with khaki (G3), which sources endorse.
- *Threshold:* a good fixture scores above −1.5, the middle of the gap between the weakest good fixture and the strongest bad one.

Two ranking tests asked for orders no rule supports, so the tests changed, not the rules. In test 1, stone and olive chinos under a coral shirt may come in either order (N10 prefers olive). In test 8, charcoal now ranks above stone, because canon and N5 put grey first under a navy jacket. The tie-break and the ranking tests moved from session 7 to session 6, since tuning weights needs them. Session 7 keeps enumeration, pruning and the performance test.

**2026-12-10 · Catalogue retail audit: D17–D29 accepted, D30 added.**
The owner's burgundy formal shirt couldn't be entered: no garment list had it, because the lists were built from style authorities and doubled as the "can pick" list. A retail audit across the UK, US, Europe and India (`docs/reports/Menswear catalogue retail audit.md`; strongest for the UK, where shop pages could be read in full) separated the two questions. The owner accepted every proposal on 2026-12-10, after asking that his own shirt not skew the research. It didn't: burgundy is widely stocked but a small share of range (M&S formal shirts: red and purple 12 of about 465), so it went to "Less common", and the bigger changes rest on larger counts (black suits 100 vs navy 122 at M&S).
- **D17 Pick vs suggest.** `customOnlyColors` became `pickOnlyColors`, a subset of the sold colours: the picker offers them, the engine never proposes them, and an outfit that contains one scores −2 instead of failing a gate. The old gate would have emptied every result for someone who owns a black suit.
- **D18** Burgundy formal shirts (less common, suggested, up to level 4). The owner's outfit is golden fixture G10; ranking test 11 puts dark brown Oxfords above his black pair, as the grey-with-brown canon says.
- **D19–D20** Navy, black and dark-green formal shirts, black casual shirts, and black suits and blazers are pickable but never suggested.
- **D21** Black became a usual colour for formal trousers, chinos, linen trousers, sweaters and overcoats.
- **D22** Smaller per-garment tier changes (table in the report). Black penny loafers stay rare, to keep ranking test 7.
- **D23–D24** Two new colours: Mid Blue (an accent; pick-only on tailoring) and Red (pick-only everywhere). Both hex values are estimates until product photos are sampled. Red's chroma is above the old maximum, so the card's intensity now divides by the library's highest chroma.
- **D25** Mahogany, maroon and grey denim map to existing colours; olive gains the suede role.
- **D26** Other brights stay deferred with pale yellow.
- **D27** About 60 aliases; "gray" reads as "grey"; "mid blue" now means Mid Blue, not the denim wash; shopper families make words like "green" searchable; a name a garment isn't sold in selects the nearest colour it is.
- **D28** Plain garment names first ("Formal shirt"), the precise term second ("Dress shirt"), and a one-line "how to tell" for confusable garments. Ids are unchanged, so links keep working. Showing the term and tell needs a design.
- **D29** No new garments in v1; cargo trousers join Stretch.
- **D30 "Can't find your colour?"** (owner request, 2026-12-10): pick any colour; the app shows it as picked and judges it as the nearest colour the garment is sold in, saying which. The engine side (`nearestColorFor`) is built; the UI needs a design.

**2026-12-10 · Design v2.1 (step 3) applied: D31–D34.**
The owner brought back the Claude Design update for Prompt 6 (the *Step 3 additions (v2.1)* page, exported to the local `design-reference/`). Claude Design also sent its own `CLAUDE.md` and decision log, but it had written them from an older copy of ours: 48 colours, the owner committing, no Storybook. Only the design's new decisions were merged here. Its copies are kept in `design-reference/from-claude-design/` for reference. Three of the design's changes correct D27 and D30, and its reasons hold.
- **D31 A piece you own may be any library colour.** The picker shows *Usual for a …* and *Less common*, then "Show N more colours" (the rest of the 50, grouped by family, `otherColors`). The garment's lists only shape what the app suggests. The engine still proposes only `suggestedColors`, and a colour outside a garment's lists is treated like a pick-only one: −2, plus the rare-colour cost, with the note "Formal shirts aren't usually sage." `resolve` now accepts any library colour.
- **D32 "Can't find your colour?" pairs silently with the nearest of all 50 colours** (replaces D30's nearest *sold* colour). Matching within the garment's list could be absurd: a deep magenta formal shirt came out blue. The picked colour is shown exactly (figure, chips, theme), the rules judge its `pairedAs` colour (`pairColor`), and the user never sees the pairing. Beyond ΔE 0.10 from every named colour (`ROUGH_PAIRING`), the chooser warns once and the results say the pairings are approximate. `describeColor` gives the plain words ("deep red"). The app never says it sells anything. The custom colour reaches `resolve`, the URL and the theme in sessions 9 and 10.
- **D33 Search never jumps to a different colour** (replaces part of D27). A colour's own name, or a shop name or alias, selects exactly that colour, under "Not usual for …" when the garment isn't usually made in it. Thirteen family words filter (the design's lists, plus Red and Mid Blue). A family word beats an alias, so "brown" filters rather than picking Chocolate. Partial names match within the garment's colours. Fourteen of the design's shop words became aliases (bone, oat, rose, blush, indigo, army green, cinnamon, gold, graphite, ash, silver, jet, snow, pearl). Four did not. Royal blue, mint and emerald are brights deferred in D26, and renaming them to Cornflower, Sage or Forest would be the very jump this rule forbids. Mauve stays Dusty Pink, as the audit found.
- **D34 Names in a combobox.** Step 3's garment list is a select-only combobox: the plain name, then the term in quieter type, and the highlighted option's tell in a footer. Plain names must fit the design's 21-character field. "Closed-lace formal shoe" (23) didn't, so the owner chose **"Closed formal lace-up"** and **"Open formal lace-up"** for the Oxford and Derby, which read as a pair. Garments gain a `plural` for sentences. The design's other draft names ("Work jacket", "Wool coat") and its draft tells are not adopted: the audit's names and tells have research behind them and stay canonical.

**2026-12-10 · Session 7: exact enumeration, rules declare what they read; the speed budget is not met yet.**
- **Measured first.** With one chosen piece and no event, 424–630k outfits pass the gates, not the "about 400k before pruning" the plan assumed, and casual and smart casual are nearly as large. Evaluating every rule on every outfit took about 10 s on a desktop.
- **The approach.** Each rule declares what it reads (`Rule.reads`), and optionally a shape: per piece, per pair, "all of these garments", or a counted canon. The enumerator settles per-piece rules once per candidate, turns pairwise gates into pair tables and garment lists into bitmasks, and memoises every other rule group by exactly what it reads, filling each table with the rule's own code. Rule logic still has one source.
- **Why trust it.** A differential test runs 20 requests through both the enumerator and the one-by-one evaluation and requires the same outfits in the same order with the same scores. A fuzz test changes, for each rule, a slot it claims not to read and requires the same result. Both were checked by breaking a declaration and the tie-break on purpose. Building the reference also caught a real bug: every bottom garment was being treated as a suit.
- **Smaller changes.**
  - Notes are built lazily, only when an outfit is explained.
  - The occasion term reads the nudged level from the shared facts.
  - "Two accents" now names the first clashing pair.
  - The tie-break is packed into two integer keys.
- **Where it stands.** On a desktop, 0.5–0.8 s with a top, bottom or jacket chosen, about 2.5 s with shoes chosen, and 0.1–0.4 s at business levels: 4–16× faster than the naive path, but short of the 300 ms phone budget. Chosen shoes are slowest because every layer, top and bottom combination is then distinct, so the clothing rules run once per combination. Session 7b rewrites those rules as per-piece and per-pair combinators so that stage is tabulated too. The budget stays as the target rather than being loosened.

**2026-12-10 · Roadmap reordered: the interface comes next (owner decision).**
The owner wants to see the product sooner. Sessions 11 and 12 (foundations, shell, the three steps) run now, and step 3's conflicts move up from session 9 into session 12, since the steps need them. Then 7b, 8, 9 and 10, then 13 onwards. Nothing is cut; only the order changes. The steps need no ranking, so building them first wastes no work.

**2026-12-10 · Session 11: tokens, fonts, Storybook, the app shell.**
- **First-load tokens are computed, not picked.** `tokens.css` holds what the derivation gives for the neutral item `[0.62, 0, 0]`, computed with the approved design's own `theme.js` and its board settings. A unit test reads `tokens.css` and checks every role against its target and its AA floor, in both modes, with our own contrast maths (`src/theme/roles.ts` holds the roles and targets). A second test checks the design's claim about the focus ring: every library colour clears 4.5:1 against one ring tone at every outfit hue (worst: Rust, 4.56:1).
- **Mode is `data-mode` on `<html>`, not `light-dark()`.** The tokens will be registered with `@property` for transitions (session 15), and `deriveTheme` writes plain values per mode anyway. A tiny inline script sets the mode from the system before the first paint, so there is no flash. Any element can carry `data-mode`, which lets the docs show both modes side by side. The toggle follows the system until used; saving it is `prefs.v1`'s job (session 18).
- **Storybook 11.0.3, pinned** (React + Vite builder, docs and a11y add-ons). Its peer ranges cover Vite 8, React 19 and TypeScript 6. Telemetry is off. It is built into `dist/storybook`, so every deploy publishes it at `/suittheday/storybook/`.
- **Axe on every story runs through Playwright**, not a new test runner. `tests/e2e/storybook.spec.ts` reads Storybook's `index.json` and runs axe on every story and docs page in both modes; stories tagged `phone` run at 390 px. This needs no new dependency (`@axe-core/playwright` was already here), and new stories are covered automatically. It found two real issues on its first run: the Lookbook button's name didn't contain its visible text (SC 2.5.3), and Storybook's docs styles overrode the theme colours in the token table.
- **CSS Modules get exact types.** Vite types a CSS Module as an index signature, which `noPropertyAccessFromIndexSignature` rejects and which accepts misspelt class names. `scripts/css-module-types.ts` writes a `.module.d.css.ts` per module (TypeScript's `allowArbitraryExtensions`); `pnpm typecheck` fails if one is stale, and `pnpm css-types` refreshes them. No dependency.
- **esbuild's install script is denied.** Storybook brings esbuild; its script only checks the binary, which arrives through its platform package anyway.
- **The shell follows the boards:** the top bar (72 px; 60 px on phones, where the shortcuts button goes and the Lookbook count becomes a badge) and the step frame (progress, question, Back and Continue; Continue is `aria-disabled` until answered; on phones the footer sticks to the bottom). The step question (56 px, 34 on phones) is not on the type board; it comes from the flow boards and is added to the scale as `--type-question`.

**2026-12-10 · Session 12: the three steps, the garment combobox, the swatch picker, step-3 conflicts.**
- **State is one pure reducer** (`src/state/answers.ts`) plus `stepView`, which derives everything a step shows: progress, whether Continue works, its label, the note beside it, and step 3's conflicts and flagged rows. The rules for moving on are unit-tested without a browser.
- **Your own colour stays when the garment changes** (differs from the prototype, which dropped it unless its paired colour was sold for the new garment). It is the colour of the thing you own, so changing "Casual shirt" to "Formal shirt" shouldn't lose it. A library colour still carries over only if the new garment is sold in it.
- **Radio cards are native radios inside labels**, not `button role="radio"` as in the prototype. Arrow keys, one tab stop and the semantics come from the browser.
- **Conflicts (`src/engine/conflicts.ts`)** use the same piece ranges as the engine (a colour can narrow a garment's range) and `FORMALITY_GAP_MAX` from the gates, so step 3 and ranking can't disagree. A pair conflict names the more casual piece first; then each piece outside the event's window gets its own sentence. They apply on the find path only; the check path reports problems in its verdict.
- **Swatch guard outlines** (`src/theme/guard.ts`): a fill below 3:1 against its ground gets a 1.5 px inset outline in its own hue, with lightness solved for 3.1:1 (CLAUDE.md §8.2 step 3), here against the picker's raised surface and the rows' field colour.
- **Continue on the last step does nothing yet.** The results screen is session 13. The theme from the chosen pieces needs `deriveTheme` (sessions 10 and 15), and the suit-split Undo toast is session 14 (the reducer's `restore` is ready for it).
- **A step change that removed the focused control** ("Change the event") moves focus to the new question, so keyboard and screen-reader users carry on from there.

**2026-12-10 · Session 7b: ranking speed.**
- **Measured on one machine, then and now.** `BENCH=1 pnpm exec vitest run enumerate.bench` prints the median of five runs for eight requests. Session 7's code on this machine: 280–375 ms with a top, bottom or jacket chosen, about 1.3 s with shoes chosen. Now: 70–100 ms and 90–110 ms (Node), and 60–90 ms warm in desktop Chrome, in a worker or on the main thread.
- **The clothing rules are folds of their pairs** (`Rule.pairFold`). Restraint, N10, R3, R6a, R12, R13, three accents, tonal and the white-shirt canon each depend on the layer, top and bottom only through their three pairs. Each pair gives a few flag bits, and the rule's value depends only on the OR of the three words. "Every pair passes" becomes "no pair fails", a spread becomes its widest pair, and a suit's layer-bottom pair is skipped where a rule counts garments. The enumerator tables the words per pair and evaluates each distinct combination of words once. The rules' own `evaluate` uses the same fold, so there is still one definition. `pairFold.test.ts` keeps the definitions as they were before 7b and checks the folds against them on 20,000 random outfits per rule (suits, no layer, every context).
- **Two-garment vetoes are pair conditions.** Six of the ten vetoes name two garments; they go into the pair tables (a pair is out when the two pieces between them match both refs). The four three-garment vetoes stay as bitmasks, and each shoe checks only the vetoes it could complete.
- **The business-formal canon is a condition per piece** (`EveryPiece`): a suit, a white or light-blue dress shirt, a navy, charcoal or mid-grey bottom, smooth black or dark-brown shoes, at level 5. It read every slot and the level, so it was the one rule that ran on every outfit. Now each candidate carries a bit per slot.
- **Groups that read at most two clothing slots are summed into the pair tables up front,** with the per-piece scores, and a failing gate clears the pair from the compatibility table. They read no level, so they are evaluated with a placeholder level rather than working one out; the reads fuzz test is what makes that safe.
- **Per-outfit groups are merged** while the merged table stays under 2^17 keys: three lookups per outfit instead of eight.
- **The sort is lazy.** Outfits are bucketed into classes of equal score by a counting sort (one map lookup per outfit). A class is put in tie-break order only when a rank in it is first read, so most of the list is never tie-broken.
- **Tried and dropped,** because they measured no faster: computing the facts lazily (getters cost more than the level they skip); compact id tables for the rule groups (memory was not the bottleneck); an open-addressing hash in place of the sort's map.
- **The phone budget is not proven yet.** There is no worker until session 9, so the proxy is Chromium's CPU throttling at 4× (Lighthouse's mobile setting). Throttling doesn't reach dedicated workers, so the proxy runs on the main thread: 250–290 ms with a top, bottom or jacket chosen, and about 350 ms with shoes chosen. That meets the 300 ms budget except with chosen shoes, which miss by about 15%. The real measurement, on a mid-range phone through the worker, moves to session 9. If the shoe case still misses there, the next step is to warm the worker at start-up (the first run is about 20% slower than the rest), and then to look at the per-outfit level lookup.

**2026-12-10 · Session 8: strategies, explanations, the first screen, See all, swaps, empty results.**
- **Strategies take the specific names first** (owner decision). The order in `styling-rules.md` put the three contrast bands before High-Low, Denim Anchor and Colour Pop. Since every outfit has a band, those three could never be reached. The order is now: Business Classic (the N2 template holds), Smart Casual High-Low (the R14 whitelist holds), Denim Anchor (a denim bottom under a neutral top), Colour Pop (exactly one accent among the clothing, the rest neutral), then High Contrast, Balanced Neutrals and Soft Contrast by the top against the bottom. A Soft outfit that is also Tonal (R4) is named by its family: Tonal Grey when every piece of clothing is achromatic, Tonal Navy when every chromatic piece is in the blue shopper family, otherwise Tonal Earth. A Tonal outfit that isn't Soft keeps its band's name, as R2 says.
- **Navy with jeans is always Denim Anchor**, because navy is a neutral. Tonal Navy needs a bottom that isn't denim.
- **The reason is one sentence from the strategy's template; the best positive term's note is a separate field.** The plan was to append the note to the sentence. But the notes are full sentences with their own colons ("Classic pairing: …"), and joined they ran to two colons and forty words. `explain` now returns `reason` (the template, naming pieces by library colour and plain garment name) and `note` (the top positive term's note, unchanged). The strategies named after a canon pair (Business Classic, High-Low) don't repeat it as the note.
- **No "bolder" or "softer" labels on alternatives.** The prototype's sample data carries them but never shows them, so nothing is built for them.
- **Names in sentences keep the capitals garments need** ("navy T-shirt", "black leather Chelsea boots"), and shoes are named in the plural where a sentence says "are". This fixed two notes that read "The tan open formal lace-up are too light".
- **A suit counts as one piece for variety**, as in the editor: two outfits that differ only in suit colour are one slot apart, not two.
- **The first screen scans at most 2,000 ranks for variety**, then fills by rank. Diversifying took about 1.4 ms in the cases measured. The cap only bounds the worst case. See all still reaches every outfit.
- **See all filters with a contrast table, not by resolving outfits.** Resolving every rank of a 414k list took about 530 ms. The list's new `band(rank)` reads a top × bottom table instead, and `nextInBand` skips whole score classes that hold no outfit in the band, so the lazy tie-break never sorts them. A filtered page takes the next 20 in the band, then finds where the next page starts. That way "Show 20 more" appears only when there is more. Measured on four large lists: the smallest band is about 19% of its list, and a first filtered page takes 1–3 ms.
- **Swaps hold every other slot as it is on stage.** The swapped slot keeps the garment the user chose, in any colour, or is left open. A test checks that each swap list equals the full ranking filtered to the held slots, in the same order. A suit is one row: with a suit on stage, the suit row offers the other suits (top and shoes held), and there is no bottom row.
- **Empty results** name the gate beyond formality that removed the most combinations, since formality is step 3's job. Every gate a combination fails is credited, so a gate isn't hidden where formality also fails. They are counted over the combinations whose free pieces fit the event. Past 100,000 they are sampled at k × a large prime mod the space's size, deterministic and distinct, because an even stride would skip every other shoe. They also name one choice to loosen: per chosen slot, its colour if that is enough, otherwise the piece; then the slot that brings back the most outfits. Loosening a whole piece always brings back at least as many as its colour, so "most" alone would never suggest the smaller change. About 125 ms for a two-piece dead end on desktop.

**2026-12-10 · Session 9: links, the check verdict, whole outfits, the worker.**
- **Links follow §10 exactly.** They carry the answers and the outfit on stage, not a seed, decoded with Zod. A link that can't be read opens the start, with `ok: false` so the app can say so; it never throws (a property test feeds it random strings). An own colour travels as its sRGB code and is decoded without rounding: rounding to three decimals moved some codes one step, so a re-shared link drifted. A property test round-trips 20,000 random codes exactly. The pins say which pieces were chosen, so a link restores step 3 as well as the outfit; check links must have every piece chosen with its colour, find links at least one, whole-outfit links none. A link made on step 3 keeps the pieces chosen so far in `c` (`c=top:ocbd.optic-white~footwear:derby`; a colour only where one was chosen), so reopening it doesn't lose them; `c` beside `o` is a broken link. A query with none of the app's keys (a tracking tag such as `utm_source` on a plain visit) is a fresh start, not a broken link.
- **The check verdict lists every failing gate, then every penalty of 1 or more** (`LARGE_PENALTY`), worst first, each with its evidence tier and sources. Smaller penalties (a rare colour, half a step from the event) only rank. The sources come from `src/engine/sources.ts`, copied from each rule's section of `styling-rules.md`; a test checks every name appears in that section, which caught one rule citing a source from a neighbouring section. Formality rules use the design's line: "From SuitTheDay's formality ranges, a heuristic rather than a published rule."
- **Fixes follow §7.10, triggered by the rule, not a colour list.** A piece outside the event becomes the nearest garment in its slot that fits the event target, in your colour if that garment is suggested in it (never a pick-only colour, D17), else its first usual colour. Black shoes become the first of tobacco, chocolate, espresso or cognac the shoe comes in, whenever R10 fires (khaki, stone, sand, olive or moss), so a fix exists for every line R10 writes. "Both changes" makes one change per slot: when both fixes land on the shoes (black Oxfords at home), it is the replacement shoe in its own colour if that clears both, else in the first of those browns that does. A suit outside the event gets no fix: replacing it means two pieces. Each fix is offered only if it re-checks clear of what it fixes and adds no new issue; a property test checks this on 400 random outfits.
- **Notes agree with plural garment names** ("The khaki shorts are too casual"), and `pieceName` uses the existing `lowerName`.
- **Whole outfits: one seed per canon pair.** Seeding with every pair of pieces that can form a canon pair meant hundreds of rankings, seconds on a phone (each two-pin ranking costs 3–11 ms, almost all of it enumeration). So each canon pair that can hold at the event gives one seed: its two most usual pieces for the event, by formality distance from the target plus the pieces' own gap (R7), then the most common colour (each garment's retail order), then catalogue order. A seed is kept only if its pair holds among its list's first 200 ranks (the quick test allows any level in the window; the real level comes from every piece). Pairs defined piece by piece (the business-formal uniform) or by named garments (high-low) search only pieces that meet them. Two pairs that pick the same pieces share one seed.
- **The seed lists are merged lazily.** Each outfit belongs to the first seed that carries it, so the merge never resolves outfits it doesn't show, and the size comes from inclusion–exclusion: the outfits two seeds share are one ranking with both seeds' pins. A test checks the merge against the lists concatenated, de-duplicated and sorted. An outfit outside every seed is still reachable by swapping any piece.
- **The worker is a pure service plus two lines of glue.** `service.ts` holds the current ranked list (lazy lists can't cross to the page) and answers with plain data: the first screen explained, a page, a slot's swaps, a check verdict, an empty-result reason. `client.ts` gives the page promises; newer results supersede older ones in flight, so a quick change never shows a stale list. A page or swaps asked of a list that newer results replaced also rejects as superseded, since it is a race, not a failure. If the worker fails to load or crashes, or the client is closed, every waiting request rejects and later ones reject at once, so nothing waits forever. Replies report the engine's own time.
- **The phone benchmark is `bench.html`**, built only with `BENCH=1`, so it never ships. It runs the benchmark cases through the real worker. Desktop Chrome, production build: one chosen piece 65–85 ms for the first screen, explanations included; whole outfits 53–75 ms the first time for an event, then 2–3 ms; the round trip adds nothing measurable.
- **Measured on the owner's phone** (a flagship), production build, through the worker, six runs per case:

  | Case | Outfits | First run | Median |
  |---|---|---|---|
  | white Oxford shirt · any | 424,101 | 182 ms | 82 ms |
  | stone chinos · any | 630,009 | 67 ms | 64 ms |
  | navy soft blazer · any | 621,067 | 131 ms | 66 ms |
  | white sneakers · any | 583,574 | 125 ms | 85 ms |
  | white sneakers · casual | 583,574 | 98 ms | 87 ms |
  | white sneakers · smart casual | 546,454 | 80 ms | 80 ms |
  | chocolate suede loafers · any | 563,442 | 121 ms | 86 ms |
  | white dress shirt · office | 198,596 | 51 ms | 31 ms |
  | whole outfit · casual | 62,177 | 63 ms | 4 ms |
  | whole outfit · smart casual | 61,662 | 68 ms | 3 ms |
  | whole outfit · any | 51,916 | 68 ms | 2 ms |

  The round trip matched the time inside the worker in every case (within 1 ms). The 4× throttling proxy (250–350 ms) was 3–4× too pessimistic; chosen shoes, the case that missed it, take 80–87 ms. The slowest number is the very first request (182 ms), which also pays for compiling the engine. A mid-range phone may be up to about twice as slow: typical runs stay well under 300 ms, but that first request could pass it. **Decision:** no more speed work on the engine; the results screen (session 13) starts the worker early and warms it with one small ranking, off the main thread. The planned fallbacks (precomputing seed pins) are dropped.

**2026-12-10 · A study guide replaces the pull requests' explanation sections (owner decision).**
The owner studies the app from the repo, not from pull request descriptions. `docs/how-it-works.md` explains the app's structure and ideas in plain language and keeps a session log: what each session built, the owner's calls, and what is worth understanding. It is updated every session. Pull requests now say only what changed and why.

**2026-12-10 · Flusser's *Dressing the Man* read directly; citations updated, no rule changed.**
The owner provided the book. Six chapters were read (colour, suit, odd jackets and trousers, dress shirt, shoes, business casual); notes with page numbers are in `docs/research_notes/Flusser, Dressing the Man/notes.md`. The findings confirm or add a source to R2, R4, R7, R10, R11, N2, N3, N5, N6, N9 and the dated "no brown in town". One tension: he backs black with navy as well as dark brown, so he doesn't support N7's small Continental penalty on navy with black at level 5; it is noted, not changed. N1 no longer cites Flusser: he presents shirt–jacket contrast as a matter of the wearer's colouring, not a rule. Apart from the khaki bonus below, no threshold, weight or evidence tier changed. In the check verdict, Flusser is now named for N6, R10, R7's light browns at business level, N3 and N5, and no longer for N1. The owner adopted one candidate: khaki odd trousers now get the same half versatility bonus as cream (N5), as Flusser's tan; every golden fixture and ranking test still passes. He declined the others for now: dark brown suits at business formal, two of three separates in one colour family, and yellow shirts (D15 stays on the stretch list). Blue shirts for most faces is complexion advice, excluded in v1.

**2026-12-11 · Session 10: the theme from the outfit, and its contrast invariant.**
`src/theme/deriveTheme.ts` rebuilds the approved design's `theme.js` test-first, with the spec's board settings (§8.2). With no piece chosen it gives exactly the first-load values in `tokens.css` (a test compares them, within ΔEOK 0.002), so the page doesn't change when the app takes over from the stylesheet.
- **The invariant is measured on what the browser gets.** Every token is gamut-mapped and rounded as written to CSS before anything is measured against it. A solved token that loses a hair of contrast to rounding steps on by 0.001 in L until it meets its aim, so every role meets its aim, not just its floor (tested for every library colour).
- **One owner for the solver.** `guard.ts` holds the lightness solver, the rounding and the block outline; the picker's swatches and `deriveTheme` share them.
- **Opposite hues that cancel out** (equal weight, 180° apart) give the neutral hue, not an angle made of float noise.
- **Text roles are solved against both page grounds** (surface and raised) and the stricter result kept, instead of first guessing which ground is harder.
- **The page nudge scans its band** in 40 steps, as the design does, instead of the binary search §8.2 named: the number of blocks under 3:1 doesn't fall one way as L moves, so a binary search could stop at the wrong place.
- **Block outlines are solved for both grounds a block appears on:** the figure panel (the design's Final tokens board measures blocks there) and the page (chips in the editor and the picker).
- **Text on the accent falls back to pure white or black.** The invariant's property test over visitors' own colours (D32) found an outfit whose most chromatic colour was a mid grey (L ≈ 0.56): the best of the design's four candidates reached 4.48:1. One of pure white and pure black always reaches about 4.58:1, so it is used when no candidate reaches 4.5:1. No library colour triggers it.
- **Coverage:** every library colour alone in every slot and every top-and-bottom pair, exhaustively; the golden outfits; 400 random whole outfits with suits; 300 random outfits with own colours. A one-off hunt of 5,000 outfits with an own colour in every slot, over the full lightness range, found nothing further. The suite was checked by planting lowered targets, which it caught.

**2026-12-11 · The repo is private during development; deploys are paused.**
The owner made the repository private. SuitTheDay began as a portfolio piece, but it may earn on its own, and the repo holds the know-how a copier would want: the research, the rules with their sources, the decisions and the plan. The live site only ever exposes the built, minified bundle (no source maps are published). On GitHub's free plan a private repo can't use GitHub Pages and its rulesets aren't enforced, and the owner chose not to pay for GitHub Pro while nobody uses the deployed site. So:
- The deploy steps in CI run only when the repository variable `DEPLOY_PAGES` is `true`; the checks still run on every PR and every push to `main` (about three minutes a run, well inside the free plan's 2,000 minutes a month).
- The live site and the published Storybook go offline, which also stops Storybook's foundations pages from explaining the theme derivation publicly.
- The rule that `main` changes only through merged pull requests now holds by practice.
- The README carries an all-rights-reserved notice.
- Hosting for launch and a possible free or cheap backend are open decisions (CLAUDE.md §15). For interviews, the plan is a public case study plus read access to the repo on request.

**2026-12-13 · Session 13: the results screen, and the calls made building it.**
The find and whole-outfit results are built from the approved design: the stage, six alternative cards, the editor and See all, ranked in the worker. Calls made along the way, each small enough to change on the owner's word:
- **The figure takes the visitor's own colours too.** §8.3 said `OutfitView` reads a `ResolvedOutfit` and nothing else, but the engine judges your own colour (D32) as its nearest library colour, and the design shows the colour you picked. So the figure also takes the own colours by slot and shows them exactly; the accessible name says "your own colour".
- **Rule tags and the Classic seal moved from session 14 to 13.** The engine already returns them, and the stage looks unfinished without them.
- **No controls that do nothing yet.** Save and Share (sessions 17–18), Swap and Style options (session 14) are left out until they work, rather than shown as dead buttons. Suggested rows in the editor have no action until Swap exists.
- **Cards show their real rank.** The first screen is diversified, so its six outfits aren't ranks 1–6. Each card shows its rank in the full list ("07 · Colour Pop"), matching the stage's line and See all; the design's sample happened to be consecutive.
- **A card's name is its visible text.** The design gave the cards and See all rows an `aria-label` that reordered their text; axe flagged it under WCAG 2.5.3 (Label in Name), since a voice-control user says what they see. The visible text is now the name.
- **A piece whose colour you left open counts as suggested in a card's name,** since its colour is the app's suggestion. The editor still marks the row as yours, as the design does.
- **"Nothing fits" has no design yet.** Step 3 catches most of it (conflicts), but the gates beyond formality can still empty the list. A plain placeholder names the one choice to loosen (`empty.ts`) with Edit answers; it needs a Claude Design pass.
- **The worker starts at step 2** and runs one small ranking (three pieces chosen) to load and warm it, so the first real request isn't a cold one (§7.12).
- **The photo figure becomes session 13b.** It swaps garment photos into `OutfitView`; the decision and its details are logged when it is built.

**2026-12-13 · Rules that name trousers count only trousers (owner decision).**
Building the results screen showed khaki shorts with a navy structured blazer and formal lace-ups as the best match for a white casual shirt at Dinner out, with the Classic seal. The shorts outfit scored exactly the same as the one with chinos (10.75), and the tie-break put shorts first by catalogue order. Two terms named trousers but checked only the bottom's colour: the canon pair "light trousers with tan or mid-brown shoes" (+4, and the seal) and N5's odd-trouser bonus (+0.5). All 22 shorts outfits in that list's top 200 got there through both. Now "trousers" excludes shorts and joggers in those two terms and in the canon pair "a navy jacket with grey trousers", which had the same slip; the source behind each speaks of trousers. The best match becomes a navy structured blazer, white Oxford, khaki chinos and tobacco lace-ups. Every golden fixture, ranking test, differential test and fuzz test still passes. The canon pairs written as "navy, grey or charcoal bottom or suit" with shoes are unchanged. Whether shorts belong with a tailored jacket at all is a separate question, being researched; today the one level of give (2026-12-09) allows it.

**2026-12-13 · Shorts are kept away from blazers and formal lace-ups (owner decision).**
Researched after the trousers fix (notes: `docs/research_notes/Shorts with tailoring/notes.md`). Two new vetoes, both labelled one school:
- **Shorts with a tailored jacket**, structured or soft. Art of Manliness: "Never wear shorts anywhere a jacket or blazer is expected"; Dappered: "all but impossible". Bruce Pask (InsideHook) allows shorts with linen, seersucker or madras jackets. The catalogue has none of those, and the owner chose the traditional position for both blazers over keeping the soft blazer as Pask's nearest equivalent.
- **Shorts with the open formal lace-up (Derby)**, alongside the existing Oxford veto. Real Men Real Style: "Generally, dress shoes are considered too formal to pair with shorts"; loafers stay allowed, endorsed by it and Art of Manliness.
Step 3 doesn't flag these pairs (its conflicts are formality only), so choosing shorts with a blazer gives an empty result that names the piece to drop.

**2026-12-13 · Session 14: swaps, Style options, suit release and the check result, and the calls made building them.**
Built from the approved design's boards (states v2, phone v2). Calls made along the way, each small enough to change on the owner's word:
- **A swap shows the engine's own explanation.** The prototype, which had no real data, replaced the reason after a swap with "With your swap. Everything in that list already fits…". The engine ranks the swapped outfit like any other, so the stage shows its real strategy, reason, tags and Classic seal; the rank line keeps the outfit's place and adds "· WITH YOUR SWAP", as designed.
- **Show all lists every option in the same dropdown,** scrolling past about ten rows; on phones the sheet grows. The prototype ended in a toast saying the sample stops there.
- **Style options live with the answers** (`Answers.style`), so changing one re-ranks in place like the event. They are preferences: Start over keeps them. They reach the engine only when they differ from the defaults, so a default request and its cache are unchanged. Share links already carried them (`sh`, `tm`); the link code now reads them from the answers instead of a separate field.
- **Toasts stay until dismissed or replaced,** as in the prototype: no time limit to beat (WCAG 2.2.1). A toast belongs to the screen it was raised on. On phones it sits above the steps' sticky Back and Continue, so it never covers the focused button (2.4.11).
- **Undo after a suit release** puts focus back on "Wear separate trousers".
- **Check titles.** The design gives each check a short title above the engine's sentence, but only two examples ("The crew-neck tee is more casual than Dinner out", "Black shoes with khaki"). Every other rule now has a plain title written from its own note (`ISSUE_TITLE` in `state/results.ts`), for the owner to review.
- **The verdict's reason is only as specific as it can be true.** The design's "The colours sit well together. Two things pull against Dinner out; a small change below fixes them." appears only when every issue is about formality and the fixes clear them all. Otherwise it says what the fixes cover ("A small change below fixes one of them.") or that none does.
- **A fix changes your answers** (the pieces it brings become yours, as the design's *check passing after a fix* shows), and the check re-runs at once. "Back to what you had" restores the pieces from before the first fix. Focus goes to the new verdict, since the card used is gone; changing the event leaves focus on the select.
- **The results page was 96 px narrower than the design at 1440.** The design's 1,344 px maximum is the content, with the gutters outside it; session 13 counted the gutters inside. Fixed for both result screens.
- **Found, not changed:** with two pieces outside the event (joggers and running shoes at the office), the engine offers one fix, for the joggers, labelled "Fixes the formality", though the running shoes still break the same rule. Each formality fix is re-checked for its own piece only, and no fix for the shoes was found, so there is no "Both changes" card. An engine question for a later session.

**2026-12-14 · The repo is public again, and deploys are back on (owner decision).**
Reverses 2026-12-11. The owner chose the original plan, a public showcase, over guarding the know-how for a possible business: the idea is better served shown than hidden, and a copycat would be dealt with if one appears. The deploy steps no longer wait for `DEPLOY_PAGES`; every push to `main` deploys again, and the ruleset is enforced now that the repo is public. Hosting for launch is settled: GitHub Pages. The all-rights-reserved notice in the README stays.

**2026-12-14 · Session 14c: everything on the results changes in place (owner decision).**
The owner tried the app and found that Change, Add on the check path and Edit answers all went back to step 3: unexpected, and not clean, when the editor already shows every field. This overrides the approved design, which sent Change back to step 3 with that piece open.
- **Change on a piece of yours opens step 3's own fields under its row:** the garment list and the colour button, with the colour picker open (a popover on desktop, a sheet on phones). Each change re-ranks, or re-checks, in place. The fields sit under the row, not in a floating panel, because a garment list inside a scrolling popover would be cut off by it. On the check path, Add on No jacket does the same for the jacket.
- **The event is the same list as the garments** (`Combobox`, generalised from the garment list): step 2's events in their groups, each with its level, and what it's for in the footer. Lists in the editor line up with the field's right edge, so they stay on the page.
- **"Edit answers" is removed; Start over takes its place** at the top of the editor. So is the `E` shortcut. The "Nothing fits" placeholder keeps its way back to step 3 until that screen is designed (14b).
- **Find needs one piece of yours,** so the only piece chosen can't be set back to "Not decided"; its list leaves that option out.
- **On the check path an edit holds only once the outfit is complete again.** A piece whose new garment isn't sold in its colour says "Choose a colour", the last verdict stays on screen meanwhile, and closing the piece unfinished puts back what you had. A suit changed for a blazer opens the trousers next. A change made by hand ends the fix chain, so "Back to what you had" no longer offers to undo it.

**2026-12-15 · Session 13b: the photo figure's engine, and the calls behind it (D35–D37).**
The outfit figure becomes recoloured garment photos instead of colour blocks. This reverses "no garment artwork in v1" (§1, §3): the owner compared the colour blocks, three AI-drawn illustrations (ChatGPT, Gemini, Claude) and the photo route on the same outfits, and chose the photos. The stretch plan (photo recolouring in linear light) needed a photo shoot; generated product photos replaced the shoot. This session builds and tests the engine. The screens keep the colour-block figure until the owner's design pass (see the last point).
- **The photos.** 33 grey "invisible mannequin" product photos (1664 × 2496, white background), generated with Gemini's image model in one fixed frame, so every garment lines up with every other: the 29 catalogue garments, the suit as jacket and trousers, and three variants (below). Grey, because recolouring needs only the light and shade of the cloth, never its colour.
- **The masks.** Where brightness can't separate two regions (a jacket's lining from its outer cloth, a white sole from a light upper, a shoe from its floor shadow), the owner had Gemini paint the region flat magenta on an exact copy of the photo, and the bake script reads the magenta back. Each edit was checked to keep the frame pixel-identical.
- **Recolouring** is the stretch plan's: in linear light, `pixel = colour × Y / median Y` of the garment. A pixel of median brightness shows the exact colour; folds and shadows scale it. Edge pixels borrow the brightness of the nearest inside pixel, so the white background doesn't bleed in as a light rim.
- **Baked assets.** `bake.py` (local) cuts each photo to the figure box, reduces it to 332 × 880 (twice the 440 px stage), and writes two small PNGs per garment to `public/figure/`: the brightness ratio (main region and second region) and the masks (main, second, and a third channel for the outline a top must stay inside, or a shoe's floor shadow). The ratio is stored as `code = k × ratio^(1/2.2)`, with k chosen per garment and per channel so its brightest pixel fits: a jacket's lining is up to 7.4 × the cloth's median, so one fixed k clipped the overcoat's collar. About 250–300 KB per outfit. `src/figure/assets.json` holds the sizes and, per garment, k and the per-column hem lines the rules need.
- **D35 Tucking.** The formal shirt is always tucked. The casual shirt is tucked into chinos, wool trousers, suit trousers and linen trousers, and under a hip-length jacket (owner, "Tuck it"); otherwise it is worn out, with its own untucked photo. Tees, polos and knits are never tucked. A tucked top goes inside the trousers' waistband, whose back shows through the opening (a magenta "inside" mask on every bottom, joggers and shorts included).
- **D36 Tops under jackets.** Under the hip-length jackets (both blazers, the suit jacket, the chore jacket), the T-shirt and polo use shorter photos, so they never hang below the hem. The overcoat is long enough for the originals.
- **D37 Below a short jacket** (denim jacket, bomber). The top shows below the jacket's lower edge, column by column, across the torso only (never a peek under a cuff). At the sides it shows only when it hangs at least 20 photo pixels below on average (the median over the torso's columns outside the opening); a thinner band read as a stray line. In the opening it always shows. Measured: knits hang about 30 px below the denim jacket and about 13 px below the bomber; every other top 50 or more.
- **Dark pieces get no outline on the figure (owner).** The colour-block figure outlines a block below 3:1 against its panel (§8.2 step 3, WCAG 1.4.11). The photo figure doesn't: an outline drawn round a photographed garment looks like a sticker. This is a named exception for the figure only. It holds because the figure isn't needed to understand the outfit: every piece is named in text beside it, and the figure's accessible name lists them (1.4.1). Blocks, chips and controls elsewhere keep the 3:1 rule.
- **Tested against the reference.** The reference compositor (Python, full size) and the app's (`src/figure/compose.ts`, from the baked assets) are compared on eight outfits covering every rule above: mean difference under 0.4 of a level, the 99th percentile at most 6. The remaining differences are at edges and fine texture (recolouring a reduced photo versus reducing a recoloured one).
- **Everything about how it works is public** (owner, "Explain everything"): the docs and the PR describe the photos, masks, bake and compositor. This replaces the earlier wish to keep the colouring method private.
- **The screens wait for the owner's design.** The owner is bringing design skills for the small figures (the cards and See all at about 60 px) and the swap into `OutfitView`. Until then nothing in the UI changes, and the browser loader waits with it (nothing uses it yet).
- **The design workflow changed** (owner, 2026-12-14): Claude creates the designs as Claude Design artifacts from Claude Code, and the owner reviews them on the canvas. No more prompts for the owner to paste. §1 and §12 now say so.

**2026-12-15 · D38 Variety means colour (owner decision, "Colour first").**
An Impeccable design review of the results screen found the six first-screen outfits for a white casual shirt at smart casual were one outfit six times: navy blazer, khaki, tobacco shoes, all Balanced Neutrals, differing only by cut (chinos or linen trousers, loafers or lace-ups). The rule counted a different garment as a different slot, and a shopper can't see a cut change in the figure. The approved design showed five strategies there. Two changes:
- **The first screen:** an alternative must differ from every outfit shown in the *colour* of at least two pieces, or carry a different strategy. A missing jacket still differs from any jacket. Between a suit and separates in its colour, nothing differs. For the owner's case the six now span four strategies and bring in camel, olive and grey.
- **Swap lists** lead with the best option in each colour, in rank order, then every other option in rank order (`swapOrder`). The first five shoes were five tobacco cuts; now they are tobacco, cognac, tan, snuff and espresso. Every option is still listed.
See all stays in pure rank order (§7.6).

**2026-12-16 · D39 The results screen with photos (owner, from the 13c canvas and an Impeccable review).**
The owner reviewed the results design on the canvas ("Results with photos (13c)") and a page comparing it with four variants Impeccable's review suggested, and kept all four.
- **Alternatives show the figure, not a thumbnail.** Each of the six cards shows the photo figure at 64 × 170 px beside its name, so outfits are compared by eye. The figure was 24 × 64 px, where the shoes were about 5 px.
- **The seal and the tags are text, not pills.** "The Classic Choice" is a line with a check mark; the tags read "Balanced contrast · Formality 3 of 5". With outlines they looked like buttons.
- **The editor lists pieces outside in:** Jacket, Top, Bottom, Shoes, the order the figure shows them.
- **On phones the sideways row starts at the first alternative,** not with the outfit already on the stage above it.
- **The reason says what the outfit does, then names the jacket and the event.** One sentence, in two parts: the effect ("Easy contrast", "Soft and quiet", "A crisp light-dark split", "One colour") and the detail ("an optic white casual shirt a step lighter than the khaki chinos, under a navy structured blazer"). The screen puts the event between them: "Easy contrast for dinner out: …". Each event has a phrase for it ("for a job interview", "as a wedding guest", "at home"); "No particular event" has none. The sentence uses only what the engine already knows: the strategy, the pieces, which of top and bottom is lighter, and the event. Before, three of the six alternatives for a white shirt read the same sentence word for word, because it compared only the top and the bottom.
- **Impeccable stays as a review step only** (owner, "Keep, review only"). Its critique runs on each design before it is handed over; findings that survive checking against the code and the approved design are passed on. It never designs. No hooks; telemetry off.

**2026-12-16 · Session 13c: the results states, from the approved States board (owner).**
The 13c canvas also held a board of states the first results build left out or got wrong. All built as drawn:
- **Start over can be undone.** It clears every answer in one click, so it raises the toast with Undo the app already uses for the suit. §2.3 now says so.
- **The rank line after a swap tells the truth.** It read "NO. 01 OF 385,280 · WITH YOUR SWAP", claiming a rank the swapped outfit doesn't hold. It now reads "YOUR SWAP · FROM NO. 01", with "Back to No. 01" one step back.
- **A list that fails to load says so.** Swap lists and See all pages failed silently; now one sentence takes the list's place, with Try again.
- **Waiting for a re-rank.** If a change takes longer than 150 ms to rank, the photo dims, the words go quiet and the rank line says "Ranking for {event}…". Nothing moves; a quicker answer never flickers.
- **The swap list's title says what the first five are:** "5 colours · 75 options for the shoes" (D38).
- **Whole outfits title the editor "Your outfit":** nothing in it is yours yet.
- **Tablets (768–1279)** get two card columns and the editor across the width in two columns, instead of a 420 px editor stranded under the cards.
- **Save to Lookbook and Share** are on the stage in the design, but wait for sessions 17 and 18 rather than ship as buttons that do nothing.

**2026-12-16 · D40 Vary what you see (owner, "Vary what's seen").**
The owner opened the office, drinks and weekend results and saw a navy blazer over grey trousers six times, told apart only by the shirt and the shoes. D38 counted any two colour changes, and under a jacket the shirt is a strip down the middle and the shoes are small, so the six looked like copies. The ranking itself favours a navy jacket and grey trousers: they hold two canon pairs (+8), and several terms (dark over light, the grey odd trouser, N10) only a jacket can earn, so the first outfit without a jacket ranks about 1,200th at business casual, 2,150th at smart casual and 2,900th at casual. The owner chose to change what the first screen picks, not the weights:
- **An alternative must differ in what you see:** the jacket's colour; or, between two jackets of one colour, the trousers' colour; or, without a jacket, the top's or the trousers' colour. A jacket against none always differs; two suits differ only by colour. A cut change still doesn't count (D38).
- **No jacket colour more than twice** among the six.
- **A mix:** where the list holds outfits with and without a jacket, at least two of each. Outfits without one are looked for further down the list (five times the 2,000-rank scan), since the scoring keeps them low. That search is skipped when your own jacket is fixed.
- **Relaxed step by step** when a list can't give that much: first the mix, then the jacket repeats, then back to D38's test, then by rank.
Results for whole outfits: business casual shows olive, navy, camel and tobacco jackets and two without; casual shows navy twice, mid-grey, charcoal and two without. Business formal and Any come out the same way. Lounge already varied.
- **Not fixed here:** which looks an event leans towards. The ranking still puts a tailored jacket first for drinks and the weekend; the owner chose to research each event (what people really wear to it) before changing the ranking, and to add questions to the start (jacket or not, a look, colours you like or avoid, the weather). See the next entries once that research is in.

**2026-12-16 · Two paths, more questions, events researched (owner; not built yet).**
The owner found the three-path start confused: "find what goes with something I own" is a case of "suggest me an outfit", and an event alone is too little to suggest from.
- **Two paths:** *Build me an outfit* (the event, then the look you want, then optionally the pieces you own) and *Check my outfit*, as today. The find path becomes build with pieces you own.
- **Build asks more:** a jacket or not; a look (to be defined with the research); colours you like or avoid; the weather, once researched.
- **Each event is researched on its own,** so the twelve rank differently. Today they share five formality levels, so office and party, dinner and drinks, give the same lists. No leaning goes into the engine without a source in `styling-rules.md`.
- **The whole design is reimagined** after these are settled, on the canvas first. §1, §2 and §8.4 change when that design is approved.

**2026-12-16 · D41 Events, looks and weather from research (owner; not built yet).**
The research "Menswear events weather and looks" (`docs/reports/`) found a tailored jacket belongs at the top at four events (job interview, client meeting, wedding guest, evening party), is one equal answer at the everyday office, and should rank low or not appear at the other seven. Suits are 3% of US work dress (Gallup 2023) and 8% of UK men's (YouGov 2023). The engine puts a navy blazer first everywhere because its classic-pair bonus (+8) ignores the event. The owner chose:
- **A lean table and a scoped canon.** The five formality levels stay as gates. Each garment gets a lean per event (leads, leans in, neutral, leans out, never) as a score term. The classic-pair bonus counts only at events where its garments belong. Weights are tuned with new ranking tests per event, and every lean enters `styling-rules.md` labelled Heuristic with its sources.
- **The first screen's jacket mix follows the event,** replacing D40's "two with, two without": each event has its own number of tailored jackets among the six (the report's table, for example interview 5–6, office 2–3, drinks 0–1, at home 0).
- **Two questions for the look and colour:** "Which look feels most like you?" (Classic, Smart-casual, Preppy, Rugged, Minimal, Relaxed, No preference), then "How do you like colour?" (Mostly neutrals, Earthy and soft, One colour family, One pop of colour, No preference), and "Any colours you'd rather not wear?" by colour family. They nudge; the event wins a conflict.
- **No shoes at home:** footwear may be "none" for At home only, like the jacket. The photo figure needs a shoeless render.
The report's other open decisions (wedding window, weather bands and filters, suede in rain, naming the weather question apart from Temperature-matched, black at interviews and weddings, missing garments) are still open.

**2026-12-16 · D42 The open decisions, settled (owner; not built yet).**
The owner went through every open decision: the rest of the events research (D41), and the older ones in CLAUDE.md §15.
- **Weather** is its own question, "Weather": Hot (24 °C and up), Mild (16–23), Cool (8–15), Cold (under 8), each label in °C and °F, plus a Rain toggle. It defaults to "Any weather", so nothing changes unless it is answered. The cutoffs are ours (Heuristic); no authority publishes bands. The style option "Temperature-matched" (warm and cool colours) gets a new name so the two aren't confused.
- **Only three weather rules remove garments:** shorts when Cool or Cold, linen trousers when Cold, an overcoat when Hot. Everything else nudges, with a one-line reason.
- **Rain:** suede shoes and leather soles rank a little lower. The reason for suede says the sources disagree (Crockett & Jones and Permanent Style against Clarks and others).
- **Weddings ask "day or evening"**, a question shown only for Wedding guest. By day, lighter suits and brown shoes lean in; by evening, darker suits and black shoes (consensus).
- **The wedding range widens to 3–5**, so linen trousers and lighter separates can appear, mainly when Hot. A suit still leads.
- **The jacket question stays:** Jacket, No jacket, or Either (the default, which follows the event's target).
- **Colours: avoid only.** "Any colours you'd rather not wear?" by the eight colour families, default None. No "likes" question: the colour-approach question covers it.
- **One look,** or No preference.
- **Black at interviews and weddings: no extra rule.** Black suits and blazers are already never suggested (D17); one the visitor picks is scored like any dark neutral.
- **Two new garments in v1: a leather jacket and a roll-neck,** the two that do most for drinks, dinner and the evening party. Each needs retail colour research, rules, and a grey photo with masks, baked for the figure. They leave the Stretch list.
- **The outer slot stays in Stretch.** When Cold, the overcoat ranks up as the single layer.
- **No age or region input in v1.** The rules follow the UK and US consensus.
- **No backend in v1.** The engine stays in the browser, links encode everything, the Lookbook stays in LocalStorage. Revisit after launch.
- **The domain is decided at launch** (session 22); the card keeps its placeholder until then.
- **The owner will read the key blocked sources** in a browser, from a list of ten with what to check on each. Until then they stay "excerpt, unverified".
- **"Nothing fits" (14b) is designed inside the redesign,** with the two-path flow and the new questions, rather than in the current design.

**2026-12-16 · D43 Interleave the redesign with the engine work (owner).**
The D41/D42 engine work (per-event leans, scoped canon, the new questions, the two new garments) and the redesign run side by side: design rounds on the canvas happen between engine sessions instead of waiting for all the engine work to finish. No UI is built until its design is approved.
- *Why:* the engine work alone is 7–10 sessions; waiting for it would leave the app looking unchanged for weeks, and the owner's main complaint is the interface.
- *First round (2026-12-17):* research report "SuitTheDay product and UX direction" (`docs/reports/`), a design brief, and three end-to-end concepts on the redesign canvas for the owner to choose between.

**2026-12-17 · D44 Redesign direction: "Dress him" (owner).**
Of the three concepts on the redesign canvas, the owner chose C: the photo figure is the interface. The visitor puts pieces on him (tap a piece, pick its colour); with some pieces on he finishes the outfit, and with all four on he gives a verdict with the note pinned to the piece it is about. Its screens are now designed one at a time, in variants, before any build.
- *Why:* the most direct answer to "unclear purpose": an undressed figure with four places to tap needs no instructions.
- *Carried with it:* the brief's principles (every answer carries its reason; steer, never roll dice; name everything), and the accessibility bar: every spot on the figure has an equivalent in a plain list, reachable by keyboard and screen reader.


**2026-12-18 · D45 One path: "Suggest an outfit" (owner).**
The three paths (find what goes, whole outfit, check) become one: suggest an outfit. Every path ended the same way, with the engine ranking outfits, so splitting them only made the visitor choose a mode first. The owner also found the "Dress him" editor's per-piece states ("his" and "yours", "I own these" and "He picks") confusing. So inputs are now always the visitor's and outputs always the app's, and no piece has a toggle.
- **Landing:** E4 from the redesign canvas. A dressed figure shows the engine's real pick for an example event, with its reason. Its main button, "Suggest an outfit", starts the flow. A quieter "Check what I'm wearing" link opens the same flow with "Wearing" open.
- **Two stages before the first outfit:**
  1. "Where are you going?" (required, one tap). The twelve events plus "No particular event". Wedding guest adds "Day or evening?", default "Not sure".
  2. "Anything else?" One optional page whose defaults change nothing, with "Suggest an outfit" always in reach. The rows are: wearing something already (at most one piece per slot), jacket (Either, Jacket, No jacket), weather (four bands plus rain), look (D41's six, or No preference), colour approach (D41's four, or No preference), and colours to avoid (the eight families, default None).
- **Check is no longer a path.** With all four pieces worn there is nothing left to suggest, so the result is a verdict, the reasons for and against, and the smallest fix. "What goes with my ___" is one worn piece.
- **The result:** the figure, the strategy name, the reason, and "Why this works" one level down. A summary line ("For drinks · Rugged · no greens · Change") returns to stage 2 with every answer kept. Each piece has a tab. A worn piece reads "You're wearing this" and offers Change; any other piece shows the ranked list for its slot, with "Put on". The six alternatives and See all stay reachable. "Nothing fits" names the choice whose release brings back the most outfits.
- **Carried from the editor rounds (canvas, 17 Dec):** garments as wrapping chips with one line under them for the chosen garment's plain name, precise term and tell; colours as compact rows (usual, then less common), with search; a tab per piece.
- **Not asked, on purpose:** likes (look and colour cover them, D42), age and region (D42), and preferred garment kinds (look steers them).
- *Replaces:* D42's two-path flow and the three-step start (§2.1), and D44's interaction (putting pieces on an undressed figure). D44's look and principles stay: the figure is the hero, every answer carries its reason, everything is named.
- *Why:* "Suggest me an outfit" is one sentence anyone understands. The research (`docs/reports/SuitTheDay product and UX direction.md`) found that people want an answer before they invest effort, and the D42 defaults already make every preference optional.

**2026-12-18 · D46 Fewer, plainer choices before the outfit (owner).**
The owner asked for less to read and decide on every screen ("hot is hot, cold is cold"). Stage 2 of "Suggest an outfit" (D45) is now "How do you like it?", six one-line rows, each with its default selected:
- **Already wearing:** Add a piece.
- **Jacket:** Either, Jacket, No jacket.
- **Weather:** Any, Hot, Mild, Cold, Rainy. One choice, no temperature ranges on screen, and no separate rain switch. For the engine, D42's four bands become three: Hot is 24 °C and up (the overcoat drops out), Mild is 16–23 °C, and Cold is under 16 °C (shorts and linen trousers drop out, covering D42's Cool and Cold). Rainy keeps D42's small penalty for suede and leather soles, with no temperature.
- **Look:** Any, Classic, Smart-casual, Rugged, Minimal, Relaxed. Preppy merges into Classic, the merge the events report said loses least.
- **Colour:** Any, Neutrals, Earthy, A pop of colour. "One colour family" (tonal) is dropped as a choice; tonal outfits still rank on their own merit.
- **Avoid:** None, or any of Browns, Greens, Reds and pinks, Yellows, Purples. Whites, greys and blues are not offered: avoiding them would strip out the basics (white shirts, grey trousers, navy) and leave almost nothing to suggest.
- **No help lines under the rows, and "Any" for every default.** The steps read "1 Where · 2 How". Back is an icon beside the title.
- *Replaces:* D41's six looks and four colour approaches, and D42's weather bands, rain toggle and eight avoid families. Each new choice maps onto the research's rules as described above.

**2026-12-18 · D47 One main path and two tools (owner).**
D45 folded every job into one path, with your own pieces added on stage 2. On the canvas the owner found that row wrong for the main flow, and chose a clear hierarchy instead:
- **Suggest an outfit (the main path):** Where, then How (D46's rows without "Already wearing"), then his outfit. It takes none of the visitor's pieces: only the event and their preferences.
- **Complete my outfit (a tool):** the pieces you have (one to three, through the piece picker drawn as P1: piece, then garment chips with the tell line, then colour), then Where, then How; he fills in the rest around them.
- **Check my outfit (a tool):** everything you have on, then Where; the verdict, the reasons for and against, and the smallest fix. "Check", not "Rate": it gives a verdict, not a score ("nothing to score you").
- **Changing a piece on the result:** what you touch changes and nothing else moves. Tapping a piece shows his best options for it first, then any garment and colour; the chosen piece goes on and the reason and verdict update. "Build around this" rebuilds the rest on purpose, through Complete.
- *Why:* most visitors get an outfit without choosing a mode, and those who want a tool choose one named by what it takes and gives. The engine already has all three: whole outfit, find, and check.
- *Replaces:* D45's "check is no longer a path" and the "Wearing something already?" row on stage 2.

**2026-12-18 · D48 What the redesign keeps, moves and drops (owner).**
Before the last screens are drawn, the owner settled four questions that decide which screens exist:
- **The theme still comes from the outfit, subtly.** The new calm look keeps `deriveTheme`: the page and the stage take a faint tint and the accent from his outfit, with the contrast solved as before (§8.2).
- **The Style options live on "How he judges".** Shoe school (Continental or English) and Temperature-matched move off the main flow, onto that page.
- **"How he judges" is one calm page.** His rules in plain words, each with its source and evidence tier, and the two Style options.
- **See all is dropped.** The result shows six outfits. Changing any piece reaches every other valid outfit, so nothing valid becomes unreachable.
- *Why:* fewer things on the main flow (the owner's standing rule on cognitive load), while the engineering showpieces (the derived theme, the sourced rules) stay visible.
- *Replaces:* §2 item 2's See all with its contrast filter, and §2 item 5's "Style options" under the editor.

**2026-12-18 · D49 How the new UI replaces the old (owner).**
- **Built alongside, one cutover.** The new screens are built next to the old ones, each with its stories and e2e tests, while the live site keeps the old flow. One final PR switches the app to the new flow and deletes everything the redesign made obsolete: the three steps (`StepShell`, `PathStep`, `EventStep`, `PiecesStep`, `RadioCard`, `ConflictAlert`), the dropdowns (`Combobox`, `GarmentCombobox`), the old result parts (`Alternatives`, `SeeAll`, `ResultEditor`, `PieceRow`), their stories and e2e specs, and the CLAUDE.md sections that describe them.
- **Foundations first.** Tokens, type and the shared pieces (chip, tile, card, stamp, button) are built from the canvas, with the Storybook foundation pages, before any screen.
- **The canvas fonts.** Headings move from Fraunces to Bricolage Grotesque (`@fontsource-variable/bricolage-grotesque`, self-hosted); DM Sans stays. Fraunces and IBM Plex Mono are removed at the cutover, since the new design has no italic reasons, ranks or rule tags.
- *Why:* main always works and the live site never shows half a flow; the deletion is one reviewable step; the build matches the screens the owner approved.
- *Replaces:* §4's font list (at the cutover) and §1's "build from the v2 and v2.1 pages" (the canvas is the spec from here).

**2026-12-18 · D50 The outfit card's face (owner, canvas OC11).**
- **The layout:** the card is 1080 × 1512 on a light tint of the outfit's own hue. The left column has a small "SuitTheDay" and the link above the name, the name large on two lines, then the event ("For drinks with friends") and a line with what the outfit does and its level ("Easy contrast · Smart casual"). He stands centred in that column, and a "Classic." stamp sits by his shoulder when the outfit holds a classic pair. The right column has one colour block per piece, sized by the area the piece covers, each named with its colour and garment.
- **The level is a name, not a number:** "Smart casual", not "3 of 5". The card number appears only in the link (`[your domain]/c/2421`), because a bare number means nothing to a visitor.
- **What's left off the face:** the intensity and the count of classic pairs (§8.5's other stats). Nothing on the card is decoration: the colours, the name and the level all come from the engine.
- *Why:* the owner wanted the space used well and nothing a visitor wouldn't care about. Of eleven rounds, OC11 kept OC6's balance with the brand on the left.
- *Replaces:* §8.5's "honest stats" list and its approved design reference (the old *Outfit card* page).

**2026-12-18 · D51 Preferences only narrow (agent, session 13k; for the owner to confirm in review).**
- **Jacket and colours to avoid remove outfits; they never change a score.** What is left keeps its order and score, and the default preferences give exactly today's ranking. Tests prove both.
- **A piece you wear is never removed.** A colour you chose stays even if its family is avoided. A jacket you wear, or wearing none, wins over the jacket preference.
- **Whole outfits are empty only when nothing fits.** If the preferences rule out every classic pair, the most usual top that leaves any outfit seeds the list alone. No combination stage 2 offers (D46) needs it today; it guards the weather and look preferences to come.
- **"Nothing fits" can name a preference:** the one release (the jacket back to Either, or one family allowed again) that brings back the most outfits.
- **Colour approach and look are left for their own session.** They lean the ranking rather than filter it, so each needs a weight checked by ranking tests, in `docs/styling-rules.md`.
- *Why:* a filter that keeps the order can be proven exact against the full ranking, and it keeps the engine's existing guarantees.

**2026-12-18 · D52 No colours of your own (owner).**
- **"Can't find your colour?" is dropped from the redesign.** For a piece you own, every one of the 50 library colours is already reachable: the usual colours, the less common ones, then "N more" lists the rest (D31), and search finds any colour by its name, a shop's name or an alias (D33). The picker's link reads only "N more".
- **What it loses is small.** The engine never judged a custom colour on its own: it paired it with the nearest library colour (D32), so the suggestions were the same as picking that colour. A custom colour only changed how it looked on the figure, plus a "rough match" warning for colours far from all 50. Someone with purple chinos now picks the nearest library colour.
- **The ten shop colours left out (D15, D26)** stay on the Stretch list, to be added with their own research if visitors need them.
- **Removed at the cutover (D49):** the chooser, `pairColor` and `ROUGH_PAIRING`, the custom `ColorRef`, own colours in links (§10), in the figure and in the theme's property tests, and their stories. Old links with an own colour still open, decoded to the colour it was paired with.
- *Why:* the owner wanted to see the library first. Fifty researched colours cover real menswear well, and a whole chooser for a different look on the figure isn't worth its weight on the screen. The canvas has the reference board (LIB) and the chooser's rounds (YC1–YC5) for the record.
- *Replaces:* D30 and D32 (which replaced D30).

**2026-12-18 · D53 Every colour in one list (owner, canvas MC1).**
- **The picker shows all of a garment's colours in one list that scrolls inside its row:** usual, then less common, then not usual ("Not usual for chinos · yours might be"), each named under its swatch. For chinos that is 7, 21 and 22. Search stays above the list.
- **No "N more" link.** D31's "Show N more colours" and D52's "N more" become the third group of the same list, so nothing is hidden behind a click.
- *Why:* the owner compared it with tabs (MC2) and with unnamed dots (MC3). Dots hide the names, which a phone can't hover to read. Between the list and the tabs, the owner chose the list.
- *Replaces:* the "N more" link of D31 and D52. The colours on offer are unchanged.

**2026-12-19 · D54 The foundations and dark mode (owner, canvas FD1–FD5 and DK1).**
- **Type (FD1).** Bricolage Grotesque at 800 for display: 56, 34 and 26 px. DM Sans at 400, 500 and 600 for everything else: lead 18, body 16, interface 15, small 14, meta 13, label 12 (capitals, spaced) and fine 12. The boards' half sizes (14.5, 13.5, 11.5) round to the nearest step. The outfit card keeps its own sizes (D50).
- **Colour (FD2).** Four roles come from the outfit: the page, the card (raised), the stage and the accent. Everything else is fixed: ink #17181A, muted #55574F, line #ECEAE3, chip (white at 70%), note #F6F5F0, and the stamp (#F2E7CC with #5E430F). Text is no longer solved per outfit: ink reaches 15:1 and muted 6.3:1 on every page tint.
- **The stage** is the card's tint (D50): `oklch(0.905, min(0.012, 4 × surface C), hue)` in light mode. The accent is used only for the next-outfit arrow and the current dot, so it must reach 3:1 on the stage as well as the page.
- **Controls and pieces (FD3, FD4).** Every control has default, hover, pressed or on, keyboard focus and unavailable states. Focus is two 2 px rings, white inside and near-black outside, and goes around a colour's whole tile, so it never looks like the selection ring. The shared pieces: piece rows, the tell, the summary line, the saved card, steps, the stamp, the toast, the name tooltip and keys.
- **Shape (FD5).** Corners 999 (pills), 32 (stage), 24 (cards; dialogs 28), 18 (stamp; toasts 16), 12 (notes), 7 (keys). Four elevations: flat, float, toast and dialog. Space on a 4 px grid; page margins 48 px.
- **Dark mode (DK1).** The page and card keep §8.2's dark lightness (0.20, raised 0.25). The stage is a step lighter than the page, `oklch(0.255, same C, hue)`, and he is composed on it. Ink becomes paper #F7F6F1 and muted #A3A49C. The card stays light in both modes.
- *Why:* the foundations gather what the approved screens already use, so the build matches them. The owner chose the dark stage over a pale one (DK2) and none (DK3).
- *Replaces, at the cutover (D49):* §8.2's figure panel (dark on a light page, pale on a dark one) and its solved text colours, and §4's font list. Until then the new tokens sit beside the old ones.

**2026-12-19 · D55 No "he" in the app (owner).**
The boards had turned the figure into a stylist: "He picks", "How he judges", "Let him swap it". No screen introduced him, and the same word also meant the mannequin. The owner asked who "he" was, then removed him: no character watches over the visitor.
- **The app speaks as "we",** meaning SuitTheDay: "We’ll pick this", "Swap it for me", "Our pick, once the top works", "Everything else: our call", "We swapped your navy T-shirt for an ecru casual shirt."
- **The rules page is "How outfits are judged".**
- **The piece already on the figure** is marked "In this outfit" in a list of options, not "On him".
- **In code and docs,** the mannequin is "the figure" and the ranking is "the engine" or "the app".
- The approved boards carry the new wording. Rejected boards and earlier entries in this log keep the old, as history.
- *Replaces:* the wording, not the layout, of D44, D47, D48 and D54.

**2026-12-20 · D56 The light and dark switch sits in the header (owner).** The approved boards had none, though §2.9 asks for a toggle. It is a plain line icon after Saved on every screen: a moon in light, a sun in dark (canvas L4, DK1). The page follows the device's setting until it is used. Over a keyboard shortcut alone, which phones can't use and few people would find, and over no switch at all.

**2026-12-20 · D57 No references to alcohol (owner).** The owner doesn't align with alcohol, morally and religiously, and doesn't want the app to point to it or cater to it.
- **"Drinks with friends" is now "Meeting friends"** (id `friends`, "for meeting friends"), with the hint "A film, a game, a casual get-together". It keeps its level and its place in the research, where it is the "drinks" column. "Evening party" loses "Cocktails" from its hint.
- **The colour Cognac is now Saddle** (id `saddle`, same value). "Cognac", "wine" and "bordeaux" still lead to their colours when a visitor types them or an old link holds them, but the app never shows them (`SEARCH_ONLY_NAMES`).
- `noAlcohol.test.ts` checks every event, colour and garment name, and the event texts.
- Sourced research and earlier entries in this log keep their words, as history.

**2026-12-20 · D58 How an event leans the ranking (session 17).** D41's per-event leans, built. The table and shares are the report's; these are the choices it left open.
- **A classic pair counts only where the event leans towards each of its garments.** D41 said "neutral or better". Tried that way, the soft blazer (neutral among friends, family and on a travel day) still brought the navy-blazer pairs and their bonus to the top. N4 and N5, which reward a jacket, follow the same rule.
- **Leans only rank.** A mild one is never a reason shown, nor held against an outfit in Check: "neutral at dinner" isn't a fault. Only a garment that is never right at the event is mentioned, with a swap.
- **What is never right is never suggested,** but stays when the visitor chose it.
- **Whole outfits also start from what leads at the event,** in any colour, because the classic pairs alone never include a T-shirt with joggers.
- **D40's mix stays** (two with a jacket, two without) wherever the event welcomes both, beside D41's share of tailored jackets. Without it, six T-shirts with jeans led meeting friends. For the same reason no trouser colour shows more than twice among outfits without a jacket.
- **"No particular event" is unchanged.** No lean applies, and a test compares the two rankings.
- **The landing's example is now the everyday office.** Its outfit is as approved (L4); the engine's first pick for meeting friends is now a T-shirt, jeans and white sneakers.

**2026-12-20 · D59 Each event's colours, and a wedding's day or evening (session 18).** The report's colour table, built, with D42's wedding decisions. These are the choices it left open.
- **The table is kept by kind of piece,** because the report is: "dark below the waist", "pastel shirts", "stone suits". It ranks, like the garment leans, and is never a reason shown.
- **A colour budget becomes how welcome one accent is:** unwelcome at an interview; only a dark one at a client meeting or on a travel day; encouraged at a relaxed workplace and with friends; leading at a party, where a dark one counts most. Elsewhere nothing changes.
- **A wedding by day** leads with a light grey suit and brown shoes, **by evening** with a navy one and black shoes. Not sure changes nothing.
- **A white, cream or ecru jacket is never suggested at a wedding,** and Check says why and offers the same jacket in another colour. The report only leans it out, but calls the rule consensus.
- **The wedding accepts levels 3–5 (D42),** so five garments needed a lean there: jeans, leather sneakers and the chore jacket are never right (the sources rule out denim, trainers and casual jackets), the polo leans out, linen trousers are neutral.
- **N1 is limited to shirts, and a white shirt always passes.** It had penalised a white shirt under a light grey suit, which Suitsupply and Proper Cloth recommend, and dark sweaters under a blazer, though its sources are about shirts.
- **Not built yet:** the family gathering's winter and summer colours, which follow the weather question.

**2026-12-20 · D60 How a look and a colour approach lean the ranking (session 19).** D46's two questions, in the engine. The looks' garments and palettes are the report's; these are the choices it left open.
- **They only rank.** No outfit is removed, so neither answer can lead to "Nothing fits". Like a mild event lean, they are never a reason shown nor an issue in Check.
- **The event wins.** Where it expects a tailored jacket (a client, an interview, a wedding, a party), it settles the jacket and trousers. The look adds only its shirt, shoes and palette there, and Earthy and Pop count only on colours the event leans towards. Tried without this, Earthy led an interview with a camel blazer, and A pop of colour met a client in a burgundy one.
- **Elsewhere a classic pair counts only in garments the look wears, and never for Rugged.** The pairs are about dress trousers, dress shoes and white sneakers. Counted there, they put grey jeans, then stone chinos, before blue denim.
- **Neutrals counts against every colour that isn't neutral,** pastels included. **Earthy** counts brown shoes too. **A pop of colour** is never a tailored jacket.
- **A look that wears no tailored jacket may show none** where the event only welcomes some, as the office and dinner do.
- **Widened by hand:** dark denim counts as navy for Classic and Minimal, khaki and stone as tan for Rugged.
- **"No preference" is unchanged,** and the tests compare the two rankings.
- **Not built yet:** the overcoat as part of Classic and Minimal, which follows the weather question.

**2026-12-20 · D61 How the weather leans the ranking (session 20).** D42's weather rules in D46's four answers, in the engine. These are the choices they left open.
- **Cold takes the colder mark** where the report's Cool and Cold differ, except chinos, which are fine down to 8 °C.
- **Hot stands for summer and Cold for winter,** for colours. The report also gave Mild summer's colours; here Mild stands for no season, because 16 °C is as often an autumn day. So Mild changes little: it holds back shorts and the overcoat.
- **The family gathering gets its two palettes** (left open in D59), and a wedding takes its daytime colours on a hot day and its evening ones on a cold one, unless the visitor says when it is.
- **The event wins.** Where it expects a tailored jacket, the weather reaches only the shirt and shoes. A journey keeps its layer in any heat. At home there is no rain, and only the top and trousers count.
- **A classic pair counts only in clothes that suit the weather,** and on a hot day never through a jacket. Otherwise a blazer led the office and dinner in the heat. Once the weather is given, grey jeans don't stand in for grey trousers: they led nearly every casual outfit in the cold.
- **The three removals work like a garment that is never right at an event (D58):** never suggested, kept when the visitor wears it, and named in Check with a swap. "Nothing fits" doesn't mention the weather: in about 75,000 combinations of event, pieces and colours to avoid, it never emptied a list on its own.
- **What the weather leans away from carries its reason** (D42), unlike a mild event lean. Suede's says the sources disagree; leather soles have their own.
- **The overcoat joins the Classic and Minimal looks when it's cold** (left open in D60).
- **"Any" is unchanged,** and so is every look and colour approach without a weather answer.

**2026-12-20 · D62 The spec describes the redesign (owner, session 21).** `CLAUDE.md` now defines v1 as the redesign: the definition of done, the screens (with their boards), the fonts and the roadmap. Until now it described the first app, with a note saying it would be rewritten screen by screen. What only the first app does is marked "(first app)" and goes at the cutover (D49). The roadmap is one ordered list of what's left, not numbered sessions.
- *Why:* the owner asked whether the older documents were current, and the definition of done wasn't.

**2026-12-20 · D63 On the result, a change we wouldn't suggest still goes on, with Check's points (Claude, session 22; for the owner's review).** "Any shoes, any colour" lets the visitor put on running shoes for a dinner. The outfit goes on, and the name and reason give way to "One thing to look at." and Check's own sentences, without the "Classic." stamp. An outfit the app could have suggested never gets them.
- *Why:* praising that outfit would contradict Check, and refusing it would break "nothing valid is ever unreachable". The words and layout are KV7's, approved for Check; the result has no board of its own for this.

**2026-12-20 · D64 The new app is online beside the first one (owner, session 23).** `next.html` deploys with the site, so friends can try the redesign before the cutover (D49). The site's own address keeps the first app. A button or link shows only once the screen it opens is built. The page asks search engines not to list it.
- *Why:* the main path works from end to end on desktop, and the owner wants to share it without waiting for the rest. At the cutover, `next.html` should send visitors on to the site's address with their answers kept, so links shared now still open.

**2026-12-20 · D65 Check works without a jacket, and a change can be undone (Claude, session 25; for the owner's review).** Check my outfit needs a top, a bottom (or a suit) and shoes. The jacket's row says "Optional". A change the verdict suggests goes on at once, the new outfit is checked again, and a toast offers Undo. A whole outfit in Complete can be handed to Check.
- *Why:* the board (KP) shows all four rows filled, but many outfits have no jacket and the engine judges them as they are. Undo is the "way back" §2 asks for, in the toast already approved (ST2).

**2026-12-20 · D66 The chosen colour is the lit cloth's, and nothing clips (owner's report; Claude, session 26).** The figure showed a piece's exact colour at the photo's median brightness. It now shows it on the lit cloth (the tone three quarters of the garment is darker than), with a little less contrast, and highlights roll off below white. The floor shadow is drawn from the shoes' outline instead of cut from the photo, and the picture is transparent around the outfit. The dressing rules (D35–D37) stay as they are.
- *Why:* the photos are lit from one side, so on a cream blazer 45 % of the cloth went past white, and navy looked bluer than its swatch. A colour is judged where the light falls on it.

**2026-12-20 · D67 The figure stands on a coloured backdrop; the page is plain (owner, session 27).** The stage takes the hue opposite the outfit's, like a photographer's paper backdrop: L 0.86, C 0.05 in light mode, L 0.80, C 0.055 in dark. Its colour fades as the outfit's hues cancel out, to a plain grey for a grey outfit. The page and its cards lose their tint and no longer change lightness. Everything on the stage uses the light mode's ink in both modes. This replaces D54's stage and DK1's dark stage; the outfit card keeps its tint (D50).
- *Why:* the owner found dark mode much weaker than light, because dark clothes stood on a dark panel and the tint was hardly visible. They chose this over a pale neutral stage and a spotlight.

**2026-12-21 · D68 How the app moves (owner asked for it across the board; Claude, session 27).** Every screen, panel and row opens and closes smoothly, and so do states, texts, stamps, toasts, the figure and the light and dark switch.
- **One movement at a time, in about a quarter of a second.** Screens and parts use the browser's View Transitions through one helper, `move()`. A new movement cuts the last one short, and a click made during one is handed on, so moving never costs the visitor a press. React's own `<ViewTransition>` was left out because it makes the next change wait for the last animation.
- **The direction says where you went** (owner). Opening a piece on the result goes further in, so its options come from the right and Back brings the list from the left. A row on Complete and Check unfolds downwards and folds back up. The questions follow one another from the right. Only what is replaced in place fades.
- **No `@property` colours.** §8.2 planned to fade every colour token. Only the backdrop and its accent change with the outfit now (D67), so those fade where they're used, and light to dark fades as one picture of the page.
- **Reduced motion** turns all of it off, and a browser without View Transitions makes the change at once.

**2026-12-21 · D69 How asks nothing until you open a question (owner, session 27).** "How do you like it?" no longer starts each row on an answer (Either, Any, None), which read differently on every row and asked to be read. Chosen from a comparison page of three ideas, beside today's version.
- **Five closed rows, nothing chosen.** Each says what it's about and what it holds ("Weather · Hot, mild, cold or rainy"). A row opens only when pressed, one at a time, and unfolds like the pieces' rows (D68).
- **An answer closes its row and shows on it,** with the disc filled and Clear beside it. Pressing the chosen answer again lets it go. Colours to avoid take several, so that row stays open until Done.
- **The answers are toggle buttons,** not radios: nothing needs choosing, and arrow keys on radios would choose, and so close the row, while moving.
- **Unchanged:** the questions, their answers and the address (D46, D51); the card beside them that says what was asked for.
- **Not chosen:** the same rows of chips with nothing selected (quicker, but every option still shows), and five pills that each open one panel (the least on screen, but unlike the app's other screens).

**2026-12-21 · D70 Every piece can be seen (owner's report; Claude, session 28).** Three changes to the figure, after black shoes and dark suits read as flat shapes, suit jackets ran into their trousers, and a light grey suit disappeared into its backdrop.
- **The backdrop is measured.** D67 took the hue opposite the outfit's mean colour and never checked the result: in 61 % of a sample of the outfits the engine can suggest, some piece stood closer to it than 0.14 in OKLab, and the worst at 0.02. Now every piece in view is measured, the shoes as much as the jacket, and the backdrop moves only as far as it must for all of them to be 0.14 clear. In the same sample 2.6 % now fall a little short (0.110 at worst): they hold pale, middling and dark pieces at once. A grey outfit gets a colour too.
- **Dark things show by the light they throw back.** A fold used to be a share of the piece's own colour, and a share of almost nothing is nothing. Dark pieces now get stronger folds and some light on top, more on leather. Their lit cloth is therefore a little lighter than their swatch, which amends D66 for dark colours only.
- **A jacket casts a shadow** on the clothes under it, so its edge shows on a suit.
- *Not chosen:* a backdrop solved for the largest piece alone (shoes get lost), an outline round dark pieces (D37's exception stands), new photos.

**2026-12-21 · D71 Saved and keyboard shortcuts move to v2 (owner, session 28).** v1 keeps what is left short: Nothing fits with How outfits are judged, Share, phones, then the cutover, accessibility, polish and launch. Everything still works by keyboard; only the single-key shortcuts and their sheet wait. Their approved designs stand (SV1, SV0, ST3).

**2026-12-21 · D72 Only the backdrop takes its colour from the outfit (owner, session 28).** The next arrow is white like the previous one, and the current dot is ink. `stage-accent` and `on-stage-accent` are gone, which amends D54 and D67. The backdrop changes together with the figure: it waits until the next outfit has been drawn, then both fade for the same time on the same curve (D68).
- *Why:* against a measured backdrop (D70) the coloured arrow looked out of place, and a backdrop that changed first looked like two separate things happening. The stage stays 470px wide: a wider one was tried and made the outfit look small, since the window's height sets the figure's size. The space right of the result comes from keeping the text to a readable width, so it stays empty.

**2026-12-21 · D73 A colour is found through its family (owner, session 28).** Replaces D53's scrolling list in the picker for a piece you own. Seven chips: Usual, White, grey, black, Blues, Browns, Greens, Reds and pinks, Yellows and purples. The picker opens on Usual, or on the family of a chosen colour that isn't usual. A search that finds several colours shows them instead, and pressing a chip clears it.
- *Why:* the list was cut off, scrolled inside a page that also scrolls, and jumped to keep the chosen colour in view. No chip holds more than 12 colours, so each shows in full in two rows and the rows below never move.
- *Given up:* "less common" and "not usual" are no longer marked while browsing. A search still says when a colour isn't usual for the garment.
- *Not chosen:* the earlier tabs (MC2), whose last tab still mixes up to 45 colours, and the usual colours with a link that unfolds all 50.

**2026-12-21 · D74 The verdict lists everything it counts in one place (owner's report; Claude, session 28).** "Three things to look at." used to put some points above the pieces and the rest on them, so the number never matched what was in one place. Now every point is in the card. What is said of the outfit as a whole has its own first row, "The whole outfit", with every piece's colour in its disc. A missing jacket is said on the jacket's row, with "Add one". The number counts the sentences shown, where it used to count rules, and one rule can speak of three pieces. This amends KV7.
- *Not chosen:* repeating the pieces' points above the card, which says everything twice.

**2026-12-21 · D75 Nothing fits blames the fewest pieces, never an answer (Claude, session 29).** The approved board (N7) shows one piece that an event rules out. In a sample of 959 random combinations of one to three pieces, about 40% have no outfit, so the other cases needed rules too:
- *Which pieces:* the fewest whose going leaves outfits. If there is a choice, the one that leaves the most.
- *Several at once:* each has its reason and its own Change, and one "Swap them for me" under the card.
- *Two that clash,* with no event to blame: "These don’t go together.", the stamp "A clash.", and the rule they break, in its own words.
- *All of them swapped:* what is left is an ordinary suggestion, with Undo.
- *What How asks is never to blame.* In 26,000 sampled outfits, no jacket preference or avoided colour emptied a list that had outfits without it. A test holds this. This drops the preference from N7's plan.
- *The events offered* are the nearest in how dressed-up they are, three at most, and only ones where none of the pieces looks out of place.

**2026-12-21 · D76 Check says the biggest problem first, and only that (owner, session 30).** A T-shirt and shorts at a client meeting used to get "Five things to look at.", starting with the shoes. The owner: the event should be the biggest thing an outfit is judged against. Check now stops at the first level that fails:
1. *The event:* pieces it rules out, or that are never worn there. "Not for a client meeting.", then "A T-shirt and shorts are too casual for a client meeting."
2. *Pieces that clash:* "These don’t go together.", with the rule they break.
3. *Details:* "One thing to look at.", as approved (KV7).
- *One voice:* levels 1 and 2 use the sentences, notes and events of Nothing fits (D75), so the two tools can't disagree. A result where a piece was swapped for one we wouldn't suggest says the same.
- *The change on offer* comes from the ranking: the best outfit that keeps every piece not at fault, preferring one with nothing left to say. The old fix took the nearest garment, which often settled only part of it. It adds a jacket only where going without one is out of place, and that is said on the jacket's row.
- *Kept:* the handle that compares yours with the change, "Put on …", "Make both changes" and Undo. "Why the rest works" waits until there are only details left.
- *Not chosen:* sorting the old list by weight, which still lists shoe colour next to shorts at a client meeting.

**2026-12-21 · D77 How outfits are judged, as built (session 31).** Built on the approved board (J2). What differs from it, and why:
- *A sixth group, Event and weather.* The rules for events, weather, looks and colour approach (D58–D61) came after the board.
- *Every rule the engine uses is on the page*, and a test fails if one is missing. Rules that say one thing and are equally agreed on share an entry, so the 61 rules and nine classic pairings read as 56 entries, eleven at most in a group. Tiers and sources are read from the engine. The tier counts are of these entries.
- *One classic pairing is marked Heuristic:* the soft blazer with jeans or chinos and leather sneakers. Its section of the rules (R14) names no source for it, so calling it Consensus would claim too much.
- *A Back button beside the title*, as on the questions: the page opens from any screen, and from "Where these rules come from" on a result.
- *The columns start at the top* instead of being centred, so choosing another group never moves the chips or the title.
- *The two options outlast a journey.* They are preferences, not answers, so they stay through home, a new outfit and either tool. They are in the address (`sh=e`, `tm=1`), the landing's too. Changing one brings back the best outfit, as a new answer does.

**2026-12-21 · D78 Share, and the outfit card as built (owner, session 32).** Built on the approved boards (SH1, OC11). The owner chose, from real cards drawn both ways:
- *The card stands on the app's backdrop colour* (D67): the hue opposite the outfit's, always the light mode's, so a card looks the same whoever makes it. This replaces D50's pale tint, which is deleted.
- *No address on the card yet.* The placeholder was `[your domain]/c/2421`. A short number can't open anything without a server to look it up, so the card number goes too. The site's address comes back with the domain, at launch.

Decided while building:
- *The link always spells out the outfit*, even the first suggestion, so it opens the same one after a rule changes. It also carries the answers, your own pieces and the two options, so whoever opens it sees the same words.
- *An outfit with something to look at has no Share button.* The screen gives it no name or reason, so a card would vouch for something the app doesn't.
- *The card is a canvas in the dialog.* The picture file is made only when Download is pressed. Saving it ahead of time made the card appear a second late, or not at all: Chrome puts that work off until the page is idle.
- *Phones* get the same dialog in one column. The device's own share sheet comes with their design.

**2026-12-21 · D79 After the owner's review of the result (owner, session 32).**
- *Share is at the top of the result*, beside where and how, in the ink pill. The owner: it's a crown jewel, and the foot of the screen hid it. It was the quiet pill below the pieces.
- *Opening a piece moves nothing.* The words start at the top, level with the figure's panel, and keep room for three lines of reason, whether or not a piece is open. The verdict starts at the same height, so the two stay alike. This replaces the centring on the boards (R3, KV7).
- *The Share dialog is two halves:* the card on its own panel, and beside it one group, with a large title, the outfit's name and event, then Copy link over Download the card. Close is in the corner. The owner picked it from three drawn over the real screen (the others: the card alone on the dimmed page, and one narrow dialog with the card on top). The web address is no longer shown, since Copy link copies it. If the browser doesn't allow that, the address takes the button's place, selected. This replaces the controls on the SH1 board.
- *How outfits are judged keeps its Back button.* The page can open from halfway through a result, and Back is the only way on the page to return to it. The title now runs over both columns on one line, with Back beside it as on the questions, so the two no longer crowd each other.
- *A silver skeleton replaces the colour blocks* (the owner's idea): an outfit's outline with light passing over it, while the outfits are ranked, while the photos load, and if they fail. It waits 0.3 seconds before it appears, so photos that are already here never flash one. The blocks and their shapes are deleted. With reduced motion the light doesn't move.

**2026-12-21 · D80 The cutover: the redesign is the site (owner, session 33).** Carries out D49, before the phone layouts instead of after them (the owner's call).
- *Why before phones:* two apps would otherwise both need to work on phones, and the site's own address would keep showing the old one.
- *Deleted:* the first app's screens, state, stories and tests; its fonts (Fraunces, IBM Plex Mono); its colour roles (panel, accent, borders, solved text, block outlines), which nothing in the redesign reads.
- *Deleted from the engine, since only the first app used it:* See all's pages and its contrast filter (D48); `conflicts`, the warnings on its third step; and `whyEmpty`, its explanation of an empty result, which `whyStuck` (D75) replaced. The ranking is the same: no rule, weight or order changed.
- *Zod is removed.* Only the first app's links used it. The redesign's reader checks each part against the catalogue and ignores what it doesn't know. v2 can bring Zod back for saved outfits.
- *Old addresses aren't kept.* `next.html` is deleted and nothing forwards from it, which replaces the note under D64: only the owner has used the site so far, so there are no shared links to protect. The code that read the first app's links is gone too.
- *The record:* the owner asked to keep the old app for comparison. Screenshots of both apps with the same answers, a working copy and the measurements are local, in `Outfit Creators/Evolution/First app/`. `d0b280d` is the last commit that holds both.
- *Until phones are designed,* the site works on a phone but has no layout made for one, which the first app had.

**2026-12-21 · D81 The phone layouts (owner, session 34).** For windows under 768 px. Drawn as a page of phones and approved there; the owner picked "Full screen" from three results and "A row of outfits" from three landings.
- *The landing* shows three real suggestions to swipe through (the office, a weekend, a wedding), each on its own backdrop. Tapping one opens that event's result, with nothing to answer first.
- *The main button sits in a bar at the bottom*, in reach of the thumb whatever is scrolled. On Where the bar arrives with what the chosen event means, and on How it says the rest is our call.
- *The result fills the screen.* The rest is in a sheet at the bottom, which is pulled up for the reason and the pieces.
- *The figure is covered while reading, and shrinks while choosing* (the owner's question, after trying the first build, where it always shrank). The details slide over the large figure, which stays still. Once a piece is being changed the whole outfit moves into view above its options: under the sheet, the trousers and shoes would be hidden while they're chosen.
- *Your pieces* are tags beside the figure, so nothing scrolls, and each opens the same kind of sheet.
- *Check and Nothing fits* put the words before the figure. The piece to change comes first in the list, and the other pieces can be opened too. In Nothing fits, the pieces that are ours to pick take one line.
- *How outfits are judged:* "Your options" folds into a row, and the groups stay at the top while the rules scroll. "What the labels mean" is a second row that wasn't on the drawing, which had left out what the evidence labels say.
- *Share* is a sheet whose main button opens the phone's own share menu with the card and the link. Where the browser can't hand over a picture, Copy link is the main button.
- *Every swipe has a button*: arrows for the outfits, the handle for the sheet, Close for Share (WCAG 2.5.1).
- *An objection to a change of yours* shows as a stamp by the figure while the options are open, since they take the place of the words.
- *Tablets* keep the desktop's parts in one column.

**2026-12-22 · D82 The accessibility audit, and Storybook as documentation (owner, session 35).** The owner asked for the audit and the Storybook polish.
- *Checked beyond axe,* on every screen at 1440 and 390 px: keyboard order and the focus ring, reflow at 320 px (SC 1.4.10), wider text spacing (SC 1.4.12), target sizes, label-in-name, headings, landmarks, titles, live regions, forced colours, and the page as a screen reader reads it.
- *Text wraps instead of ending in "…"* where it can't be read anywhere else: the rows on How and How outfits are judged (except while a row is open, so an answer never pushes its chips down), and the summary on phones, which replaces D81's single cut line. The landing's and Where's titles wrap if they must. The peek line on a phone's result stays one line: it says again what is a tap away.
- *At 320 px* the landing's two tool buttons wrap their names and the steps' joins shorten.
- *Forced colours:* buttons and the landing's tool cards draw a system-colour edge.
- *The figure is described in a sentence* ("Olive soft blazer, light blue casual shirt, … and espresso leather loafers"), like the one Check already used, instead of "Outfit: Soft blazer, Olive; …".
- *The compare line moves with a click or tap where it should go* (SC 2.5.7), as well as by dragging and the keys.
- *Storybook:* a docs page for every component (`autodocs`), an Icons page, stories of their own for Sheet, Dock and PieceFlag, Keys and SavedCard under "Coming in v2", and its order set in `main.ts`, where Storybook 11 reads it.
- *The manual pass* is the owner's, with `docs/screen-reader-pass.md`, before launch. CLAUDE.md's "VoiceOver and NVDA" becomes any of Orca, TalkBack or VoiceOver, the readers the owner has.

**2026-12-23 · D83 One private folder (owner, session 36).**
Local-only material lives in one git-ignored folder, `private/`: the source photos and the bake script, the history record, the early experiments and local research. It replaces the separate local folders used before. The bake script stays local: the app only needs its output (`public/figure/`) and the compositor (`src/figure/compose.ts`).

**2026-12-24 · D84 The app is named SuitTheDay (owner, session 36).**
It was called StyleVersed until now. The new name is used everywhere, including older entries in this log. The repository, the site's path (`/suittheday/`) and the card's file name follow it.

**2026-12-24 · D85 The stamp is earned, and casual outfits have their own word (owner, session 37).**
"Classic." on a T-shirt and jeans felt misplaced to the owner. Checking why showed that it was on 70 of the 78 outfits suggested first, because one classic pairing was enough: dark jeans with white sneakers earned it under any top.
- *Classic* now needs every piece of clothing to be in a classic pairing the outfit holds. Shoes aren't counted: they already have to pass the gates.
- *Effortless* is for two casual classics, with nothing over them: a white, ecru or cream T-shirt with blue jeans, and a white or light blue casual shirt with khaki, stone or sand chinos and brown loafers. Sources call both classic (`styling-rules.md`, "The stamp"); counting ecru and cream as white is ours.
- *The word* is the owner's: a single word that fits only casual clothes. "Timeless" and "Iconic" would fit a suit as well, and "Staple" describes one garment.
- *Nothing else moves:* the scores, the order and "Classic pairing" under "Why this works" are the same. 23 of the 78 are stamped now, 18 Classic and 5 Effortless.
- *The landing's outfit* no longer earns one, so the landing shows no stamp.

**2026-12-24 · D86 The site lives at suittheday.com (owner, session 38).**
- *Hosting stays on GitHub Pages* (free, and it deploys from CI), with DNS at the registrar. GitHub makes the certificate, so nothing else sits in between.
- *Served from the root:* Vite's `base` goes back to `/`, and Storybook is at `/storybook/`. GitHub forwards the old github.io address.
- *No address on the card,* which replaces D78's plan to add it with the domain. The owner saw it drawn beside "SuitTheDay" and preferred the name alone, which already is the address.

**2026-12-25 · D87 What a pasted link shows (owner, session 39).** When suittheday.com is pasted into a chat or a post, the preview is the landing's promise beside its outfit, large, on that outfit's backdrop (`public/link-preview.jpg`, 1200 × 630).
- *Picked from four:* the others were five events side by side, three outfit cards, and the promise with three outfits.
- *Every link shows the same picture,* a shared outfit's too. A picture per outfit needs a server to draw it when the link is read (D78).
- *No `og:url`:* some sites send people to that address instead of the one that was pasted, and a shared link has to open its own outfit.

**2026-12-25 · D88 A shirt's collar goes in front of the jacket's (owner, session 40).** The owner noticed that shirts and T-shirts were cut off in a straight line under a suit or a blazer.
- *The back of the collar is part of a jacket's inside,* behind the shirt. Four of the seven jackets already worked this way; the suit and the two blazers now do too.
- *A shirt's or polo's collar may stand above the jacket's,* as it does when worn. It is no longer trimmed to the jacket's outline at the neck.
- *A jacket's inside takes its light from the outer cloth,* not from the lining, so the collar seen above a T-shirt keeps its folds and shade.
- *The hanging loop is smoothed away* on the suit and the structured blazer. It is real, but it read as a label.

**2026-12-25 · D89 Pale clothes keep their detail, and five faults of the figure are fixed (owner's choice of the drawings; Claude, session 41).** Every garment was looked at in its lightest, middle and darkest suggested colours, beside its photo.
- **Pale clothes.** White and cream are nearly as bright as the screen goes, so everything on their lit side came out as one flat colour, and a cream blazer had no lapel. Their lit cloth now sits a touch under its colour (7% less light for white), and the photo's brighter tones share the room above it. This amends D66 for pale colours only, as D70 did for dark ones. The less room a colour has, the more of this it gets; camel and darker get none.
- **A sole runs on under the upper,** so the backdrop no longer shows as a thin line between a sneaker and its sole.
- **A desert boot's crepe sole is tan in every colour of boot.** It used to take the boot's colour. It was found in the photo by its warm tint, so no new mask was needed.
- **Below a short jacket, a T-shirt or a polo reaches the hips.** It was cut in a straight line a little short of them, with a strip of trousers beside it (D37's columns were too narrow). Beside the body it starts at the jacket's own hem, so a long sleeve never shows in the gap under the jacket's arm.
- **The blazers', the suit's and the overcoat's cuffs lose a small tooth** left by the sleeve's vent, which looked like a torn edge.
- *Not chosen:* keeping the exact colour on pale cloth and bringing back only its seams. The lit side still looked flat.
- **The Derby has a new photo.** It is leather, but the old photo had a suede surface and a sole in the shoe's colour. The owner made the new one: smooth leather and a dark sole, in the same place and size. Its mask was fitted to it.

**2026-12-25 · D90 What's on screen loads first, and what's likely next is ready (owner's list; Claude, session 42).** Measured first, on a phone-sized window with a slow connection (1.6 Mbps) and a slowed-down processor.
- *One queue for figures.* A figure nobody is looking at yet waits until everything on screen has its photos. Then those go one outfit at a time.
- *Drawn ahead:* the other five outfits once the first is up, the five options of an opened piece, and the first outfit while How is still being answered. Not when the visitor has asked their browser to save data.
- *Slow photos never leave the old outfit under the new name.* After 0.3 s the silver skeleton takes its place (D79), then the new outfit fades in.
- *The landing's first outfit starts as soon as the app's code has arrived,* before React draws the page, and the other two wait for it. *Tried and dropped:* starting it together with the code. The outfit came sooner still, but the words came 1.5 s later.
- *The photos are lossless WebP instead of PNG:* the same pixels, 1.4 MB for all of them instead of 2.2. The tests read them with `@jsquash/webp`, a new dev-only dependency (owner's yes).
- *Result:* on the slow connection the landing's first outfit takes 3.1 s, from 4.7, and the words are as quick as before. Flipping to the next outfit used to take up to 0.34 s when photos were missing; now it's always under 0.08 s.

**2026-12-25 · D91 The phone landing is a cover (owner, session 43).** On the owner's own phone, the row of three outfits looked smaller than expected. Chrome leaves 384 × 636 px there, less than the 390 × 844 it was drawn at. This replaces the landing in D81.
- *Picked from four live drawings:* the others were the outfit card filling the phone, full-height bars of colour, and a hand of outfit cards.
- *One day at a time.* The day is one large word (Office, Weekend, Wedding, Dinner, Travel) with our outfit for it standing in front, on that outfit's own backdrop, edge to edge. A swipe or an arrow turns to the next, round and round. The outfit itself opens that event's result, as before.
- *The clothes are about 30% larger:* 353 px tall on that phone instead of 267. The two tools are now text links under the main button instead of buttons in a bar, which gives the figure most of that room.
- *The big word is hidden from screen readers.* The outfit's button already says the event by its full name, with the pieces, and each turn is announced.
- *Back returns to the same day.*

**2026-12-25 · D92 On phones the figure never shrinks (owner, session 44).** Changing a piece used to shrink the outfit to about half its height, so that all of it stayed above the options (D81). That made the piece being changed the hardest to see. This replaces that part of D81.
- *It keeps its size and slides* until the middle of the piece is in the middle of what shows above the options. For a jacket or a top, the shoulders stay near the top of the screen; for shoes, the feet stand above the sheet.
- *Approved from a live drawing* beside the old way, at the size of the owner's phone.
- *The same on Your pieces,* where adding a piece used to shrink the figure too.

**2026-12-25 · D93 A collar's fold stays light to the top (owner, session 44).** The owner noticed that the left side of a shirt's collar looked wrong near the neck: the fold ended in a dark smudge. The photos were fine; preparing them for the app caused it.
- *Why:* the photos have a faint white glow at the garments' edges. The step that removes it limited the outer 14 pixels to the brightness of the cloth beside them. A collar's fold is narrower than that, so it was matched to the dark inside of the neck.
- *The fix:* around the neck, only the outermost pixels are treated as glow. It applies to every top and jacket. No outline or mask changed.

**2026-12-26 · D94 The logo is a jacket (owner, session 45).** A navy jacket over a white shirt, with khaki trousers below it, cropped close and drawn in flat colours (`public/favicon.svg`). Until now the browser tab had no icon at all.
- *Picked over three rounds on the canvas:* the others were a sun behind a jacket, a sun drawn as a button, the letter S (plain, and dressed in two colours), and three other drawings of the jacket. The owner chose the simplest jacket, which is also the clearest at the size of a browser tab.
- *Where it shows:* browser tabs, search results, phone home screens and Storybook's tab. The site's header, the outfit card and the link preview keep the name alone, so the outfit stays the only colour on the page.
- *Fixed colours:* it doesn't follow the outfit, so people can learn it.

**2026-12-26 · D95 What search engines read, and wrong addresses (owner chose the title; Claude, session 45).**
- *The home page's title* is "SuitTheDay: men’s outfits for any occasion", in the page itself and once the app runs. The other screens keep theirs. The description stays for now: the owner wants that sentence rewritten in the wording pass, together with the landing's headline.
- *The site's name* is given to Google as data (`WebSite`), so it can show "SuitTheDay" above a result instead of the address.
- *`robots.txt` allows everything, and `sitemap.xml` lists one page.* The screens and the shared outfits are the same page with different answers, so they aren't listed.
- *No `rel=canonical`,* for the same reason as no `og:url` (D87): the Share button in some phone browsers sends that address, so a shared outfit would open the home page.
- *A wrong address opens the home page* (`404.html`), keeps any outfit it held, and leaves nothing for Back to return to. It showed GitHub's own error page before.
- *Without JavaScript* the page says that it needs it. It was blank.
