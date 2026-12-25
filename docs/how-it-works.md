# How SuitTheDay works

A guide to the app's structure and the ideas inside it, kept current every session. It explains how the parts fit together and why they are built the way they are. Three other files go deeper:
- `CLAUDE.md`: the spec, the exact contract each part must meet.
- `docs/decisions.md`: every decision, dated, with its full reasoning.
- `docs/styling-rules.md`: the styling rules and their sources.

The last section is a session log: what each session built, the calls the owner made, and what is worth understanding from it.

---

## 1. The app in one minute

SuitTheDay suggests an outfit. You say where you're going, then, if you like, how you'd like it, and it shows six outfits that work, best first. Each has a name and a one-sentence reason, and any piece can be changed.

1. **Where are you going?** One of twelve everyday events (office, wedding, dinner out…) or "No particular event". Each event sets a formality level and leans towards its own garments and colours.
2. **How do you like it?** Jacket or not, the weather, a look, a colour approach, colours to avoid. Every answer is optional.

Two tools sit beside it:
- **Complete my outfit** takes the pieces you have and fills in the rest.
- **Check my outfit** takes everything you have on and says whether it works. If something could be better, it gives the rule and its source behind each point, and the smallest fix.

Any outfit can be shared as a link or saved as a designed image (the outfit card). The colours of the page itself come from the outfit on screen.

There is no server, no AI model and no randomness. The styling knowledge was researched ahead of time and turned into data plus numeric rules that run in the browser. The same answers always give the same results.

## 2. Where things live

```
src/
  main.tsx  the entry; App.tsx puts the screens together
  data/     the catalogue: 50 colours, 29 garments, 13 events → 6 occasions
  color/    colour science: conversions, gamut mapping, contrast
  engine/   the styling rules and the ranking; runs in a Web Worker
  theme/    the page's colours, generated from the outfit
  card/     the outfit card: its layout, and painting it
  figure/   the photo figure: which photo each piece uses, and the compositor that recolours them
  state/    the answers, what each screen says, and links
  ui/       React components, one folder each (component, CSS module, stories)
  ui/parts/ the shared pieces: buttons, chip, colour tile, piece row, stamp, toast…
  docs/     Storybook pages: the design system's foundations
  styles/   global CSS: tokens, fonts, base styles
docs/       the spec's companions: rules, decisions, research, this guide
tests/e2e/  browser tests (Playwright), with accessibility checks (axe)
public/figure/  the garment photos, baked small for the browser
```

**The most important boundary:** `data/`, `color/`, `engine/`, `theme/` and `figure/` never import React (lint enforces it). They are plain functions from input to output. That is why they can run in a worker, and why they can be tested exhaustively without a browser. React only draws what they return.

## 3. The data

**Colours** (`data/colors.ts`). Each of the 50 colours has an exact value in OKLCH, a colour space where equal number steps look like equal steps to the eye. Each also has a role (neutral, earth, accent…), a shopper family ("blues", "greens") and aliases ("maroon" finds Burgundy). The values are checked against their hex codes by tests.

**Garments** (`data/garments.ts`). Each of the 29 garments has:
- A slot: layer, top, bottom or footwear. A suit is one garment covering both layer and bottom.
- A formality range on a 1–5 scale, from lounge to business formal.
- Two colour lists, which are the key idea of the catalogue:
  - **The colours you can pick** are a retail fact: what mainstream shops actually sell that garment in.
  - **The colours the app suggests** are an authority claim: what style sources endorse. A black suit can be picked (you might own one) but is never suggested.
- A plain name for the list ("Formal shirt") and the precise term ("Dress shirt"). Where garments are easy to confuse, a "tell" sentence explains the difference.

**Events and occasions** (`data/occasions.ts`). The twelve events map to five formality levels plus "Any". Each level has a target and a window: business casual targets 4 and accepts 3–5.

## 4. Colour science

This is built from scratch (`color/`), because it is part of what the project demonstrates.
- **Conversions** between OKLCH, OKLab and sRGB, using the same matrices as the CSS standard.
- **Gamut mapping.** Some OKLCH colours can't be shown on a normal screen. Simply clipping them shifts the hue, so a blue turns purple. The CSS Color 4 method lowers the colour's intensity (chroma) at the same lightness and hue until it fits. It is property-tested against a reference library over 10,000 random colours.
- **Contrast** uses the WCAG 2.x formula on the colour actually shown. It is never estimated from lightness alone.

### The theme from the outfit (`theme/deriveTheme.ts`)

There is no brand colour. The page is a plain grey, pale in light mode and near-black in dark, and the outfit's own colour goes behind the figure, so the clothes stay the most colourful thing on screen (D54, D67). `deriveTheme(items, mode)` takes the outfit's coloured blocks and returns every colour role for one mode:
1. **The outfit hue.** An average of the pieces' hues, taken around the colour circle (350° and 10° average to 0°, not 180°). Bigger, more colourful pieces count for more; near-greys have no real hue and don't count.
2. **The backdrop** (`theme/backdrop.ts`, D70). The figure stands on the hue *opposite* the outfit's, like a photographer's paper roll: a navy outfit on sand, a brown one on pale blue. Then every piece you can see is measured against it, in lightness and colour together. If one is too close, the search tries about 800 other backdrops and takes the one nearest the first that clears them all. A light grey suit gets a deeper blue. It stays pale enough in both modes for dark text.
3. **What sits on the backdrop** (arrows, dots, labels) uses the light mode's ink in both modes. One attribute, `data-on-stage`, swaps those tokens for everything inside the panel.
4. **Text on the page** is two fixed colours per mode, because those already clear their contrast floors on the plain page.
5. **Caching.** `themeFor` derives both modes once per outfit, so switching mode costs nothing.

Before any piece is chosen, the theme is a plain grey; that result is exactly what `tokens.css` ships, and a test keeps the two in step.

**The contrast invariant** is the guarantee behind it: whatever the outfit, in both modes, text reaches 4.5:1 on whatever it sits on, and the focus ring shows everywhere. It is tested over every library colour alone, every pair of library colours, the golden outfits and random whole outfits. Testing it that way found one real gap: see the session 10 log.

## 5. The engine

### One outfit's path through the rules
1. **Resolve** (`resolve.ts`): garment and colour ids become full pieces with their data. A suit fills two slots.
2. **Gates** (`gates.ts`, 18 of them): hard rules. An outfit that fails any gate is never suggested. Examples:
   - Pieces two formality levels apart.
   - A piece outside the event's window.
   - Two accent colours.
   - Specific clashes ("vetoes"), such as Oxfords with jeans.
3. **Score** (`score.ts`, 44 terms): soft preferences, each worth a few points either way. The biggest bonuses are the 9 **canon pairs**, classic combinations most sources agree on, such as a navy jacket with grey trousers or grey with brown shoes.
4. **Rank** (`rank.ts`): by score, then a fixed tie-break (non-tonal first, darker shoes, common colours before rare, catalogue order). There is no randomness, so the order is reproducible.

### What the event changes
Two events can be equally smart and still want different clothes: a job interview and a wedding, or dinner and meeting friends. Formality alone can't tell them apart, so each event also **leans** (`data/eventLeans.ts`):
- **A table** gives every garment a mark at each of the 12 events: leads, leans in, neutral, leans out, or never. The marks come from the events report and are copied in `docs/styling-rules.md`; a test compares the two, cell by cell. Going without a jacket has its own row.
- **In the score,** a garment that leads adds 3 points, one that leans in adds 1, and one that leans out costs 2. A suit counts twice, because it fills two slots; otherwise a jacket with separate trousers would always collect one mark more.
- **Never means never suggested.** If you picked such a piece yourself it stays, and Check mentions it.
- **Classic pairs are scoped.** "A navy jacket with grey trousers" earns its bonus only where the event leans towards both pieces. Before this, that bonus put a navy blazer first almost everywhere.
- **Colours lean as well** (`data/eventColours.ts`). One row says, for example, that light trousers lean out on a travel day, or that a navy suit leads at an evening wedding. Rows name a kind of piece because the same colour can suit a shirt and not a suit. Each event also says how welcome one accent colour is, from unwelcome at an interview to leading at a party.
- **A wedding has two palettes,** by day and by evening. If you aren't sure, neither applies and the safe suits lead.
- **A mild lean never reaches the visitor.** It changes the order, but isn't given as a reason or held against an outfit.

With "No particular event" none of this applies, and a test checks that its ranking didn't move.

### What the look and colour answers change
The How screen also asks for a look (Classic, Rugged, Minimal…) and a colour approach (Neutrals, Earthy, A pop of colour). Both lean the ranking, like the event, and never remove an outfit (D60).
- **A look is a small table** (`data/looks.ts`): the garments it wears, the ones it avoids, its palette, and the colours it avoids. A garment it wears adds 2 points and one it avoids costs 2; a colour in its palette adds 1. A test compares the table with `docs/styling-rules.md`.
- **A colour approach is one rule about colour.** Neutrals takes points off every piece of clothing that isn't neutral. Earthy rewards browns, olive and cream, shoes too. A pop of colour rewards the one accent an outfit may have.
- **The event wins.** Ask for a relaxed look at an interview and you still get a navy suit. Where the event expects a tailored jacket, it settles the jacket and trousers, and the look can only choose the shirt, the shoes and the palette (`engine/looks.ts`).
- **Classic pairs are scoped here too.** A pair counts only if the look wears both garments, and a rugged look has no classic pairs at all. "Grey trousers with brown shoes" would otherwise put grey jeans first, where blue denim belongs.

