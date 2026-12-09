# Claude Design prompts

> **History (2026-12-09).** The design these prompts produced is approved and exported to the local, git-ignored `design-reference/`, and it changed several things these prompts describe (a three-step start, no pins, no Guided/Custom switch, no palette strip). Build from `design-reference/design-handoff.md`, not from this file.

Rewritten 2026-12-08 for deterministic ranking, visible alternatives, the occasion control, the 48-colour / 29-garment catalogue and the outfit card.

Paste these into one Claude Design project, in order. Prompt 1 carries all the context; prompts 2–5 build on it. Approve each round before moving on. Prompt 5 (the card) can run in its own project if you prefer, after prompt 1 has fixed the fonts. When you're done, bring back the list at the bottom.

---

## Prompt 1: Foundations and the desktop main screen

```
Design the desktop main screen (1440 px wide) for StyleVersed, a web app that matches men's outfits by colour and explains why they work.

WHAT IT DOES
You pin one or more pieces: a garment, a colour, or both, in any of four slots (Layer, Top, Bottom, Footwear). You choose an occasion: Lounge, Casual, Smart casual, Business casual, Business formal, or Any. The app ranks every outfit that fits, using researched menswear conventions, and shows:
- THE BEST MATCH on stage, with a strategy name ("Business Classic", "Colour Pop", "Tonal Earth"), a one-sentence reason, and a "The Classic Choice" seal when it holds a textbook pairing.
- 5 RANKED ALTERNATIVES, always visible (never behind a button), chosen to be different from each other. They are described as bolder or softer, not worse.
- SHOW MORE, which pages through the full ranked list. Nothing valid is ever hidden.
- SWAPS: for the outfit on stage, each piece you didn't pin can be swapped for its own ranked options.
Results are deterministic: the same input always gives the same order. There is no "re-roll".
Custom Mode lets you build anything; convention breaks show as gentle notes, never blocks.
Share offers Copy link and Download card (a collectible outfit card, designed separately in prompt 5). Outfits can be saved to a Lookbook.

THE 15-SECOND TEST
A non-technical visitor must understand the app within 15 seconds of first load. On first load a result is already on screen: a White Oxford button-down is pinned, the occasion is Smart casual, and the best match plus 5 alternatives are showing. The visitor should see at once that changing the pinned piece or the occasion changes the results.

WHAT GOES ON THE SCREEN (you decide the layout)
- Inputs: the four slots, each with a garment select, a swatch picker (grouped by family, searchable by name), and pin toggles for the garment and the colour. Layer can be "None". Also the occasion control, the Guided/Custom switch, and style options (Shoe school: Continental or English; Temperature-matched: off/on, marked "weakly sourced").
- Stage (the hero): the outfit figure, the strategy name, the reason, the Classic seal, a palette strip, and small rule tags.
- The 5 alternatives: each needs a mini figure or colour strip, a strategy name, and the four pieces in words. Selecting one puts it on stage.
- Show more, and the swap lists for the outfit on stage.
- Top bar: wordmark, Share (Copy link, Download card), Save, Lookbook, light/dark toggle, "?" for keyboard shortcuts.
The engine runs in the background, so results update almost instantly; no loading spinners are needed.

THE OUTFIT FIGURE (no garment artwork, on purpose)
A stylised standing figure built only from flat colour blocks in a fixed-ratio box:
- Top: a block across the upper body.
- Layer: when present, panels framing the top, like an open jacket. It's told apart by shape, never by changing its colour.
- Bottom: a taller block split into two legs.
- Footwear: two small shapes under the legs.
- A suit is one garment that fills both Layer and Bottom in the same colour.
Every block has a visible caption with the garment name and colour name, so colour is never the only cue. Flat colour only: no gradients, shading or texture. Each block shows its swatch's exact colour.

PALETTE STRIP
4–6 stops ordered from light to dark: the outfit's colours plus mixed midpoints between them, each labelled with its name and OKLCH value in small type.

THE THEME COMES FROM THE OUTFIT (the most important constraint)
There is no fixed brand colour. Every UI colour is generated from the outfit on stage:
- Surface: near-neutral, tinted very slightly toward the outfit's dominant hue. Light mode is about 96% lightness, dark mode about 19%.
- Text: the same hue at very low chroma, at least 4.5:1 against the surface (aim for 7:1 on body text).
- Accent (focus rings, primary button, selected states): the outfit's most colourful colour, adjusted in lightness to reach at least 3:1.
- The outfit is always the most colourful thing on screen. The UI around it stays quiet and matte.
So design with token ROLES, not fixed colours: surface, surface-raised, border, text, text-muted, accent, accent-text, focus-ring. Show how each role is derived, not only its value.

TYPOGRAPHY (please explore and recommend)
Fonts are a key decision for this product. Three roles: a strong display face for headings and strategy names; an expressive face for the reason sentence and styling notes; a small, precise face for colour names, values and tags. Starting idea: a heavy grotesk, an italic serif and a monospace (for example Inter Tight or Hanken Grotesk 800, Instrument Serif Italic, JetBrains Mono). Other free Google Fonts / Fontsource families are welcome; say why they fit. The same fonts will be used on the outfit card.

ACCESSIBILITY (WCAG 2.2 AA, non-negotiable)
- Text ≥ 4.5:1; outfit blocks and controls ≥ 3:1 against the generated surface. A block that would fall below 3:1 gets a thin outline in its own hue.
- A two-tone focus ring that works on any surface. Targets at least 24×24 px.
- Every swatch is named; the selected swatch is shown by more than colour. Pin toggles show their state by more than colour (icon change plus label).
- The alternatives are a real list; each item has a full text name.

AESTHETIC
A quiet, matte workspace where the colour comes from the outfit. Richness lives in detail: the figure, the palette strip, the states, the ranked list. No decoration for its own sake, no illustrations, no stock photos.

BUILD CONSTRAINTS (so it can be built as designed)
Plain CSS with oklch() colours; no images in the figure; no gradients on garment blocks. Garment and colour names come from the data below; please don't invent others.

DRAW THE SAME SCREEN WITH 3 INPUTS × LIGHT AND DARK (6 frames), so we can see the generated theme hold up. The reasons and alternatives are sample copy; the engine writes the real ones.

1) First load (light-toned): pinned White Oxford button-down, Smart casual
   Best match, "High Contrast", Classic seal:
   Layer: Unstructured blazer, Navy #1f2a44 · Top: Oxford button-down, Optic White #f4f5f0 · Bottom: Wool trousers, Mid Grey #848182 · Footwear: Penny loafer, Tobacco #755139
   Reason: "The navy blazer with grey trousers is the classic separates pairing; tobacco loafers sit easily under mid grey."
   Alternatives:
   - Denim Anchor: no layer · OCBD Optic White · Jeans Indigo Rinse #233658 · Suede chukka Chocolate #5c3e35
   - Balanced Neutrals: no layer · OCBD Optic White · Chinos Khaki #baaa91 · Penny loafer Cognac #97572b
   - Soft Contrast: Unstructured blazer Olive #646a45 · OCBD Optic White · Chinos Stone #d4cab0 · Suede loafer Snuff #8b6a4f
   - High Contrast: Sport coat Camel #b4835b · OCBD Optic White · Wool trousers Charcoal #434447 · Derby Espresso #40312f
   - Colour Pop: Chore jacket Forest #335749 · OCBD Optic White · Chinos Stone #d4cab0 · Leather sneaker Optic White

2) Dark outfit: pinned Charcoal suit, Business formal
   Best match, "Business Classic", Classic seal:
   Suit, Charcoal #434447 (fills Layer and Bottom) · Top: Dress shirt, Light Blue #c7dbea · Footwear: Cap-toe Oxford, Black #1b1b1d
   Reason: "The city uniform: a charcoal suit, a shirt well lighter than the jacket, and black Oxfords."
   Alternatives: white dress shirt with black Oxfords; pale pink dress shirt with espresso Oxfords; light blue with chocolate Derbies; white with black Chelsea boots; cream with espresso Derbies.

3) Saturated outfit: pinned Coral dress shirt, Business casual
   Best match, "Colour Pop":
   no layer · Top: Dress shirt, Coral #e9897e · Bottom: Wool trousers, Sand #d1be9b · Footwear: Derby, Chocolate #5c3e35
   Reason: "The coral shirt is the only colour; sand trousers and chocolate Derbies keep everything around it quiet."
   Alternatives: Navy wool trousers + espresso Derbies; Mid Grey wool + chocolate Derbies; Navy sport coat + Mid Grey wool + espresso Derbies; Stone chinos + tobacco loafers; Light Grey wool + black Derbies.

Rule tags look like: HIGH CONTRAST · BALANCED · SOFT · TONAL · DOUBLE DENIM · FORMALITY 4 · CLASSIC.

THE FULL COLOUR LIBRARY (for the swatch picker, grouped by family)
Core neutrals: Optic White #f4f5f0, Cream #f5ecd2, Ecru #e6dac4, Light Grey #c5c6c7, Mid Grey #848182, Charcoal #434447, Black #1b1b1d, Navy #1f2a44
Blues and denim: Light Blue #c7dbea, Sky Blue #adbed3, Chambray #9eb4d3, Cornflower #7391c8, Light Wash #7ba0c0, Mid Wash #4a638d, Dark Wash #35465e, Indigo Rinse #233658, Washed Black #2b2e33, Slate #677283
Earth and browns: Stone #d4cab0, Sand #d1be9b, Khaki #baaa91, Camel #b4835b, Tan #a47149, Snuff #8b6a4f, Taupe #7b6660, Cognac #97572b, Tobacco #755139, Chocolate #5c3e35, Espresso #40312f, Olive #646a45, Moss #858961
Statement: Sage #adbba1, Forest #335749, Teal #478589, Petrol #18454b, Pale Pink #f8d7dd, Dusty Pink #dcb1af, Lavender #d2c4d6, Salmon #d29b83, Coral #e9897e, Terracotta #c26a5a, Rust #b55a30, Brick #a14d3a, Burgundy #64313e, Oxblood #70393f, Mustard #c6973f, Ochre #d6af66, Aubergine #462639
(48 colours. Each garment offers only the colours it really comes in, so a picker shows 3–30 at a time. Show how a long family list stays scannable.)

GARMENTS (29)
Layer (or None): Suit (fills Layer + Bottom), Sport coat, Unstructured blazer, Chore jacket, Denim jacket, Bomber jacket, Overcoat
Top: Crew-neck tee, Sweatshirt, Pique polo, Oxford button-down, Dress shirt, Crewneck sweater
Bottom: Sweatpants, Chino shorts, Five-pocket jeans, Chinos, Linen trousers, Wool trousers
Footwear: Cap-toe Oxford, Derby, Penny loafer, Chelsea boot, Suede loafer, Suede Chelsea boot, Suede chukka, Leather sneaker, Canvas sneaker, Running sneaker

Show the token roles and type scale next to the frames.
```

