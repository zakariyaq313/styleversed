# SuitTheDay

SuitTheDay suggests outfits for men. You choose where you're going, and it shows a complete outfit on a figure, with five alternatives and a short explanation of why each one works.

**[Open the app](https://zakariyaq313.github.io/suittheday/)** · [Design system (Storybook)](https://zakariyaq313.github.io/suittheday/storybook/)

![Twelve outfits the app suggests, one for each event: travel day, job interview, everyday office, relaxed workplace, client meeting, wedding guest, dinner out, meeting friends, family gathering, weekend out, at home and evening party. Each stands on the backdrop the app chose for it.](docs/images/twelve-events.webp)

*One suggestion for each of the twelve events, on the backdrop the app chose for it.*

## What it does

There are three ways to use it:

![Suggest: say where you're going and we pick the whole outfit, here for an evening party. Complete: add what you already have, a burgundy sweater, and we pick the rest, dark jeans and white sneakers. Check: add everything you're wearing and we find the smallest fix, here brown shoes in place of black ones with khaki chinos.](docs/images/three-ways.webp)

**Suggest** is the main one. You choose an event, and you can also say how you'd like to dress: with or without a jacket, for the weather, in a particular style, with a colour approach, or avoiding some colours. SuitTheDay ranks every outfit that suits, then shows the best one and five alternatives that look different from it. Each comes with a short explanation, and any piece can be changed.

![The result screen on a desktop and a phone: a figure in a navy soft blazer, camel sweater, light grey chinos and espresso loafers, named "Balanced Neutrals", with the reason it works for dinner out.](docs/images/hero.webp)

**Complete** works the same way around the pieces you already have. **Check** tells you whether your outfit works, which rule each point comes from, and the smallest change that would fix it.

An outfit can be shared as a link, which opens the same outfit, or downloaded as a card:

![Three outfit cards: Denim Anchor for a travel day, Balanced Neutrals for dinner out, and Colour Pop for an evening party. Each shows the outfit beside a column of its colours, named.](docs/images/outfit-cards.webp)

The app covers Western menswear in solid colours: 50 colours and 29 garments. The colours you can pick for each garment come from what mainstream shops sell. The styling rules come from menswear writers and style guides, and each rule lists its sources and how strong the evidence is.

## Under the hood

### The ranking engine

The styling rules are written as data and small functions. The engine applies them the same way every time, so the same request always gives the same result.

![One request, a white shirt for the office. It makes about 627,000 combinations with every jacket, trousers and pair of shoes. 198,596 of them pass the 18 hard rules and are ranked by points. Six that look different from each other are shown.](docs/images/engine-request.webp)

A request like this one takes under a tenth of a second on a desktop. It runs in a Web Worker, a separate thread, so the page stays responsive.

The speed comes from avoiding repeated work. Rules that compare two pieces are worked out once for each pair and stored in a table. Rules about three pieces are rewritten in terms of their pairs. Every rule declares which inputs it reads, so its result can be reused for every outfit that shares them. A test confirms that the fast ranking is identical to checking each outfit one by one.

[How the engine works →](docs/engine.md)

### The photo figure

Outfits are shown on a figure made from photos of grey garments. The app recolours them in code, so any garment can be shown in any of the 50 colours without storing a photo for each one. These ten outfits use the same four photos:

![The same soft blazer, sweater, chinos and loafers in ten different colour combinations, above a strip of the app's 50 colours.](docs/images/one-set-of-photos.webp)

The colour is applied in linear light, which is how light combines physically. This keeps the folds and shading of the photo, while the well-lit parts of the cloth show the exact colour. Garments are layered in the order they're worn, with rules for tucking and soft shadows. This also runs in its own Web Worker. Tests compare the app's output pixel by pixel with a slower reference version.

[How the figure works, and how it started →](docs/figure.md)

### The theme

The background behind the figure is chosen for each outfit. It starts from the colour opposite the outfit's main colour. When a piece would fade into that, it moves to the nearest shade that every visible piece stands out against:

![Two outfits, each on two backdrops. An ecru T-shirt fades into the opposite colour, a light sand, and stands out on the chosen one, a darker clay. Light grey chinos are too close to a pale green, and stand out on a deeper green.](docs/images/backdrops.webp)

Text keeps a contrast ratio of at least 4.5:1. Tests check this for every colour in the catalogue and every pairing of top and trousers, in light and dark mode. The theme is applied through CSS custom properties, so changing it doesn't re-render components or move the layout.

### Accessibility

The app meets WCAG 2.2 AA. It works fully by keyboard, every piece is named in text as well as shown in colour, and the figure has a text description for screen readers. Pages reflow at 320 px wide and with increased text spacing. Axe checks every screen and every Storybook story, in light and dark mode, on each pull request. I also tested the app with the Orca screen reader.

## Why there's no AI model

Every suggestion can be traced back to a named rule, and the same question always gets the same answer. I looked into adding a hosted classification model and decided against it. It would have needed a server to keep its API key private, sent visitors' choices to a third party, and made answers vary from one request to the next. Wherever it might have helped, a rule, a lookup table or a colour calculation did the job as well. So the research is done in advance and shipped as data that runs in the browser.

## From colour blocks to photos

The figure started as flat shapes in the outfit's colours. Next, I tried illustrated figures, giving the same brief to ChatGPT, Gemini and Claude. Photographs replaced them on 11 December, and their final version dates from 21 December. [The figure's story](docs/figure.md) has pictures of each stage.

![One outfit at each stage: colour blocks on 9 December, an illustration on 10 December, and the photo figure, finalised on 21 December.](docs/images/figure-evolution.webp)

## How it was built

I built SuitTheDay in December 2026 with an AI coding agent, Claude Code. I directed the research, chose and approved the design of every screen before it was built, made the decisions recorded in the log, and reviewed every pull request. The agent wrote most of the code.

The work went in stages:

1. **Research.** Menswear books, style guides and retailer catalogues were turned into a catalogue with sources, and a set of rules, each with an evidence level.
2. **The engine and the colour science,** written test-first. Golden outfits and ranking tests act as the specification.
3. **The first version of the app,** with colour blocks, followed by the photo figure.
4. **A redesign.** Product research showed that people want an answer before putting in effort, so three separate tools became one main path, Suggest an outfit, with the other two alongside it.
5. **Phone layouts, an accessibility audit and the Storybook design system,** finishing with a manual screen-reader pass.

The full record is in the repo:

- [docs/decisions.md](docs/decisions.md): every decision, with its reason.
- [docs/styling-rules.md](docs/styling-rules.md): every rule, with its sources and evidence level.
- [docs/how-it-works.md](docs/how-it-works.md): a guide to the code, and a log of every session.
- [docs/reports/](docs/reports/): the research behind the catalogue, the rules and the product.

## Inside the repo

```
src/
  data/      the catalogue: colours, garments, events
  color/     colour conversion, gamut mapping, contrast
  engine/    rules, scoring, ranking, alternatives, Check, explanations; runs in a worker
  figure/    the photo figure's compositor; runs in its own worker
  theme/     the theme taken from the outfit
  card/      the outfit card: layout and drawing
  state/     the screens, the answers and the address
  ui/        React components, one folder each, with their stories
  docs/      Storybook's foundation pages
  styles/    design tokens, base styles, motion
public/figure/   the garment photos as light and mask maps
tests/e2e/       Playwright tests, with axe on every screen
docs/            decisions, styling rules, research, the guide
```

`color/`, `engine/`, `theme/`, `figure/` and the card's layout don't import React, so they're tested as plain functions.

## Run it locally

```sh
nvm use        # Node 26 LTS
pnpm install
pnpm dev       # http://localhost:5173/suittheday/
pnpm check     # typecheck, lint, format, unit tests, e2e + axe
pnpm storybook # the design system
```

## Limits

- Western menswear in solid colours only.
- Styling rules are conventions, and sources sometimes disagree. Where they do, the app says which school a rule follows, and two settings on "How outfits are judged" let you switch.
- The figure shows the front only. Its garments are generated photographs, so they show a typical cut, not a specific product.

## Credits

- Garment photos generated with Google's Gemini image model, recoloured in code.
- Fonts: [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) and [DM Sans](https://fonts.google.com/specimen/DM+Sans), self-hosted through Fontsource.
- Styling sources are listed rule by rule in [docs/styling-rules.md](docs/styling-rules.md), among them Alan Flusser's *Dressing the Man*.

## Licence

© 2026 Zakariya Qureshi. All rights reserved. The code is public to read, but it isn't licensed for reuse.