Every rule carries its evidence tier: **consensus** (most sources agree), **one school** (a respected camp, not everyone) or **heuristic** (the app's own product choice). The check verdict shows this tier.

### What the weather changes
Any, Hot, Mild, Cold or Rainy (`data/weather.ts`, `engine/weather.ts`, D61). It asks about today, because a July day can be cold and wet.
- **A table** marks every garment in each kind of weather: made for it (2 points), fine, or leaning out (−1 or −4). Only three garments are removed: shorts and linen trousers in the cold, an overcoat in the heat. If you wear one yourself it stays, and Check offers a swap.
- **Colours follow the season.** A hot day stands for summer (pale pink, sage) and a cold one for winter (burgundy, forest, rust). Mild and Rainy stand for neither.
- **The event wins here too.** An interview in the heat is still a navy suit. A wedding on a hot day moves to its daytime colours, unless you said it is in the evening.
- **Classic pairs need clothes that suit the weather.** Without that rule, a navy blazer with grey trousers led the office on a hot day.
- **It explains itself.** Unlike a mild event lean, each thing the weather counts against has a one-line reason. Suede in the rain is honestly contested, so its reason says the sources disagree.

### Why the numbers get big
With one piece chosen (say a white shirt), the app considers every combination of the other three slots:

> 81 layer choices (including none) × 89 bottoms × 87 shoes ≈ 627,000 combinations, of which about 414,000 pass every gate.

With nothing chosen it would be 81 × 122 × 89 × 87, about 76 million, which is why find needs at least one piece.

The counts are high because each garment comes in many colours: 29 garments become 122 top choices once each colour counts. Ranking all of them exactly, under 300 ms on a mid-range phone, is the engine's hardest problem.

### How it ranks 600,000 outfits fast (`enumerate.ts`)
Checking every outfit one by one, rule by rule, took seconds. The fast version avoids repeated work:
- **Per piece:** a rule about one piece (is this colour rare?) is settled once per candidate piece.
- **Per pair:** most rules about two pieces (formality gap, two accents) become small tables: 81 × 122 entries instead of 600,000 evaluations.
- **Pair folds:** rules about three pieces were rewritten as combinations of their three pairs. "Every pair passes" becomes "no pair fails", so they also come from the tables. A property test checks each rewritten rule against its original definition.
- **Declared reads:** every other rule declares which slots it reads, and is evaluated once per distinct combination of those slots.
- **A lazy sort:** outfits are bucketed by score, and a bucket is only put in tie-break order when someone looks at it.

A differential test proves the fast result equals the slow one-by-one ranking exactly.

### After ranking
- **Strategies and explanations** (`strategies.ts`, `explain.ts`): each outfit gets a name such as Business Classic, Colour Pop, Denim Anchor or Tonal Navy, a one-sentence reason and rule tags. Specific names are checked before the general contrast bands (High, Balanced, Soft). The reason comes in two parts (D39): what the outfit does ("Easy contrast") and the pieces that do it ("an optic white casual shirt a step lighter than the khaki chinos, under a navy structured blazer"). The screen puts the event between them: "Easy contrast for dinner out: …". The explanation also carries every reason in the outfit's favour, strongest first, which the screen shows under "Why this works".
- **The stamp** (`stamp.ts`, D85): a few outfits carry a word by the figure's shoulder. "Classic." needs every piece of clothing to be in a classic pairing, not just two of them. "Effortless." is for two casual classics without a jacket: a white T-shirt with blue jeans, and a casual shirt with light chinos and brown loafers. It changes no score and no rank.
- **The first screen** (`diversify.ts`): the top pick, then five alternatives in rank order. Each must differ from everything already shown in what you see (D40): the jacket's colour, or the trousers' when the jacket is the same colour; without a jacket, the top or the trousers. A jacket against no jacket always differs. A different cut in the same colour (linen trousers for chinos, a loafer for a lace-up) doesn't count: it barely shows. No jacket colour appears more than twice, and neither does a trouser colour among outfits without a jacket. The mix of jackets follows the event: an interview shows five or six suits and blazers, the office two or three, home none. Where the event welcomes both, at least two outfits have a jacket and two don't. The kind that is short can rank far down, so the search for it goes five times deeper than the 2,000 ranks it scans for the rest. If a list can't give all that (your own jacket is fixed), the rules relax one at a time, and in the end the screen fills by rank.
- **Swaps** (`swaps.ts`): for one piece of the outfit on screen, the ranked alternatives with everything else held. The list leads with the best option in each colour, then the rest (D38), so the first five are five colours, not five cuts of one.
- **Nothing fits** (`stuck.ts`, D75): when nothing goes with your own pieces, the fewest of them to blame, what is wrong with each, and up to three events that would take them all.
- **Check** (`check.ts`): no ranking at all, just the rules run on your outfit. Each fix is a small change (the nearest garment that fits the event, brown instead of black shoes) and is re-checked before it is offered.
- **Whole outfits** (`whole.ts`): ranking 76 million outfits is too slow, so the app starts from the classic pairings. Each canon pair that can work at the event becomes a "seed" of two pieces, each seed is ranked like a find, and the lists are merged. An event adds seeds of its own, built from the garments that lead there in any colour, because the classic pairs never include a T-shirt with joggers. A look adds its own tops in the same way, and a second kind of trousers when no classic pair counts. If the preferences rule out every classic pair, the most usual top that still leaves an outfit seeds the list on its own, so the list is empty only when nothing at all fits.
- **Preferences** (`prefs.ts`, D51): "Jacket" and "Avoid" from stage 2 only take outfits away. They remove candidates before ranking and never change a score, so the outfits left keep exactly their order. That makes them easy to prove: a test ranks with and without a preference and checks that the second list is the first with some outfits crossed out. Another test checks that the default preferences give exactly the old ranking. A colour you chose is never removed, even if you avoid its group. The look and the colour approach work the other way round: they lean the ranking and take nothing away (see "What the look and colour answers change").

### The worker
The engine runs in a **Web Worker**, a background thread, so the page never freezes while it ranks.
- `service.ts` holds the current ranked list and answers messages: results, swaps, a check.
- `wear` explains any one outfit, for when you change a piece on the result. It also says what Check would object to, which is nothing for an outfit the app could have suggested itself.
- `client.ts` gives the UI a promise for each request. If you change an answer while results are on their way, the old results are discarded, so a stale list never flashes up.

**Measured speed** on a flagship phone, through the worker: 31–87 ms for a typical request with one piece chosen, and 182 ms for the very first one, which also pays for compiling the engine. The budget is 300 ms. The full table is in `docs/decisions.md`, session 9.

### The outfit card (`card/`)
The card you download is drawn on a canvas, not screenshotted (screenshot tools can't read `oklch()` colours). It is built in two halves:
- `layout.ts` (done, session 13k) turns an outfit into a **draw list**: rectangles, runs of text and where the figure goes, at 1080 × 1512. It is pure, so it is tested without a browser. The one thing it can't know is how wide a word is in a font, so the caller passes a measuring function (the canvas's `measureText` in the app, an estimate in tests). Any line that doesn't fit is set smaller until it does.
- `draw.ts` paints the list. It places letters one by one, each after the measured width of everything before it, which keeps the font's kerning and gives the tight spacing of the headings in every browser.
- It stands on the outfit's backdrop colour, as the figure does in the app. Text on each colour block is dark or light, whichever contrasts more; for a few mid-tones neither the card's ink nor its paper reaches 4.5:1, so pure black or white is used.

## 6. The interface

**Design-first.** Nothing visual is invented in code. Each screen is drawn in Claude Design first, the owner approves it there, and the code implements it.

**The shared pieces** (`ui/parts/`, session 13m) are the controls and small parts every screen uses, built from the approved foundations (canvas FD3 and FD4) before any screen. Each is drawn only with the design tokens, so it follows the outfit's theme and both modes, and each has its stories under Parts in Storybook:
- *Controls:* `Button` (the ink main button and the quiet one), `RoundButton` (the stage's arrows, and Back beside a title), `Choices` (answers as chips that press and let go), `Question` (one optional question: a row that opens), `Chip` (a toggle with a tick when on), `ColourTile` (one colour in the picker: a radio, chosen by a ring, a badge and a bold name), `Switch`, `SearchField` and `LinkButton`.
- *Pieces:* `PieceRow` in a `PieceList` (a piece you wear, or a slot the app picks), `Tell`, `Summary` (where and how, with Change), `SavedCard`, `Steps`, `Stamp`, `Toast` and `Keys`.
- *Unavailable* is `aria-disabled`, not `disabled`: the control stays in the tab order and is announced as unavailable, so a keyboard or screen-reader user can still find it.
- `SavedCard` and `Keys` wait for v2 (D71): their designs are approved, and nothing shows them yet.

**The screens.** `main.tsx` starts `App`, which shows the screen that `state/flow.ts` says is open.
- `SiteHeader` is the top of every screen: the name, How outfits are judged, Saved, and the switch between light and dark (a moon or a sun, D56). The page follows the device's setting until the visitor uses the switch.
- `Landing` is the front door (canvas L4): the promise, the main button, the two tools, and an outfit with its reason. That outfit is the engine's real first pick for the everyday office. It ships as data (`state/landing.ts`), so the page doesn't wait for a ranking, and a test asks the engine the same question: if the engine ever changes its mind, the test fails. On phones it is a cover (D91): five days to turn through, each a large word with its outfit in front. `App` remembers the day, so Back returns to it. `useFit` measures the word and sizes it to the screen, whatever its letters or the reader's own spacing.
- `Where` is the first question (canvas S1f and S1d). The events are radio buttons in three groups, drawn as tiles; beside them is what the chosen one means. Those texts live in `data/eventGuide.ts`, each condensed from the events report. A wedding also asks for the time of day, through the shared `Segmented` control.
- `How` is the second question (D69): jacket, weather, look, colour, and colours to avoid, as five closed rows with nothing chosen, so the outfit is one press away. A row opens only when pressed; an answer closes it and shows on it. The card beside it repeats in words what was asked for and leaves the rest to the app. The answers, their labels and those words live in `state/how.ts`, tested without a browser.
- `Result` is the answer (canvas R3, R5–R9). The stage on the left holds the figure, with previous, next and a dot for each of the six outfits. On the right are the outfit's name, its reason, "Why this works" and its pieces.
  - **Changing a piece** opens its options in place of the list: our five best, then all of them, then any garment in any colour. A choice goes on at once and only that piece changes. The rows keep their order and the card keeps its place, so the next choice is always where you left it.
  - **Your changes are kept** while you flip through the six, and in the address, so a reload or a shared link opens the same outfit. A new answer on How starts again from the best one.
  - **An outfit we wouldn't suggest** still goes on. The name gives way to "One thing to look at." and what Check has to say (D63).
- `state/suggestion.ts` holds the result's words and what changing a piece does, as pure functions. A suit counts as one piece: taking it off leaves trousers in its colour.
- `useRanking` asks the engine as soon as there is an event and again as How is answered, so the outfit is usually ready before the result opens. If it isn't, the stage says what it's doing.
- `Pieces` is the first question of Complete my outfit (canvas CP4): "What have you got?". Each slot is a row that opens to a picker. The figure wears your pieces in their colours and the rest in grey. One to three pieces lead on to Where and How, and the result keeps yours in every outfit, marked "yours".
  - **The picker** shows the garments, then the colours: the usual ones first, and every library colour under its family (D73). `pickColours.ts` decides which chip a colour is under and what a search shows. Search chooses the colour you name. `ColourGroups` draws the colours here and on the result.
  - **"Build an outfit around these"** on a result opens this screen with that piece in it and your answers kept.
- `Verdict` answers Check my outfit (canvas KV7). Check starts on the same `Pieces` screen ("What are you wearing?"), asks Where, and skips How. Each point sits under the piece it is about, with the change that settles it; a point about the outfit together has the first row, "The whole outfit" (D74).
  - **The words** come from `state/verdict.ts`. It says "Change the shoes and it works." only when the engine has checked the changed outfit and found nothing left.
  - **The compare handle** (`CompareStage`) draws the changed outfit over yours and uncovers it from the left. It is a slider, so the arrow keys move it too.
  - **The biggest problem first** (D76): `atOdds` (`src/engine/odds.ts`) finds the pieces the event rules out, or else the ones that clash, and one change that settles them. `oddsView` puts it in the words of Nothing fits. `verdictView`, with the details, only speaks when there is no such problem.
- `NothingFits` (canvas N7) takes the result's place when nothing goes with the visitor's pieces. The engine's `whyStuck` (`src/engine/stuck.ts`) finds the fewest pieces to blame, why, and up to three events that take them all; `src/state/stuck.ts` puts that into words. Swap it for me ranks again without the blamed pieces, and `Result` keeps the old ones for Undo. `useRanking` holds the old screen until the new answer is in, then makes the change as one movement.
- `Judged` is How outfits are judged (canvas J2, D77): what the evidence tiers mean and the visitor's two options, and beside them every rule, one group at a time. It opens from any screen's header and from "Why this works".
  - **It can't drift from the engine.** `state/judged.ts` holds only the plain words. How widely a rule is agreed on and its sources are read from the engine's own rules, and a test fails when a rule is on the page twice or not at all.
  - **The options** (`Flow.style`) reach the engine through `contextOf`, only when they aren't the usual ones. They belong to no journey, so `flowReducer` and `goTo` carry them everywhere.
- `Share` is a dialog over the result (canvas SH1, D78): the outfit card on one half; the title, Copy link and Download the card on the other. The link itself appears only when the browser doesn't allow copying, selected, to copy by hand. It is a native modal `<dialog>`, so the browser keeps the focus inside, closes it on Escape and gives the focus back. `paintCard.ts` waits for the fonts and the figure, then paints on the canvas you see; Download saves that same canvas. `state/share.ts` makes the link, which always spells out the outfit.
- `state/pieces.ts` holds what your pieces mean, as pure functions: a suit takes the trousers' place, whether there is enough to build around, and the grey stand-ins.
- `state/flow.ts` holds which screen is open and what was answered, as a pure reducer, and writes it to the address (`?s=where&ev=wedding&t=evening`). `useFlow` connects that to the browser: a new screen adds a history entry, so Back works, and an answer updates the current one, so a reload keeps it. On a new screen, focus moves to its heading.
- **Back keeps your answers.** An address is only as new as the visit to it, so going back from How to change the event would lose what was said on How. `goTo` settles it: between the questions, Back and Forward change the screen and the latest answers stay. Each history entry also remembers two things. One is when its answers were given, so after a jump through the history menu the newest answers win, wherever they are. The other is the screen it was opened from, so the Back button on the page goes back in the history instead of adding to it. A link straight to How has nothing to go back to, so there it opens Where.
- `useOutfitTheme` colours the page from an outfit. `applyTheme` writes the theme's tokens on `<html>` as custom properties, before the browser paints, and the CSS picks them up. From one outfit to the next it waits for the figure to be drawn, so the two fade together (D72). Its undo removes them, which brings back the neutral first-load values.
- `useBoxHeight` measures the stage, because the figure is drawn at a height in pixels and the stage follows the window.
- `motion.ts` is how the app moves. `move(kind, update, { way })` makes a change as one movement, with a direction (in, out, open or close), and `useLinger` keeps something on screen while it fades out; `styles/motion.css` says which parts glide. `Reveal` (in `ui/parts`) opens and closes in place, and `OutfitView/crossfade.ts` fades one outfit into the next.

**On phones** (under 768 px, D81) every screen has a layout of its own. `usePhone` tells a component which one to draw, only where the parts differ; where just the sizes do, it's CSS.
- `Dock` is the bar at the bottom with the screen's main button. `SwipeRow` turns wrapping chips into one line to swipe, and keeps the chosen chip in view.
- `Sheet` is the panel that comes up from the bottom, on the result and on your pieces. The stage takes the room that's left, but the figure never shrinks to fit it. For reading the details, the stage goes on leaving only the room the resting sheet had (`--resting`), and the sheet lies over it. While a piece is being changed, the stage gets shorter, the figure keeps the height it last had (`--figure`), and `Stage.module.css` slides it until that piece is in the middle of what shows (D92).
- `StageShape` names what the stage is on a phone: a card, the whole screen, partly covered, and so on. The header reads it from the page (`:has`) to know when it lies on the stage.
- `useSwipe` (`ui/swipe.ts`) turns a finger's movement into left, right, up or down. The stylesheet's `touch-action` decides which movements reach it.
- `nativeShare.ts` hands the card and the link to the phone's own share menu.

**Drawing the outfit.** `OutfitView` draws every outfit in the app as the photo figure (below) on a `<canvas>`. It asks the figure worker for the picture and paints it at the screen's pixel density. Until the picture arrives (about a second the very first time, while the photos download; then a few milliseconds) a `Skeleton` stands in its place at the same size, so nothing moves. When a later outfit's photos are slow, the skeleton takes the old outfit's place after 0.3 s, so a figure never stands under another outfit's name (D90). If the photos don't load, it asks again after 1.5, 4 and 10 seconds; then the skeleton stays, without its light. Its accessible name lists the pieces, so colour is never the only cue.

### The photo figure (built in session 13b, on screen since 13c)

Every outfit is drawn as real-looking garments: photos of grey clothes, recoloured to any colour in the library.

**The photos.** Every garment was generated as a grey "invisible mannequin" product photo with Gemini's image model: the clothes keep their shape as if worn, with nobody inside them, on a white background, all in the same 1664 × 2496 frame. Because every photo shares the frame, a T-shirt, jeans and Derbies laid on top of each other line up as one person wearing them. There are 33: the 29 garments, the suit as jacket and trousers, and three variants the rules need (a shorter T-shirt and polo, and the casual shirt untucked). Grey, because the app only needs the cloth's light and shade, never its colour. The photos stay out of the repo (they live in a local folder); the repo holds the small baked versions.

**The masks.** The garment itself is easy to cut from a white background. Some parts can't be told apart by brightness: a jacket's lining from its outer cloth, a sneaker's white sole from a light upper, a shoe from its own floor shadow, the inside of the trousers' waistband. For these, the owner asked Gemini to paint that part flat magenta on an exact copy of the photo. Magenta never occurs in grey cloth, so the bake script finds it exactly. Every edit was checked to keep the frame pixel-identical.

**Recolouring.** In linear light (light as it adds up physically, not as screens encode it), each pixel becomes the colour you chose times how lit the cloth is there. The photo gives a *tone*: the pixel's brightness over the garment's typical brightness. `toneResponse` turns it into light (D66): the garment's lit cloth, brighter than three quarters of it, shows exactly your colour; folds get darker from there; and highlights level off below white. Plain `colour × tone` was the first version. It put your colour in the half-shade, so the lit half of a cream blazer went past white and lost its weave. Along the cut-out edge, pixels mix in the white background, so they borrow the brightness of the nearest pixel inside instead.

**Baking** (a local Python script, run when a photo changes). It cuts each photo to the figure's box, shrinks it to 332 × 880 (twice the stage's 440 px, for sharp screens), and writes two pictures per garment to `public/figure/`, as lossless WebP (the same pixels as PNG in a third less space):
- the *tone*: the brightness ratio above for the main region (red channel) and a second region such as a lining or a sole (green);
- the *mask*: how much of each pixel is the garment (red), the second region (green), and a third layer (blue): for clothes, the outline a top must stay inside; for shoes, the photo's own floor shadow, which the app no longer uses.

A jacket's inside is measured against its outer cloth, so the back of its collar matches the front. The ratio can reach 3, so it is stored gamma-coded with a scale chosen per garment and channel, keeping detail where most pixels are. The images have no alpha channel on purpose: browsers premultiply alpha, which would round away detail in the tone. `src/figure/assets.json` holds the sizes, each garment's scale, and per-column lines the rules need (where a top's hem and a jacket's lower edge fall). About 150–200 KB per outfit.

**The rules** (`figure/plan.ts`, decisions D35–D37):
- *Tucking.* The formal shirt is always tucked. The casual shirt is tucked into tailored trousers and chinos, and under a hip-length jacket; otherwise it is worn out, and the figure uses its untucked photo. T-shirts, polos and knits are never tucked.
- *Tops under jackets.* Under a blazer, suit jacket or chore jacket, the T-shirt and polo use shorter photos so they never hang below the jacket.
- *Below a short jacket* (denim jacket, bomber), the top shows column by column below the jacket's edge, but only across the torso, and at the sides only if it hangs at least 20 photo pixels below on average. A thinner band looks like a stray line.

**Dark clothes (D70).** Black leather reflects light off its surface, whatever its dye. That is how you see a black shoe at all. So a dark piece gets a little extra light where the photo is bright, more on leather than on cloth. A jacket also casts a soft shadow on what it is worn over, or a suit's jacket and trousers would run together.

**Compositing** (`figure/compose.ts`) paints in order, on nothing: the floor shadow, the shoes and their soles; a jacket's inside, which is its lining and the back of its collar; then either the back of the waistband, the tucked top and the trousers, or the trousers, a soft shadow under the untucked hem, and the top; then the jacket. It works on plain arrays of numbers. The floor shadow is made from the shoes' own outline, laid flat and blurred twice: close and dark under the soles, then wide and faint. The picture is transparent around the outfit, so the page's colour shows behind it and switching between light and dark redraws nothing.

**The figure worker.** A results screen draws seven figures (See all twenty), so 55 ms each would freeze the page for a moment. They are composed in a second Web Worker, separate from the engine's:
- `figure/service.ts` loads each garment's two pictures once and keeps them (forgetting a failed load, so it can try again), then composes. It also keeps the queue: a figure marked `later` waits until everything on screen has its photos, then takes its turn, one outfit at a time (D90).
- `figure/worker.ts` fetches and decodes the pictures. They are decoded with colour management and premultiplying turned off, because either would change the stored numbers. The finished picture goes back to the page as an `ImageBitmap`, *transferred* rather than copied: the page takes ownership of the memory, so nothing is duplicated.
- `figure/client.ts`, on the page, keeps the last 32 pictures by what was asked (the pieces and their exact colours), so going back to an outfit is instant. If the worker dies, every waiting request fails, and the next one starts a new worker, so each figure's own retry and Share's Try again can work.
- `ui/useDrawnAhead.ts` asks for the outfits likely to be next, marked `later`: the other five on the result, the other four on the phone landing, a piece's five options, and the first outfit while How is being answered. `ui/firstOutfit.ts` starts the landing's outfit before React does.

**Checked against a reference.** A slow Python compositor works on the full-size photos, and its output, shrunk, is the reference for eight outfits that cover every rule. The app's compositor, working from the baked files, must match it: the mean difference is under 0.4 of a level (out of 255), and 99 % of pixels are within 6. That check uses the photos' plain light and leaves out the floor, which the app now draws its own way. Separately, the lit cloth must show the exact colour, for random library colours, and no library colour may reach pure white.

**No outline on dark pieces.** The blocks get an outline when a piece is too close to the panel behind it (WCAG 1.4.11). On a photographed garment an outline looks like a sticker, so the owner chose none. That's acceptable because the figure isn't the only way to know the outfit: every piece is named in text beside it.

**The worker starts early.** The app creates the engine worker at step 2 and sends it one small ranking, so loading and compiling the engine happens while you choose your pieces, not after you press Show outfits.

**Design tokens.** Colours, type and spacing are CSS custom properties in `styles/tokens.css`. The first-load colours are checked by tests against their contrast targets. `deriveTheme` (session 10) generates the values from the outfit; session 15 writes them to the page.

**Storybook** is the design-system documentation: the foundations (token roles, type scale, focus ring, colour library, accessibility) and every component state. Axe, an automated accessibility checker, runs on every story in light and dark mode.

**Accessibility (WCAG 2.2 AA)** is built in, not audited in later. The criteria that shape the work so far:
- **1.4.1:** colour is never the only cue.
- **1.4.3:** text contrast is at least 4.5:1.
- **1.4.11:** controls and colour blocks contrast at least 3:1 with their background.
- **2.1.1:** everything works by keyboard.
- **2.4.7 and 2.4.11:** focus is always visible (a two-tone ring) and never hidden.
- **2.5.8:** targets are big enough to tap.
- **4.1.2:** correct roles and names. The garment list follows the ARIA combobox pattern.

**Performance (Core Web Vitals):**
- **INP** (Interaction to Next Paint) measures how fast the page responds to a tap. It is why ranking runs in the worker.
- **CLS** (Cumulative Layout Shift) is why the outfit figure has a fixed shape and theme changes never move anything.
- **LCP** (Largest Contentful Paint) will be tuned in the first-load polish session.

## 7. Links

A share link stores the answers and the outfit itself, not a random seed or a rank. A rule change can't make an old link open a different outfit. For example:

```
?s=result&ev=office&o=layer:none~top:dress-shirt.coral~bottom:wool-trousers.sand~footwear:derby.chocolate
```
- `s`: the screen.
- `ev`: the event.
- `o`: the outfit.
- `pa` and `c`: which tool, and your own pieces, in Complete and Check.
- How's answers and the two options follow under their own names, only when you changed them.

A link that can't be read falls back to the nearest thing that works: no event asks for one, a bad outfit shows the best. It never crashes. Old colour names keep working through aliases.

## 8. How it's tested

- **Unit tests** for every pure module.
- **Property tests** (fast-check) state a rule and try thousands of random inputs. For example: "every link decodes back to what was encoded", or "every fix re-checks clean".
- **Golden fixtures and ranking tests** come from the styling rules. They are the spec for the scoring weights, so a weight changes only if these still pass.
- **A differential test:** the fast ranking must equal the slow one exactly.
- **Golden images:** the photo figure's compositor must match reference renders made by a separate implementation, pixel by pixel within a small tolerance.
- **The contrast invariant:** every generated theme is measured with the exact contrast maths across thousands of outfits (section 4). A test that can't fail proves nothing, so it was checked by planting lowered targets and watching it catch them.
- **Browser tests** (Playwright) cover the real flows, with axe on each state and on every Storybook story.
- `pnpm check` runs everything CI runs; nothing merges unless it passes.

## 9. How the project is run

- **Roles.** The owner sets direction, makes the product and design calls, and merges. Claude (the AI coding agent) writes the code, on one branch per session, and opens a pull request. Every pull request gets a code review before it is handed over. CI must pass, and `main` only changes through merged pull requests.
- **Public.** The repo is public, and every merge to `main` deploys the app and Storybook to GitHub Pages. It was private from 11 to 14 Dec, with deploys paused.
- **Decisions.** Every decision that changes the spec is logged with its reason in `docs/decisions.md`.
- **Research.** The styling rules come from researched sources. Each rule is labelled by evidence tier, and rules are never invented.

---

### The first plan

The plan of 7 December had 25 sessions (1 to 22, plus 6b, 6c and 7b). The redesign (D44 to D57) changed the flow and every screen, and kept the engine. What became of them:

| Sessions | Planned | Now |
|---|---|---|
| 1–4 | Scaffold, colour science, catalogue | Done, in use |
| 5–10 | The engine, links, the theme | Done, in use; later taught events, looks, colours and weather |
| 11 | Tokens, Storybook, the page frame | Storybook in use; tokens and frame replaced by the redesign's |
| 12–14 | The three steps, the results, swaps, the check | Built, then replaced: the redesign's screens took over, and these were deleted at the cutover (D80) |
| 15 | Theme on the page, dark mode | Done |
| 16 | The outfit card | Done |
| 17–19 | Share, Saved (then "the Lookbook"), shortcuts | Share done; Saved and shortcuts wait for v2 (D71) |
| 20–22 | Accessibility audit, Storybook polish, launch | Audit and Storybook done (session 35); launch left |

Added on the way: the photo figure, the events research and the rules that came from it, and the redesign itself. What's left is one ordered list in `CLAUDE.md` §13.

## 10. Session log

Each entry: what was built, the owner's calls, and what is worth understanding. Dates are 2026.

**Before code (3–7 Dec).**
- *Owner's calls:*
  - Western menswear in solid colours first, with a data model that leaves room to grow.
  - Deterministic ranking instead of weighted randomness: a question like "what goes with this shirt?" should give the same answer every time.
  - No AI model in the product.
  - A name for the app (changed on 24 December, D84).
  - The outfit card in v1.
  - v1 is a complete product, not a beta.
  - UI only from designs he has approved.

**Session 1 (7 Dec): scaffold.**
- *Built:* Vite, React, strict TypeScript, lint, CI, and deployment to GitHub Pages.

**Sessions 2–3 (7 Dec): colour science.**
- *Built:* conversions, contrast, gamut mapping, data tests.
- *Worth understanding:* why naive clipping shifts hue, and why contrast is measured on the colour actually shown.

**Session 4 (8 Dec): the catalogue.**
- *Built:* researched catalogue: 48 colours (now 50) and 29 garments, and the rules rewritten with sources.
- *Owner's call:* accepted the sixteen research recommendations, and delegated the styling detail to the research.

**Design (9 Dec), approved in Claude Design.**
- *Owner's calls:*
  - A three-step guided start, because his own review found a prefilled result meaningless without knowing what you own and where you're going.
  - "Check my outfit" as a path.
  - Pins removed from the interface.
  - Fonts: Fraunces, DM Sans and IBM Plex Mono.

**Session 5 (9 Dec): gates.**
- *Built:* the hard rules as labelled data, and the "bad" golden fixtures.
- *Owner's call:* formality allows one level of give, so an ecru tee with jeans and loafers isn't blocked.

**Session 6 (9 Dec): scoring.**
- *Built:* score terms, canon pairs, weights, tie-break, and the ten ranking tests.
- *Owner's call:* the agent commits and opens pull requests; he reviews and merges.

**Session 6b (10 Dec): retail audit.**
- *Built:* the split between colours you can pick and colours the app suggests, new colours, colour search, plain garment names.
- *Owner's call:* triggered by his own burgundy formal shirt, which the app couldn't enter. He asked for research balanced across markets, not bent toward his example.

**Session 6c (10 Dec): design v2.1.**
- *Built:* any colour for pieces you own, and "Can't find your colour?".
- *Owner's call:* chose the shoe names "Closed/Open formal lace-up".

**Session 7 (10 Dec): exact ranking.**
- *Built:* every outfit enumerated and ranked, proven equal to the one-by-one result. It was still too slow for a phone.

**Roadmap reorder (10 Dec).**
- *Owner's call:* build the interface foundations and the steps first, so the product is visible sooner.

**Session 11 (10 Dec): foundations.**
- *Built:* tokens, fonts, Storybook with the foundations docs, the app shell.
- *Owner's call:* a real design system, documented in Storybook.

**Session 12 (10 Dec): the three steps.**
- *Built:* the path, event and pieces steps, the garment combobox, the swatch picker, the colour chooser, step-3 conflicts.
- *Worth understanding:* the ARIA combobox pattern; why steps are a reducer plus a derived view.

**Session 7b (10 Dec): speed.**
- *Built:* pair tables and pair folds, 4–13× faster.
- *Worth understanding:* measure before optimising. Three plausible speed-ups were dropped because they measured no faster.

**Session 8 (10 Dec): results logic.**
- *Built:* strategies, explanations, the first screen, See all, swaps, empty-result reasons.
- *Owner's call:* specific strategy names first. In the old order, three names could never appear.
- *Worth understanding:* in a first-match list, narrow conditions must come before broad ones; swaps are provably the full list filtered.

**Session 9 (10 Dec): links, check, whole outfits, the worker.**
- *Built:* share links, the check verdict with fixes, whole outfits from canon seeds, the Web Worker, and a phone benchmark page.
- *Owner's call:* he measured speed on his own phone: 31–87 ms typical against a 300 ms budget, 182 ms on the very first request. Speed work on the engine ends here; the results screen will warm the worker early.
- *Worth understanding:*
  - Why links store outfits, not seeds.
  - Why the worker protects INP.
  - How newer results supersede older ones.
  - How inclusion–exclusion counts merged lists without building them.

**Sources: Flusser (10 Dec).**
- *Built:* six chapters of Alan Flusser's *Dressing the Man* read and cited by page in the styling rules. The findings confirmed rules as labelled, with one tension noted (black shoes with navy) and one citation removed where he didn't actually say it.
- *Owner's calls:* he provided the book, so the rules now rest on a primary source where they had a second-hand summary. Of four changes the book suggested, he adopted one (khaki ranks next to cream as a versatile trouser) and kept dark brown suits, a new colour-family rule and pale yellow shirts out of v1.
- *Worth understanding:* why a source confirming a rule doesn't change its weight (weights change only through the golden and ranking tests), and why complexion advice, the book's main colour theory, stays out of v1.

**Session 10 (11 Dec): the theme from the outfit.**
- *Built:* `deriveTheme`, rebuilt test-first from the approved design's own theme code, and the contrast invariant suite. With no pieces chosen it reproduces `tokens.css` exactly.
- *Found by the tests:* with a visitor's own mid grey as the most colourful piece, none of the design's four candidates for text on the accent reached 4.5:1 (best 4.48). Pure white or pure black is now the fallback; one of them always reaches about 4.58:1 against any colour. Library colours never triggered it.
- *Worth understanding:*
  - Solving a colour by binary search, against the harder of two backgrounds.
  - Why hues are averaged as angles (as points on a circle), not as plain numbers.
  - Why the page nudge scans its band instead of binary-searching it: the count of pieces that disappear doesn't move in one direction.
  - Why tokens are rounded before they are measured: the test checks what the browser is given.

**Repo made private (11 Dec).**
- *Owner's call:* SuitTheDay may earn on its own, so the know-how in the repo stays private until he decides otherwise. No paid plan for now: deploys are paused instead, and the live site is offline. He's open to a free or cheap backend later.

**Session 13 (13 Dec): the results screen.**
- *Built:* the outfit figure, the stage, six alternatives, the editor and See all, ranked by the engine in its worker; the worker starts at step 2 with a warm-up ranking. Every state has Storybook stories, axe passes on all of them in both modes, and the flows have browser tests.
- *Owner's calls:* results first and the photo figure in its own session (13b); no buttons that do nothing yet, so Save, Share, Swap and Style options wait for their sessions.
- *Found on screen:* the best match for a white casual shirt at Dinner out was khaki shorts with a structured blazer and formal lace-ups, with the Classic seal. Two rules that name trousers checked only the colour, so shorts counted as trousers, and they tied with chinos; the tie-break put shorts first by catalogue order.
- *Owner's calls on it:* rules that say trousers now mean trousers (not shorts or joggers). After research, shorts are also blocked with either blazer and with the open formal lace-up, labelled one school (Art of Manliness, Dappered, Real Men Real Style). The best match is now a navy blazer, white Oxford, khaki chinos and tobacco lace-ups.
- *Found by the tests:* the design labelled each card with a reordered version of its text. Axe flagged it (WCAG 2.5.3, Label in Name): someone using voice control says what they see, so the visible text is now the name.
- *Worth understanding:*
  - Why the screen asks the engine by message and keeps the last result on screen until the new one arrives (re-ranking "in place").
  - How a native `<dialog>` with `showModal()` gives focus trapping, Escape and an inert page for free.
  - Why the cards' text is the accessible name, and why the figure inside a card is hidden from screen readers (the card already names the pieces).
  - How a tie in score is broken by a fixed order, and why two outfits tying exactly is a sign that a rule can't see a difference that matters.

**Session 14 (13 Dec): swaps, Style options, suit release and the check result.**
- *Built:* Swap and Add on every suggested piece, with the best five and Show all (a dropdown, a sheet on phones); Style options, which re-rank in place and survive Start over; the Undo toast after "Wear separate trousers"; and the check result, with its verdict, checks with sources, fixes that re-check at once and the way back. Browser tests cover each flow with axe, and every new state has stories.
- *Owner's calls:* the photo figure (13b) waits for the decision on what stays private, since it carries the colouring method; session 14 came first.
- *Found on screen:* the results page was 96 px narrower than the design at full width. The design's maximum width is the content alone; it had been counted with the gutters.
- *Found in the engine:* with two pieces outside the event, the check offers a fix for one and calls it a formality fix, though the other still breaks the rule. Logged for a later session.
- *Worth understanding:*
  - Why a listbox of options uses a "roving" tab stop: Tab enters and leaves the list in one step, and the arrow keys move inside it.
  - Why a toast with Undo has no timer (WCAG 2.2.1, Timing Adjustable), and why on phones it is lifted above the sticky footer (2.4.11, Focus Not Obscured).
  - Why a fix changes the answers themselves, not a copy on screen: everything else (the editor, Change, links later) then follows without special cases.
  - Why the verdict's wording depends on what the fixes actually clear: a sentence that is true for the design's sample can be false for a real outfit.

**Repo public again (14 Dec).**
- *Owner's call:* a public showcase, as first planned. The deploy gate from 11 Dec is gone, so every merge to `main` deploys again, and GitHub now enforces the branch ruleset. The photo figure (13b) is no longer waiting on this.

**Session 14c (14 Dec): edit in place.**
- *Built:* the results editor changes everything where it is. The step-3 garment list became a general `Combobox`, used for garments and for the event (grouped as on step 2, with each event's level and what it's for). Change and Add open step 3's own fields under the row. "Edit answers" is gone; Start over took its place.
- *Owner's calls:* going back to step 3 from the results was unexpected and not clean, so every field works on the results, with the same components as the steps. This overrides the approved design, which sent Change back to step 3.
- *Found on screen:* a list 420 px wide opening from a narrower field at the page's right edge ran off the screen; lists in the editor now line up with the field's right edge.
- *Worth understanding:*
  - Why one combobox component serves garments and events: the options carry a name, a quieter term, one line about them and an optional group, and nothing else about what they are.
  - Why the check path holds an edit until the outfit is complete again: a verdict on half an outfit would be wrong, and an empty screen would lose your place.
  - Why the fields open under the row instead of in a floating panel: a list inside a scrolling popover gets cut off by it.

**Session 13b (15 Dec): the photo figure's engine.**
- *Built:* the photo figure, everything but the screens. Before any code, the owner and Claude went through check sheets of every combination (every top under every jacket, every top into every bottom, every shoe), and each problem found was fixed in a photo, a mask or a rule. Then: 33 photos baked to small PNGs, the rules that decide which photo each piece uses, the compositor, and tests against reference renders.
- *Owner's calls:*
  - The photo route over illustration, after comparing three AI illustrators with it on the same outfits.
  - The casual shirt is tucked under hip-length jackets.
  - New Gemini edits where checks found problems: the jacket linings, the sneaker soles, the shoes against their shadows, the waistband's inside on every bottom (joggers and shorts too), and shorter T-shirt and polo photos.
  - No outline round dark pieces on the figure.
  - The docs explain everything, the method included.
  - The screens wait: the owner is bringing design skills for the small figures first.
- *Found along the way:*
  - A single tone scale clipped the overcoat's collar, whose lining is over seven times brighter than its cloth. Each garment now has its own scale.
  - Under a short jacket, a knit hanging only 13 photo pixels below the bomber read as a stray line, so the sides need 20.
  - A machine restart wiped the working scripts. They were rebuilt, checked to reproduce the earlier renders exactly, and moved somewhere permanent.
- *Worth understanding:*
  - Why recolouring works in linear light: a fold that gets half the light is half as bright physically, and only linear values are physical. Screen-encoded values are compressed, so the same ratio applied to them would darken the folds about twice as much (a ratio r becomes roughly r^2.2).
  - Why the tone is stored gamma-coded: the same reason screens encode light that way. Its 256 steps are finer in the shadows, where the eye sees steps, and coarser in highlights, which leaves room for ratios up to 7 without banding in the folds.
  - Why the test compares against a separate implementation: a compositor tested only against itself can't show it is wrong. The Python reference was built first and judged by eye.

**Session 13c (15–16 Dec): the results with photos.**
- *Built:*
  - The photo figure on every screen, composed in a worker and painted on a canvas, with the blocks as the fallback.
  - The approved results design: a bigger stage figure, cards that show their figure and say what they change, the seal and tags as text, the editor outside in, and a tablet layout.
  - The reason in two parts with the event between them.
  - Variety by colour in the first screen and the swap lists (D38).
  - The states: Undo after Start over, the honest rank line after a swap with a way back, a retry when a list fails to load, and a quiet waiting state after 150 ms.
  - Announcing an outfit picked from the cards or See all.
- *Owner's calls:*
  - Variety means colour: six cuts of one outfit isn't six choices (D38).
  - All four variants from the design review: bigger figures, seal and tags as text, the phone rail without the stage, the editor outside in (D39).
  - The reason rewritten: what the outfit does, the event, then the pieces.
  - Impeccable stays as a review step only; it never designs, and its findings are checked before they're passed on.
  - Save and Share appear in the design but wait for their sessions (17 and 18), rather than ship as buttons that do nothing.
- *Found along the way:*
  - The first screenshot showed empty panels: it was taken before the first figure arrived. The review script now waits until every figure on screen has painted (`data-drawn`).
  - A test for the whole-outfit editor looked it up as "Your choices", so it matched nothing and passed whatever the screen showed. It now checks "Your outfit".
  - Long colour names split at any letter on phones ("Cornflowe" over "r"). They now hyphenate at a syllable where the browser has an English dictionary (Safari, Firefox, Chrome on Mac and Android). This machine's test browser has none, so that case couldn't be checked here.
- *Worth understanding:*
  - Why the figure gets its own worker, not the engine's: a figure request would wait behind a 300 ms ranking, and a ranking behind seven figures. Two workers run side by side.
  - Why the bitmap is transferred: copying a 332 × 880 picture between threads costs as much as it saves; transferring hands over the memory instead.
  - Why the pending state waits 150 ms: most re-ranks answer faster, and dimming the screen for 60 ms reads as a flicker, not as feedback.
  - Why the cards compare with the stage, not with each other: the question a card answers is "what would change if I picked this?".

**Session 13d (16 Dec): variety in what you see.**
- *Built:* the first screen's new rule (D40). For whole outfits at the office, the six used to be a navy blazer over grey trousers six times; now they are olive, navy, camel and tobacco jackets and two outfits without one.
- *Owner's calls:*
  - Vary what you see: the jacket's colour changes, no jacket colour more than twice, and a mix with and without a jacket where the event allows.
  - Two paths instead of three: "Build me an outfit" (it absorbs "find what goes") and "Check my outfit". Build asks more: jacket or not, a look, colours you like or avoid, and the weather. Not built yet.
  - Research each of the twelve events (what people really wear to it) before changing the ranking, so each event ranks differently. Today they share five formality levels, so the office and a party, or dinner and meeting friends, give the same list.
  - Redesign the whole app once those two are settled.
- *Found along the way:*
  - Outfits without a jacket rank far down every casual list (2,900th at casual), because the classic pairs and three other rules can only be earned with a jacket. Changing the first screen fixes what you see; changing who ranks first waits for the event research.
  - The first version of the deeper search read 10,000 outfits that all had a jacket when your own jacket was fixed (50 ms). It's now skipped in that case.

**Session 13e (16 Dec): research on events, weather and looks.**
- *Built:* the report "Menswear events weather and looks" (`docs/reports/`, notes in `docs/research_notes/`): what men wear to each of the twelve events, weather and season tags for every garment and colour, and six looks.
- *Owner's calls (D41):* a lean per garment per event and a classic-pair bonus that counts only where its garments belong; the first screen's jacket mix set per event; looks and colour asked as two questions; no shoes at home.
- *Every open decision settled (D42):* weather as four bands plus rain, removing only shorts, linen and the overcoat where they're physically wrong; a small rain penalty for suede and leather soles; weddings ask day or evening and widen to linen; the jacket question stays, colours are "avoid" only, one look; a leather jacket and a roll-neck join v1; the outer slot, age and region wait; no backend in v1; the domain at launch; "Nothing fits" inside the redesign.
- *Found along the way:* the hard numbers are about work (suits at 3–8%) and home (87% take their shoes off). Everything in between is advice, not measurement, so the leans are labelled Heuristic and held in place by ranking tests.

**Session 13g (17 Dec): redesign research and three concepts.**
- *Why:* the owner felt the app hadn't lived up to what they wanted, and named the main problem as an unclear purpose. They asked for a rethink of the interface from scratch, keeping the engine, the catalogue, the photo figure and the accessibility bar.
- *Built:* the report "SuitTheDay product and UX direction" (`docs/reports/`, notes in `docs/research_notes/`), covering competitors, what men actually ask, interface patterns and design language. Then a brief and three end-to-end concepts on the redesign canvas, four screens each (entry, building, results, check):
  - A, "Next best": open on a ranked outfit and its reason; mark what you own, press Next best; mark all four and you get a verdict.
  - B, "Ask": answer the three questions men ask ("What goes with my…", "What do I wear to…", "Does this go together?").
  - C, "Dress him": the figure is the interface; put pieces on him and he finishes the outfit or judges it.
- *What the research found:*
  - Funded apps sell a stylist or a closet and make you catalogue first. Users call their picks "random". Nobody gives a verdict with the rule behind it and the smallest fix.
  - Men ask about one item and one place, and want to avoid a mistake.
  - The engine needs no questions before it can show an outfit, so the three steps hide the product rather than introduce it.
- *Owner's calls:* interleave the redesign with the engine work (D43); take concept C, "Dress him", forward (D44).
- *Worth knowing:* every outfit on the canvas is a real render, and every reason, rule note and fix is the engine's own output. The six olive-chino outfits show what D41's leans aim for: today the engine leads with six soft blazers for olive chinos.

**Session 13h (17–18 Dec): one path, "Suggest an outfit".**
- *Designed:* the entry screen in four variants, and the editor in four variants plus two revisions, on the redesign canvas.
- *Owner's calls:*
  - The entry is E4: the figure already dressed in the engine's real pick, with its reason, and each piece labelled to swap for yours.
  - The editor's pick was E4's drawer, revised: garments as chips that wrap to any count (shoes have ten), one line under them for the chosen garment's tell, compact colour rows.
  - Then the bigger call (D45): the per-piece "his" and "yours" states were confusing, because the app mixed what you tell it with what it tells you. So everything becomes one path, "Suggest an outfit": where you're going, then one optional page (wearing something already, jacket, weather, look, colour approach, colours to avoid), then the outfit. Wearing all four pieces gives a verdict, so check needs no path of its own.
  - Stage 1, "Where are you going?", is designed (S1d and S1f on the canvas): the events as soft tiles in three groups, and a panel beside them that says what the chosen event means (a wedding also asks day or evening), with Next. Nothing is chosen on arrival, so the panel only appears after the first tap; a pre-chosen event would quietly decide for most visitors, since people usually keep a default.
  - Stage 2 is designed (S2e): "How do you like it?", six one-line rows with their defaults selected. The owner cut the choices to what anyone can answer at a glance (D46): weather is Any, Hot, Mild, Cold or Rainy with no degrees; five looks; three colour approaches; five colour groups to avoid.
  - Then a step back (D47). Adding your own pieces on stage 2 felt wrong for the main flow, so the main path takes none of yours, and two tools sit beside it, each named by what it takes and gives: "Complete my outfit" (the piece picker drawn as P1, then where and how) and "Check my outfit" (everything you have on, then where). "Check", not "Rate", because it gives a verdict, not a score. On the result, what you touch changes and nothing else moves; "Build around this" rebuilds the rest on purpose.
- *Found along the way:*
  - The catalogue has a tell only for garments people confuse (chinos, formal trousers, linen trousers…), not for jeans, shorts or joggers. A tell drafted for jeans was removed from the canvas, because it wasn't the data's.

**Session 13i (18 Dec): the result and "Nothing fits", designed.**
- *Designed:* the result screen in three variants plus two states, and "Nothing fits" in seven variants, on the canvas's page 5. Every outfit is the engine's real output, drawn by the app's own figure compositor.
- *Owner's calls:*
  - The result is R3: the figure on its stage, flipped with arrows (six outfits, as dots); beside it the strategy name, the reason, "Why this works", and the four pieces as a list. Tapping a piece (R5) turns the list into the best options for that piece, the one in this outfit marked; "Show all", "Any shoes, any colour" and "Build an outfit around these" sit underneath. Only that piece changes.
  - "Nothing fits" is N7, then N2b. Your pieces show on the figure in full colour; the pieces nobody picked yet are greyed; a "Not for the office." stamp sits where "Classic." goes on a normal result. The card names the piece at fault, with "Swap it for me" and "Change it", and a quiet line of the events the outfit still works for. "Swap it for me" shows the fixed outfit with Undo, so your piece changes only when you say so.
- *Found along the way:*
  - In Suggest an outfit, nothing fitting is almost impossible: even no jacket at a client meeting leaves 14,000–118,000 outfits for every collared top and the sweater, and stage 2 can't avoid whites, greys or blues. It happens in Complete my outfit, where your pieces are fixed.
  - The real case drawn: a navy T-shirt under a navy structured blazer for the office. The engine's reason is formality, not colour: "The navy T-shirt is too casual for business casual." A T-shirt never fits the office, whatever its colour. The same pair has 4,287 outfits for meeting friends, and changing the T-shirt brings back 300,275.
  - Two small engine additions follow from the design: which events your pieces still work for, and a washed-colour mode for the figure's unpicked pieces.

**Session 13j (18 Dec): the last screens, listed (D48).**
- *Owner's calls:* desktop first; phones are designed after the desktop build works. Four questions settled which screens remain (D48): the theme still comes from the outfit, subtly; the Style options move to "How outfits are judged", a calm page of the rules with their sources; See all is dropped, because changing any piece already reaches every outfit.
- *Designed and approved so far:* stage 1 (S1f, S1d), stage 2 (S2f), the result (R3), changing a piece (R5), Nothing fits (N7, then N2b), and the piece picker (P1).

**Session 13k (18 Dec): the last designs, the first preferences, the card's layout.**
- *Designed and approved:* the landing (L4); "Why this works" opened (R6) and "Any shoes, any colour" opened (R7); the result in its own tint (R8, R9); Complete my outfit's pieces (CP4); Check my outfit's pieces (KP, colours on two rows) and verdict (KV7: your outfit in full, with a handle you drag from the left edge to reveal the fix); How outfits are judged (J2, the rules in groups); Saved (SV1, a grid of cards, and SV0, the empty state); the outfit card (OC11, D50); Share (SH1); every colour in the picker (MC1, D53); the small states (ST1 waiting, ST2 the Undo toast, ST3 the shortcut sheet).
- *Owner's calls:*
  - The card shows the level as a name ("Smart casual", not "3 of 5"), and the card number only in its link (D50).
  - Share is SH1: a dialog over the result with the card, the link and Download.
  - Every colour in one list (D53). The board that first showed the picker had placeholders ("15 more", six less-common colours); chinos really have 7 usual, 21 less common and 22 more. Of three ways to fit all 50 in the editor (one scrolling list, tabs, unnamed dots), the owner chose the scrolling list.
  - The shortcut sheet (ST3) lists ←/→, 1–4, S, Shift S, D, B (Saved), T, Enter, Alt ←, ? and Esc. A for See all is gone with See all (D48).
  - No colours of your own (D52). After three rounds of a chooser (sliders, a shade square, then families and tones bounded by real clothes colours), the owner asked to see the library first. All 50 colours are already reachable for a piece you own, and the engine judged a custom colour as its nearest library colour anyway, so the chooser only changed the look on the figure. It is dropped.
- *Built (while the owner was away):*
  - Jacket and colours to avoid in the engine, test-first (D51). The first test was the identity test: default preferences give exactly today's ranking.
  - The outfit card's layout, test-first (D50).
- *Found along the way:*
  - With no jacket and the neutrals avoided, whole outfits could come out empty while outfits still fit, because every classic pair needs a neutral. A fallback seed fixes it. None of the 576 combinations stage 2 actually offers (D46's five colour groups × jacket × event) ever needs it; it guards the weather and look preferences to come.
  - A few mid-tone block colours reach 4.5:1 with neither the card's ink nor its paper, only with pure black or white. A deliberately broken build proved the test catches it.

**Session 13l (19 Dec): the foundations.**
- *Designed and approved:* the foundations (canvas FD1–FD5: type, colour, controls in every state, the shared pieces, shape) and dark mode (DK1). They gather what the approved screens already use (D54).
- *Owner's calls:* dark mode keeps a stage, a step lighter than the page, with the figure drawn on it (DK1 over a pale stage or none). Text stays two fixed colours instead of being tinted per outfit; half sizes on the boards round to the nearest step.
- *Built, test-first:*
  - The new colour roles in `deriveTheme`: the stage, the fixed ink and muted text, and the accent on the stage. The tests were written first and failed; the invariant suite then checked every new role over the whole outfit space.
  - The type scale, corners, lifts, space and fixed colours in `tokens.css`, pinned by a test to what the owner approved.
  - Bricolage Grotesque, self-hosted, and a Storybook page, Foundations/Redesign (D54), which passes axe in both modes.
- *Found along the way:*
  - The dark render needed the app's own compositor: the photo's floor shadow is painted onto the stage, so a figure cut from a light board would carry a pale halo on a dark one.
  - A React gotcha: setting a font shorthand from a variable next to an unset `fontWeight` empties the weight, so Bricolage drew at 400 instead of 800. Only set a longhand when it has a value.

**Session 13m (19 Dec): the shared pieces.**
- *Built:* the controls and pieces from the foundations (FD3, FD4) in `ui/parts/`, fifteen in all, with 53 stories. Axe passes on every story in light and dark, and each was screenshot in both modes and compared with the boards.
- *Changed from the boards, on purpose:*
  - The switch's off track is a darker grey than on FD3, so the track and its knob reach 3:1 (SC 1.4.11).
  - The summary line is named by what it shows ("Meeting friends Change"), not "Change: Meeting friends". Axe flagged the first version: a voice user says what they see, so the visible words must be in the name (SC 2.5.3).
  - In dark mode the plain round button, the swatch edges and the step outlines take DK1's light edges.
- *Left out:* FD4's name tooltip belonged to MC3, which wasn't chosen; MC1 shows names under the tiles.
- *Found along the way:* the figure was always composed on the old inverted panel, so on a saved card it stood in a dark box. `OutfitView` now takes the colour to compose on (`ground="stage"`).
- *Fixed after review:* two things axe can't see, now covered by tests in `storybook.spec.ts`.
  - An unavailable control fades to 38%, and the fade took its focus ring down to 2.5:1; the round button lost the ring altogether. Focused, they now fade to 60%, which keeps the ring above 3:1.
  - Windows High Contrast replaces every background colour, so the switch looked the same on and off, and every swatch went blank. Swatches now keep their colours there, and the switch and steps use the system's own.
- *Owner's call, after the build (D55):* no "he" in the app. The word had come to mean two things, the figure and the engine, and no screen said who he was. The app now speaks as "we". The approved boards and `PieceRow` carry the new wording; the rejected boards keep the old, as history.

**Session 14 (20 Dec): the landing, the first screen of the redesign.**
- *Built, test-first:* the landing and the site header, on their own page beside the current app, and the theme taken from the outfit on screen for the first time. Until now `deriveTheme` was tested but nothing used it.
- *Changed from the board, on purpose:* on L4 the caption covered the shoes. The figure now stands above it, slightly smaller, so all four pieces show.
- *Found by looking at the screenshots:* on a 1920 px window the words and the figure drifted apart, and on narrow ones the stamp covered the jacket. The page now stops widening at 1600 px, the figure grows with the window up to its photos' height, and the stamp gets its own space on a narrow stage. Each has a browser test.
- *Owner's call (D56):* the approved header had no way to change between light and dark, though the spec asks for one. A small icon after Saved, approved on the canvas (L4 and DK1).

**Session 15 (20 Dec): Where, the first question.**
- *Built, test-first:* the screen, the flow with its address, and the texts for the eleven events the board didn't write. Each text comes from that event's section of the events report.
- *Found by the tests:* the tick on a chosen tile squeezed "Client meeting" onto a third line and moved the whole list by 7 px. The tick now sits on the name's line, out of the flow.
- *Found by looking at the screenshots:* at 1280 px some hints wrap, which put the three columns out of line. They now share their rows (CSS subgrid).
- *Worth knowing:* the engine doesn't follow these texts yet. Day or evening changes nothing so far, and meeting friends still leads with a soft blazer while the text suggests a casual jacket. The per-event leans (D41, D42) fix both, before the cutover.
- *Owner's call (D57):* nothing in the app refers to alcohol. One event is now "Meeting friends" and one brown leather is now Saddle. A test checks every event, colour and garment name, and the event texts.
- *Reworded after review:* "one step above the restaurant" meant nothing to a reader. It now says "a little smarter than the place needs".

**Session 16 (20 Dec): How, the second question.**
- *Built, test-first:* the screen, the `Choices` row, and its answers in the flow and the address.
- *Changed from the board, on purpose:* on S2f a chosen colour group shows its dots and a tick, and the row fits exactly one tick. A second would wrap the row and move the questions. The tick now takes the dots' place, so no chip ever changes width.
- *Found in review:* jumping over How in the history menu and then going forward let an older entry wipe its answers. Entries now remember when their answers were given.
- *Worth knowing:* the engine can already use the jacket and the colours to avoid. The weather, the look and the colour approach are asked but not used yet; they come with the per-event engine work, before the result screen.

**Session 17 (20 Dec): each event gets its own ranking.**
- *Built, test-first:* the events report's lean table, its ranking tests, classic pairs that count only where their garments belong, and the number of tailored jackets each event shows.
- *Changed from the research, on purpose (D58):* the report counted a classic pair wherever its garments were at least neutral. A soft blazer is neutral among friends, so it still led there. Now the event has to lean towards both pieces.
- *Found by looking at the picks:* whole outfits grew only from classic pairs, so a T-shirt with joggers could never be suggested at home. And once T-shirts did lead, all six suggestions were T-shirts with the same jeans, so the mix now limits the trousers too.
- *Found by measuring:* the first answer for an event had become two to three times slower. The search was trying classic pairs that can no longer count there. Dropping those pieces first gives the same seeds (compared over 135 combinations of event and preferences) at about the old speed.
- *Found in review:* Check could say a piece is out of place, but under a blank heading and without a way out. It now has a heading and offers a swap, and a test fails if any rule Check can report has no heading.
- *Worth knowing:* the landing's outfit is the approved one, but the engine now picks it for the everyday office, so the caption says so.

**Session 18 (20 Dec): each event gets its own colours.**
- *Built, test-first:* the report's colour table, how welcome an accent is per event, and a wedding's two palettes. An evening party now leads with a forest green sweater under a navy blazer, and dinner with a camel one.
- *Found by looking at the picks:* a light grey suit, the report's first choice for a daytime wedding, was held back by our own rule N1, "the shirt should be well lighter than the jacket". A white shirt under light grey fell short of the threshold, though nothing is lighter than white. The rule was also judging sweaters. It now judges shirts only, and white always passes.
- *Found by looking at the picks, too:* a jacket could earn a colour point and going without one couldn't, so a relaxed workplace suddenly led with a jacket. Going without now gets the same point.
- *Worth knowing:* the screen already asks day or evening, but the answer reaches the engine with the result screen. The engine's side is tested.

**Session 19 (20 Dec): the look and colour answers count.**
- *Built, test-first for the table; the ranking was tuned by reading the picks, then pinned with tests:* five looks and three colour approaches, each tried at all twelve events.
- *Found by looking at the picks:* at first Earthy led an interview with a camel blazer, and Smart-casual offered a client outfit that Check called too casual. The fix was one rule, "the event wins", instead of a patch per event.
- *Found by looking at the picks, too:* grey jeans led the rugged look, because a classic pair meant for grey trousers also accepts jeans. Keeping pairs to the look's palette only swapped the grey jeans for stone chinos in nearly every outfit, so Rugged now has no classic pairs.
- *Found in review:* without those pairs, a rugged dinner grew from a single seed, so every suggestion had loafers and chinos. It now leads with boots and includes jeans.
- *Worth knowing:* with Neutrals, many events show the same first outfit as before, because the safest outfits are already neutral. It changes the events that led with a colour: the party loses its green sweater and the family gathering its pink shirt.
- *Worth knowing:* as with the wedding question, the answers reach the engine with the result screen.

**Session 20 (20 Dec): the weather counts, and the engine work is done.**
- *Built, test-first:* the report's weather table, colours by season, the family gathering's two palettes, and the overcoat for cold days.
- *Found by looking at the picks:* on a hot day the office still led with a blazer, because a classic pair is worth more than the heat costs. Pairs now count only in clothes that suit the weather.
- *Found by looking at the picks, too:* in the cold nearly every casual outfit had grey jeans, because the grey-trousers pair accepts them. That showed up with the rugged look as well.
- *Changed from the research, on purpose (D61):* the report gave a mild day summer's colours. Here Mild stands for no season.
- *Worth knowing:* all five How answers and the wedding's time are now in the engine. They reach the screen with the result.

**Session 21 (20 Dec): the spec catches up with the redesign.**
- *Why:* `CLAUDE.md` still defined v1 as the first app (three steps, See all, the editor), behind a note saying it would change. The definition of done, the screens, the fonts and the roadmap now describe the redesign, and what only the first app does is marked as such (D62).
- *The roadmap* is one ordered list of what's left, instead of 25 numbered sessions with later ones squeezed between them. What became of the first plan is in section 9.

**Session 22 (20 Dec): the result, so the main path works from end to end.**
- *Built:* the result screen, with every How answer and the wedding's time reaching the engine.
- *Asked before it's needed:* the engine ranks while you are still answering How. Only the last question counts, so an answer that arrives late is dropped.
- *Found by looking at the screen:* the words above the options change length with every choice, which moved the options under the pointer. They now keep a fixed height while a piece is open.
- *Found by looking at the screen, too:* opening a link put a focus box round the outfit's name. The name now takes the focus only when the waiting message had it, which is what a screen reader needs.
- *Found in review:* if the engine crashed, "Try again" kept asking the crashed one. It now starts a new engine and opens the outfit you had. Four smaller cases were fixed too, such as "Show all" doing nothing on a list of six.
- *Not shown yet:* Save, Share, "Build an outfit around these" and "Where these rules come from". Each appears with the screen it opens.

**Session 23 (20 Dec): the new app goes online, at its own address.**
- *Built:* the live site now includes `next.html`. The buttons for Complete, Check, Saved and How outfits are judged are hidden until their screens exist, so nothing on the page is a dead end.
- *Owner's call:* friends try it tonight on a desktop, and it doesn't have to be perfect first.
- *Worth knowing:* every merge to `main` updates the same link.

**Session 24 (20 Dec): Complete my outfit.**
- *Built:* the pieces screen and its picker. Where, How and the result are the same screens as before, now told which question comes first.
- *Reused:* the engine already ranked around chosen pieces, and links already knew how to write some pieces without the rest.
- *How the grey works:* the figure is an ordinary outfit whose missing pieces are light grey ones. That also keeps the page's tint right, because grey adds no colour to it.
- *Decided while building:* with a jacket of your own, How doesn't ask about one. With all four pieces chosen there is nothing left to pick, so the screen says so and Next waits.
- *Found in review:* Back on the page, after "Build an outfit around these", went to the landing and lost the outfit. It now returns to the result, as the browser's Back did.
- *Plain for now:* when nothing goes with your pieces, the result says why in one sentence. The designed screen for that is still to come.

**Session 25 (20 Dec): Check my outfit.**
- *Built:* the verdict screen, the compare handle, and Undo after a change. All three ways in on the landing now work.
- *Reused:* the pieces screen from Complete, the Where screen, and the engine's check with its fixes, which dates from the first app.
- *Added to the engine:* a verdict now has points, each about one piece, with its own sentence and its fix if there is one (`Verdict.points`). Before, two pieces that were both too casual shared one sentence that named only the first. Each fix also says whether anything is left to look at after it.
- *Found in review:* a piece with no small fix was never mentioned, shoes wrong in two ways got an empty note, and pressing a change twice lost what Undo goes back to. A test now walks every top with every bottom at every event and checks that each point is said once, about the right piece.
- *Decided while building (D65):* a jacket is optional. In Complete, choosing all four pieces now offers "Check it instead".

**Session 26 (20 Dec): the figure's light, shadow and background.**
- *From the owner's first run through the whole app:* pale jackets glared, the shoe shadows looked cut out, a dark rectangle flashed round the figure when the theme changed, and the compare handle came apart from its line.
- *The glare:* on a cream blazer, 45 % of the cloth was pure white. The photos are lit from one side, and the colour was pinned to the half-shade. It is now pinned to the lit cloth, and highlights level off (D66).
- *The shadow:* the photos' own was cut out by brightness, with its noise. The app now draws one from the shoes' outline, so no photo had to be made again.
- *The rectangle:* each picture used to include the panel's colour, so it stayed in the old colour until it was redrawn. Pictures are now transparent.
- *The compare handle:* line, handle and labels are one piece that stays inside the panel. It starts about a quarter of the way in, so you can see what it does.

**Session 27 (20 Dec): the coloured backdrop (D67).**
- *From the owner's first run through the app:* dark mode was murky. Dark clothes stood on a dark panel, and the page's outfit tint was too faint to be worth it.
- *Owner's call,* from three versions compared side by side: the figure's panel takes a real colour opposite the outfit's, in both modes, and the page becomes a plain grey.
- *Why the opposite hue:* the outfit's own hue would hide it; its opposite sets it apart. It also keeps the page about the outfit, since the colour still comes from it.
- *What went:* the page used to shift its lightness to keep pale blocks visible on a tinted ground. With a plain page that step had no work left, so it was deleted.
- *The outfit card* keeps its approved pale tint (D50).

**Session 27, second part (21 Dec): everything moves (D68).**
- *From the owner's first run through the app:* nothing had a transition, from the pieces' rows to the light and dark switch.
- *Built:* one helper, `move()`, for screens, panels and rows; one stylesheet that says what glides; a fade between outfits on the figure; and quick fades on every chip, tile, tick, stamp and toast.
- *How a row can open smoothly:* the browser takes a picture of the page before and after the change, then slides and fades between the two. Each row keeps its own name during that moment, so the rows below slide down instead of jumping.
- *Found by a test:* while the browser moves those pictures, it gives every click to the page itself, so a quick press on Done did nothing. The helper now ends the movement and hands the click on.
- *Also:* a double press on Next used to be harmless because the button was gone by the second press. With a movement in between it would have skipped a screen, so the second press is ignored.
- *The figure's fade:* the two pictures are added in shares that make a whole. Laid over each other with ordinary transparency, the cloth would turn see-through halfway.
- *Then the owner asked for directions:* not everything should fade. A piece on the result now opens from the right and Back returns from the left, the questions follow one another the same way, and a row on Complete and Check unfolds downwards and folds back up. The two halves of a sliding card travel side by side; a test measures the gap.
- *Found in review:* a second press on Back while the screen was leaving added a step to the history, and a long list that arrived after its piece was closed started a movement of its own. Both have a test.
- *For tests:* every other end-to-end test asks for reduced motion and sees the page at rest.

**Session 27, third part (21 Dec): How asks nothing until you open it (D69).**
- *From the owner:* the first answers on "How do you like it?" differed row by row (Either, Any, None) and had to be read. They wanted it to look neutral and safe, and were open to hiding the options until a question is opened.
- *How it was chosen:* a comparison page with today's screen and three ideas, each working. The owner chose rows that open.
- *Built:* five closed rows, each with a hint of what it holds. Pressed, a row unfolds its answers; an answer folds it up again and shows on it, with Clear. The answers became toggle buttons: arrow keys on radios choose as they move, which would close the row on the first press.
- *Found by a test:* five chosen colour groups made the row's answer wrap to a second line and pushed the chips down while they were being pressed. Each row now keeps its words on one line, and the card beside it says them in full.

**Session 28 (21 Dec): every piece can be seen (D70), and a shorter list for v1 (D71).**
- *From the owner:* black shoes and dark suits looked like flat blocks, suit jackets blended into the trousers, and a light grey suit was hard to see. They also asked how the backdrop was worked out, and whether all the pieces counted.
- *The honest answer:* it wasn't measured. It used the average hue and a fixed lightness, and most outfits had a piece too close to it.
- *Built:* a backdrop checked against every piece in view, light on dark cloth and leather, and a jacket's shadow.
- *Worth understanding:* distance in OKLab is used here, not a contrast ratio. A ratio only sees lightness, so it would call a grey suit on a blue wall of the same lightness invisible, and the eye doesn't.
- *Owner's call (D71):* Saved and the keyboard shortcuts wait for v2. "How do you like it?" says it is optional.

**Session 28, second part (21 Dec): a calmer stage (D72) and colours by family (D73).**
- *From the owner:* the coloured arrow felt out of place, the backdrop changed before the outfit did, the colour list was cut off and scrolled badly, and the names on the comparison moved with the line. They also asked where "Optional" belongs, and whether the empty space beside the result breaks a rule.
- *The backdrop:* the figure is drawn in a worker, so it arrives a moment after the press, while the backdrop's colour changed at once. `useOutfitTheme` now waits for the same picture. A test reads both from the screen frame by frame and checks that they pass halfway together.
- *Worth understanding:* the figure fades by script and the backdrop by CSS. They match because the script's curve, 3t² − 2t³, is exactly the CSS curve `cubic-bezier(1/3, 0, 2/3, 1)`.
- *The colour picker:* chosen from a page with four working versions. The scrolling box and the code that kept jumping it to the chosen colour are both gone.
- *The names on the comparison* sit in the corners and hide while the line is over them. The handle starts a little further in, so "Suggested" shows on arrival.
- *"Optional"* now comes after the title: the question reads first, and the title starts at the same place on every screen.
- *The space beside the result* is fine: a line of text is easiest to read at a limited width. A wider stage was tried and taken back: the figure's size comes from the window's height, so it only looked smaller.

**Session 28, third part (21 Dec): screens that leave from where they are, and a verdict that adds up (D74).**
- *From the owner:* on leaving "What are you wearing?" with a row open, the page flashed, as if it closed or scrolled first. The wider stage made the outfit look tiny. "Three things to look at." showed two things above the list and one in it.
- *The flash:* it was the scroll. The browser draws the old screen's picture at the new screen's place, and the new one starts at the top, so the old picture leapt up by as much as it had been scrolled. `move()` now measures that distance and the picture makes up for it. Going Back had a second leap: the browser restores the old scroll position before the screens change, so the app now does that itself.
- *The verdict:* every point is in the card, and the number counts what is shown.

**Session 29 (21 Dec): Nothing fits (D75).**
- *Built:* the screen for when nothing goes with your own pieces (canvas N7), the swap with its Undo (N2b), and the events that would take them.
- *Measured first:* about 40% of random combinations of one to three pieces end here, so it is a main screen, not an edge case. The sample also showed what the board didn't: several pieces at fault, two that clash, and a colour that is too casual when the garment isn't.
- *How the blame works:* `whyStuck` lets go of one piece at a time and ranks what is left. If one is enough, that one is at fault. If not, it tries two. This always finds the smallest answer, and a test checks that letting go of the blamed pieces really does leave outfits.
- *The reason for a clash:* the other pieces aren't picked yet, so a rule only counts if it breaks whatever they are. It is tried against 200 spread-out outfits, and only a rule that fails in all of them is given.
- *Dropped:* a state for "your preferences are to blame". It can't happen.

**Session 30 (21 Dec): Check says the biggest problem first (D76).**
- *From the owner:* a T-shirt and shorts at a client meeting got a flat list of five small points, while Nothing fits says plainly what is wrong.
- *Why they differed:* Check was written on 10 December as a checklist of every rule, and its board showed an outfit with one small flaw. Nothing in the log gives a reason for the difference.
- *Built:* `atOdds` looks for pieces the event rules out, then for pieces that clash. Only when there are none does the old verdict speak.
- *Worth understanding:* the change on offer used to be the nearest garment that fits, piece by piece. Now the ranking picks the best outfit around the pieces that stay, so the new ones also go with each other.

**Session 31 (21 Dec): How outfits are judged (D77).**
- *Built:* the page of rules with the shoe school and the warm and cool option, the links to it from the header and from a result, and Back to wherever it was opened from.
- *The words* are written for the page; the tier and the sources come from the engine. Writing the list next to the engine's showed that events, weather and looks had no place on the board, so they got a group.
- *Worth understanding:* the browser's history does the work of Back. Each entry remembers the screen it was opened from, so this page needs no idea of where it sits. Ranking keeps running behind it, so a changed option has usually settled by the time you return.

**Session 32 (21 Dec): Share (D78).**
- *Built:* the card's drawing, the dialog, the link and the download.
- *Owner's calls:* the card takes the app's backdrop colour instead of its pale tint, and shows no address until there is a domain.
- *A bug worth understanding:* the dialog first showed the card as a saved picture. Opened again, it took a second to appear, and now and then never did. Chrome treats saving a canvas (`toBlob`) as work for when the page is idle, and a page with nothing moving on it can wait a long time for that. Painting straight on the canvas in the dialog needs no saving, so the card is there at once.

- *Then, from the owner's review (D79):* Share moved to the top of the result, opening a piece no longer moves anything, the Share dialog got a new layout (the owner's pick of three), How outfits are judged got its title on one line, and a skeleton replaced the colour blocks.
- *How the skeleton works:* its outline was traced once from the photos' masks and is kept as three SVG paths in the code (`outline.ts`). A picture would have had to load, which is the very thing being waited for. The light is a slanted white gradient that slides across, clipped to the outline. One skeleton often replaces another, first while ranking and then while drawing, so each starts its light at the point the page's clock says and they look like one.
- *Why opening a piece moved the page:* the words were centred in the window while the list was showing, but started from the top, under reserved space, once a piece was open. Two layouts for one screen meant a jump between them at most window sizes. Now there is one.

**Session 33 (21 Dec): the cutover (D80).**
- *Built:* the redesign is the site, and the first app is deleted: its screens, state, tests, fonts and colour roles, and the parts of the engine only it used.
- *From the owner:* keep a record of the old app before it goes. Every main screen of both apps was photographed at two widths in both modes, with a working copy of both, kept locally. The last commit with both apps is `d0b280d`.
- *How we know nothing changed:* the new app's screens were photographed again after the deletion and compared pixel by pixel with the ones from before. They match, except that How outfits are judged and the phone view of Where grew by a pixel or two: some of their lines had borrowed their height from the old app.
- *Worth understanding:* deleting code safely is mostly finding out what still uses it. A script listed every export that nothing in the app imports, and it was run again after each round, since each deletion exposes the next. That is how the paged list, the contrast filter and the first explanation of an empty result turned out to be unused, and with them the last use of Zod.
- *A speed test that failed for a good reason:* it failed only on GitHub, on its slower machines, and by little. Its limit was set when drawing the figure took 57 ms. The softer light and the jacket's shadow had since made it 140 ms, which a fast machine still passed. Three quarters of that was blurring the shadows. The blur now works out a row's mirrored ends once instead of at every pixel, skips empty rows, and reads memory in the order it lies. Drawing takes about 60 ms again, every pixel is the same, and the limit didn't move.
- *Before phones, not after:* designing phones first would have meant keeping two apps working through it, and the site's own address would have kept showing the old one.

**Session 34 (21 Dec): phones (D81).**
- *Built:* the phone layouts for every screen, from the approved drawings, and the phone's own share menu.
- *From the owner, while it was being built:* should the figure shrink when the sheet comes up, or stay large underneath? Both, by purpose. For reading, the sheet covers it. For changing a piece it shrinks, because the sheet would hide the very shoes being chosen.
- *How we know the desktop didn't change:* 21 screens and states were photographed at three widths in both modes before the work and after it, and compared pixel by pixel.
- *Worth understanding:* a browser reads a quick flick as a scroll that is still gathering speed, and takes the next tap for a finger stopping it. So after swiping to the next outfit, the first tap on an arrow did nothing. A test with real touches found it (0 of 40 taps arrived), and stopping the browser from the first movement fixed it (40 of 40). Stopping it later, or at the end, was too late.
- *Also worth understanding:* on a phone the figure and the details compete for one small screen. Desktop shows both side by side; a phone has to decide which one matters at each moment. Most of D81 is that decision, screen by screen.

**Session 35 (22 Dec): the accessibility audit and Storybook (D82).**
- *Built:* a check of every screen for what axe can't see, and fixes for what it found; Storybook turned into documentation, with a page per component.
- *What the audit found:* at 320 px wide (a laptop at 400% zoom) the landing and Your pieces scrolled sideways; rows and the phone's summary cut their text with "…"; in Windows' contrast themes the filled buttons lost their edges; the figure was described as "Outfit: Soft blazer, Olive; …"; and the compare line could only be dragged or moved by keys. All fixed, and `reflow.spec.ts` keeps the first two from coming back.
- *What it didn't find:* keyboard order, focus, headings, titles and landmarks were already right on every screen.
- *Worth understanding:* axe reads the page's code, so it catches a missing name or a low contrast, but not text that is cut short, a page that only fits at one width, or a description that is correct but hard to listen to. Those need the page drawn and used: at 320 px, with wider spacing, in forced colours, and read out. That is why WCAG checks like reflow are tested by measuring the page, and why a person still listens once.
- *Also worth understanding:* Storybook 11 sorts its sidebar when it builds its index, on the server, so the order set in the preview file had been silently ignored. It lives in `main.ts` now.
- *The owner's screen-reader pass,* with Orca and `docs/screen-reader-pass.md`: every control, opening and closing was read and announced correctly.

**Session 36 (23–24 Dec): the README, two guides and the name (D83, D84).**
- *Built:* the README as a case study, with a guide to the engine (`docs/engine.md`) and one to the photo figure (`docs/figure.md`); one private folder for everything local. The app has its final name, SuitTheDay.
- *From the owner:* the README should be plain and specific, and in the first person. The name and the domain are settled before launch.
- *How we know only the name changed:* every screen's tests passed again, and the header and the card were photographed before and after.
- *Worth understanding:* GitHub Pages serves a project at `/<repository>/`, and Vite writes that path into every file the page asks for. So the repository's name and `base` in `vite.config.ts` have to change together, or the page loads and none of its scripts do.

**Session 37 (24 Dec): a stamp that is earned (D85).**
- *Built, test-first:* `stamp.ts`, which decides who gets a stamp, and a second word, "Effortless.", for casual outfits.
- *From the owner:* "Classic." reads well on a suit and oddly on a T-shirt and jeans. The casual word should be a single one that wouldn't fit a suit.
- *Found by counting:* the word was only part of it. 70 of the 78 outfits suggested first were stamped, because the check was "does it hold a classic pairing?", and nearly every good suggestion holds one: that is why it ranks high. 23 are stamped now.
- *Worth understanding:* a signal made for ranking isn't automatically right for a label. The pairing bonus only has to put good outfits first, so it is fine for most of them to have it. A label has to tell outfits apart, so it needs a stricter question of its own.

**Session 38 (24 Dec): suittheday.com (D86).**
- *Built:* the app is served from the root of its own domain instead of `/suittheday/` on GitHub's.
- *From the owner:* the card keeps its old look. The address was tried beside "SuitTheDay" and cut: the name alone looks better.
- *Outside the code:* the domain's DNS records point at GitHub Pages, GitHub makes the HTTPS certificate, and Pages now publishes only what our own workflow builds. Before, it also published the raw repository after every merge, a blank page until the real build replaced it.
- *Worth understanding:* a domain does two separate jobs. DNS tells a browser which servers to ask, and the Pages setting tells those servers which site the name belongs to. Both have to be set. The third part is ours: Vite writes the path the site lives at into every file it builds, so moving from a folder to the root needs a new build.

**Session 39 (25 Dec): the link preview (D87).**
- *Built:* the picture and words that WhatsApp, LinkedIn and others show for a pasted link, as tags in `index.html`.
- *Owner's call:* one outfit, large, picked from four drawings that were also compared at the size of a chat.
- *Worth understanding:* these apps read the page's HTML without running its scripts. So the tags have to be in `index.html` itself, with the picture's full address, and every link to the app shows the same preview, whichever outfit it opens.

**Session 40 (25 Dec): collars (D88).**
- *Built, test-first:* the back of a jacket's collar now goes behind the shirt. On the suit and both blazers it lay in front.
- *From the owner:* a strip at the back of the suit's collar looked like a label. It was the photo's hanging loop, cut out by mistake, so the shirt showed through. Two repairs of the loop were turned down for a better reason: the shirt was still cut off in a straight line, which no real collar is.
- *Worth understanding:* the photos were right all along. Every shirt had its whole collar, round the back of the neck, but the jacket was painted over it. A flat picture of clothes is really a set of layers, and a jacket is on two of them: its back goes behind the neck and its front over the chest.
- *Found in review:* a browser keeps pictures for ten minutes, so new code could have met an old picture just after a release and drawn it far too dark. The pictures' addresses now carry a version (`?v=…`), a hash of the files, which changes whenever they do.
- *How we know nothing else moved:* the bake was first run unchanged and gave exactly the same files. Afterwards only the seven jackets' files differ, and every top was looked at under every jacket.
- *The pictures in the README and the guides* that show a jacket were retaken: seven of them. Compared with the old ones, only the necks changed, and the light map's inside. [`figure.md`](figure.md) has two lines corrected to match.

**Session 41 (25 Dec): a close look at every garment (D89).**
- *How:* all 29 garments, each in its lightest, middle and darkest suggested colour, on the backdrop the app gives it, beside the original photo.
- *Fixed, test-first:* a thin line of backdrop between a sneaker and its sole; desert boots whose crepe sole took the boot's colour; T-shirts cut straight below short jackets; a torn-looking cuff on the blazers.
- *The owner's call:* white and cream clothes were flat on their lit side, so a cream blazer had no lapel. Of two repairs, they chose the softer light over the whole garment.
- *Worth understanding:* a screen can't go brighter than white. A colour close to it has no room for highlights, so the detail has to come from below: the cloth starts slightly darker, and the seams and folds have somewhere to go. Photographers do the same when they expose for a white shirt.
- *Worth understanding:* two soft edges that meet never quite cover what's behind them. Half of a half still lets a quarter through. So one of the two has to carry on under the other. It was the collar's fold last time and the sneaker's sole this time.
- *Caught in review:* widening the T-shirts' columns let a sweatshirt's own sleeve show under a denim jacket's arm. There the jacket's lowest point is its sleeve, not its hem. The top now starts at the hem (`jacketHem` in `plan.ts`), with a test for every long-sleeved top.
- *A new Derby photo:* it should be smooth leather, but it looked like suede. The owner made a new photo from the old one, with a dark sole like the Oxford's. Only the Derby's two files changed in the bake.

**Session 42 (25 Dec): speed (D90).**
- *Measured first:* on a slow phone connection the landing's words took 1.3 s but its first outfit 4.7 s. All three outfits were downloading at once, so none could finish early, and before that the network sat idle while the app started.
- *Built, test-first:* a queue in the figure worker, drawing ahead, the skeleton for slow photos, an early start for the landing's first outfit, and smaller photos. The browser tests cut the network off and then flip through the outfits, which only works if they really were ready.
- *Worth understanding:* doing everything at once is the slowest way to finish the first thing. Three downloads that share a connection all end at the end. One after another takes the same time overall, but the first is done in a third of it.
- *Worth understanding:* "sooner" can be a mistake. Asking for the photos together with the app's code brought the outfit forward and pushed the words back by 1.5 s. Only measuring both showed it.
- *Worth understanding:* lossless means every pixel comes back exactly. PNG and WebP both promise that; WebP is just better at describing the same pixels in fewer bytes. A script compared all 66 pictures before the PNGs were deleted.

**Session 43 (25 Dec): a new landing on phones (D91).**
- *Why:* on the owner's phone the row of outfits looked small. The browser's own bars take a third of what a phone's size on paper suggests: 636 px of height were left, not 844. The bar with three buttons took 150 of them.
- *Built, test-first:* the cover the owner picked from four live drawings. The tests now also run at that phone's real size.
- *Worth understanding:* the theme had to move. `App` used to colour the page from one fixed outfit; now the landing does it, since only the landing knows which day is showing. The rule is to keep a decision next to what it depends on.
- *Worth understanding:* "Wedding" is wider than "Office", so one font size can't suit both. CSS can size text by the screen but not by the word, so `useFit` measures it before the browser paints. It measures again when the font arrives or a reader widens the letters.

**Session 44 (25 Dec): the figure keeps its size on phones (D92), and a clean fold on every collar (D93).**
- *Built, test-first:* changing a piece no longer shrinks the outfit. It slides up at full size until that piece is above the options. The test opens all four pieces at three phone sizes, and checks that the piece shows from top to bottom each time.
- *From the owner:* the left side of a shirt's collar looked wrong. The first fix was in the wrong place: it added an edge lower down, which the collar didn't need, and it was taken out. The owner then circled the spot: the top of the fold, which ended in a dark smudge.
- *Worth understanding:* the photo was right, and our own cleaning step spoiled it. To remove a faint white glow, the step matched each garment's edge to the cloth beside it. On a narrow fold, the cloth beside it is the dark inside of the neck. Comparing the original photo with what the app loads showed it straight away. A test now checks that the fold stays light to the top.
- *Worth understanding:* the slide needs no JavaScript to work out where the figure goes. It is one CSS `max()` and `min()`: put the middle of the piece in the middle of the space, but never drop the shoulders below the top of the screen or lift the feet clear of the sheet. The stage says only which piece is open and how tall the figure is.
- *The pictures in the README and these guides, and the link preview,* are drawn again with every change to the clothes so far.

**Session 45 (26 Dec): the logo (D94), and what search engines read (D95).**
- *Built, test-first:* the owner's pick from three rounds, a navy jacket over a white shirt, as one small drawing (`public/favicon.svg`) and the icons made from it. The test follows every link in the page's head and in the manifest, and checks that each picture loads at the size it claims.
- *Worth understanding:* one icon isn't enough. Most browsers take the SVG, which is sharp at any size. The `.ico` is for whatever can't read one, iPhones want their own 180 px picture and round its corners themselves, and Android reads a list (`site.webmanifest`). One of Android's has no rounded corners either (`maskable`), because each phone cuts icons to its own shape.
- *Worth understanding:* at 16 px, a line that falls between two pixels turns into a grey blur. The drawing is 64 units wide, so one pixel is four units, and the trousers start at 48: exactly on the edge of the twelfth pixel.
- *Also built, test-first:* the home page's new title, the site's name for Google, a sitemap and a robots file, a line for browsers without JavaScript, and wrong addresses that open the home page.
- *Worth understanding:* GitHub Pages only hands out files, so it can't send a wrong address elsewhere itself. It shows `404.html` instead, and ours has one line of script that replaces the address with the home page. Search engines still get the 404 code, so they know that the page doesn't exist.
- *Worth understanding:* most sites name one official address per page (`rel=canonical`), so that Google doesn't see copies. We leave it out on purpose. The Share button in some phone browsers sends that address instead of the one on screen, and a shared outfit would be lost.

**Still to come:**
1. Launch polish.

Then v2: Saved, and the keyboard shortcuts.

Later: going without shoes at home, a leather jacket and a roll-neck.