---

## Prompt 2: Component states

```
Using the approved main screen, make a component sheet showing every state in both light and dark themes, under input 3 (the saturated coral outfit) and input 2 (the dark charcoal suit):

- Slot: default, focused, garment pinned, colour pinned, both pinned, Layer set to None, and a suit selected (Bottom shows it's filled by the suit).
- Swatch picker: one family expanded; swatches at rest, hover, keyboard focus and selected (selection shown by more than colour); the search field with a match by alias (typing "beige" finds Sand).
- Garment select: closed and open.
- Pin toggle: off, on, focused. The state must read without colour (icon plus label).
- Occasion control: each of the six values selected, plus focus.
- Guided/Custom switch and the style options (Shoe school, Temperature-matched with its "weakly sourced" label).
- Alternative item: rest, hover, focus, selected (on stage), and "already shown" inside the Show more list.
- Swap list for one slot: closed, open, an option focused.
- The Classic seal, rule tags and the palette strip at small sizes.
- Buttons: primary, secondary, icon-only: rest, hover, pressed, focus, disabled.
- Toasts: "Link copied", "Card saved", "Saved to Lookbook", and "That link couldn't be read, so here's the starting outfit".
- Focus ring: the two-tone ring on light surfaces, dark surfaces, and on top of an outfit block.
```

---

## Prompt 3: Remaining screens and states

```
Using the approved system, design these desktop states:

1. Show more open: the full ranked list paged 10 at a time (ranks 7–16 shown), with the outfits already on screen marked, and a clear way back.
2. A swap list open: the user opened Footwear on the coral outfit and sees its ranked options, best first, each with a short reason tag.
3. Custom Mode with notes: the user built Khaki chinos + Black penny loafers + Ecru crew-neck tee. Show informational notes, never errors or blocks, naming the school, e.g. "Black shoes read business and khaki reads casual, so most guides suggest brown here. (One school: Ape to Gentleman, Gentleman's Gazette.)"
4. No results: the user pinned Sweatpants and a Cap-toe Oxford at Business formal. Explain kindly why nothing fits and suggest which pin to release ("Unpin Sweatpants to see 214 outfits").
5. Editing Bottom while a suit is selected: show your recommended behaviour, either releasing the suit (and what the Layer becomes) or blocking the edit with an explanation. This is an open product decision; show the option you think is clearer.
6. Lookbook open, with 5 saved outfits (mini figure or colour strip, name, date) plus rename, open and delete. Also the empty Lookbook.
7. Keyboard shortcut sheet (opened with "?"): 1–4 focus slot · G pin garment · C pin colour · J / K next / previous alternative · O occasion · M Guided/Custom · S save · Shift+S copy link · D download card · B Lookbook · ? this sheet. Include a switch to turn single-key shortcuts off.
8. The theme toggle mid-switch: light and dark have identical layout (zero shift).
```

---

## Prompt 4: Mobile

```
Adapt the approved design to a 390 px phone, and check it still works at 360 px:

- The stage stays on top with the figure, strategy name, reason and Classic seal.
- The 5 alternatives become a swipeable or scrollable row (or another pattern you prefer) directly under the stage; Show more opens a full-screen sheet.
- Inputs (slots, occasion, mode, style options) move into a bottom sheet or tab bar; the swap list opens in a bottom sheet.
- Share uses the phone's native share sheet for the card.
- All touch targets are at least 44 px.
Show the main screen, the inputs sheet with the swatch picker, a swap sheet, and the Lookbook, in light and dark, with inputs 1 and 3.
```

---

## Prompt 5: The outfit card

```
Design the StyleVersed outfit card: a downloadable image of one outfit, made to be collected and shared, like the trading cards people kept as kids. It is NOT a screenshot of the app. Use the fonts approved for the app.

FORMAT
Portrait, trading-card ratio, 1080 × 1512 px (5:7). It must read at full size and as a small thumbnail in a chat.

CONTENT (every value is real; nothing invented)
- The outfit figure (the same flat colour-block figure as the app), as the hero.
- The card's name: the strategy name ("Business Classic", "Colour Pop", "Tonal Earth").
- A card number from the outfit (e.g. "No. 0421"), stable for the same outfit.
- The "set": the occasion (Smart casual, Business formal…).
- The four pieces in words: garment + colour name.
- The palette: each colour as a chip with its name and OKLCH value.
- Stats, all computed from real values, shown like a card's stat block:
  Formality (1–5) · Contrast (High / Balanced / Soft, with the lightness gap) · Intensity (how saturated the outfit is) · Classic pairs (how many textbook pairings it holds).
- The one-sentence reason.
- The StyleVersed wordmark and a short link line.
- A special finish for Classic outfits (the top pick holding a textbook pairing): a foil-like border, seal or treatment that makes them feel rarer. It must still be drawable with flat shapes and simple gradients on a canvas.

CONSTRAINTS
- Drawn by code on a canvas: shapes, text, flat fills and simple linear gradients only. No photos, no textures that need image files, no blur effects.
- The card's frame and background take their colours from the outfit (the same way the app's theme does), so every card looks different, but the outfit stays the most colourful thing on it.
- Text ≥ 4.5:1 and stats readable without colour.
- Long names must fit: test with "Suede Chelsea boot · Washed Black" and "Unstructured blazer · Terracotta".

DRAW 4 CARDS: the three outfits from prompt 1 (navy blazer + white OCBD + mid-grey trousers + tobacco loafers; the charcoal suit; the coral dress shirt), plus one Classic and one non-Classic side by side, so the special finish is clear. Show each on a light and a dark background (a chat or camera roll).
```

---

## Bring back

1. The approved frames, exported as a Claude Design handoff bundle, HTML or images. Code is the source of truth once built, so exact pixels matter less than layout, hierarchy and states.
2. The chosen fonts (family and weights).
3. The token roles and how each one is derived from the outfit.
4. The starter pin for first load (the candidate is a White OCBD at Smart casual).
5. Your choice for editing Bottom while a suit is selected.
6. The approved card design, with its sizes and stat block.
7. Anything the design changed from CLAUDE.md, so I can log it in `docs/decisions.md`.

---

## Prompt 6 (2026-12-10): plain garment names and "Can't find your colour?"

> Update the approved StyleVersed design (step 3, pieces, and the swatch picker) for two additions. Keep everything else as approved.
>
> 1. **Plain names with precise terms.** Each garment now has a plain name shoppers use ("Formal shirt"), a precise term ("Dress shirt") and, for garments people confuse, a one-line "how to tell" ("A plain collar with no buttons on the tips, and smooth or slightly shiny cloth."). In the garment select, show the plain name, then the term in smaller, quieter type after it. Show the "how to tell" line for the highlighted option, on desktop and in the phone sheet. Confusable groups: formal vs casual shirt; the two formal lace-ups (closed vs open lacing); leather vs suede loafers; the Chelsea boots and the desert boot; the three jackets (suit, structured blazer, soft blazer); chinos, formal trousers and linen trousers; the sneakers. Longest plain name: "Open-lace formal shoe".
> 2. **"Can't find your colour?"** At the end of the swatch picker, a quiet link opens a colour chooser (the platform's own is fine). After choosing, show the chosen colour exactly as picked, next to the library colour it will be judged as, with one sentence: "We'll judge this as Burgundy, the closest colour formal shirts come in." The user can accept or pick a library swatch instead. The picked colour, not the library one, appears on the outfit figure. Colour is never the only cue: both swatches are named.
> 3. **Search hint.** The picker's search now understands family words ("green", "brown") and shop names ("wine", "mocha", "gray"). When a typed colour isn't sold for that garment, it selects the nearest one and says so in a short line under the search field.
>
> Show desktop and a 390 px phone, light and dark themes, and the states: name list with a highlighted option and its tell; the colour chooser open; the "We'll judge this as…" confirmation.
