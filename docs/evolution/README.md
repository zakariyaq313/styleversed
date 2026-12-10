# How the outfit figure evolved

StyleVersed shows every outfit on a figure. Between 9 and 11 December 2026 that figure went from flat colour blocks to recoloured product photography. The images here record each version wearing the same three outfits in the same library colours, so the figure is the only thing that changes.

The app still ships the colour-block figure. The photo version is a working prototype outside the app; it replaces the blocks in `OutfitView` in session 13, and the decision is logged in `docs/decisions.md` when it lands.

![Five versions of the figure, three outfits each](evolution.webp)

## The versions

**1. Colour blocks (9 Dec).** The figure from the approved design: twelve rounded shapes filled with the chosen colours. Every colour is exact, but nothing reads as clothing.

**2. Gemini, round 1 (10 Dec).** One brief went to ChatGPT and Gemini on the same evening: semi-realistic garments that code can recolour to an exact colour. Gemini returned a WebGL2 shader that shades each garment and then corrects it until the garment's average colour, measured in OKLab, equals the swatch. The owner judged Gemini's figure the stronger of the two and took it forward.

**3. Gemini, round 2 (11 Dec).** Ten garments described as path data, with their shading maps baked ahead of time, a Canvas 2D fallback, and a built-in test that dresses every garment in every test colour and measures it.

**4. Gemini, round 3 (11 Dec).** Crisper edges, no pillowed bevel, adult proportions. The full request was too long for Gemini to answer in one go, so it went in five steps, each returning only the code it changed, and Claude assembled them. All 80 test cases pass, the worst within ΔE 0.0025 of its swatch.

**5. Photo route (11 Dec).** Round 3 still read as an illustration, and the owner wanted something that could pass for a shop's product page. The garments are now grey ghost-mannequin photos generated with Nano Banana. Code cuts them out and recolours them in linear light, keeping the photo's shading:

- **Average lock:** the garment's average colour equals the swatch exactly. Used wherever the folds survive the recolour.
- **Lit-surface lock:** the lit side of the fabric matches the swatch, with highlights rolled off softly. Used for very light or bright colours (white, coral), where the average lock would flatten the folds.

The layering was solved in code as well: the inside of the open blazer gives way to the shirt and trousers, so they show between the fronts as they would when worn, and the shoes' floor shadows are kept apart so they don't take the shoe colour.

## One outfit at a time

![Navy blazer, white Oxford shirt, khaki chinos, chocolate Derbies](strip-o1.webp)

![Burgundy blazer, coral Oxford shirt, olive chinos, black Derbies](strip-o2.webp)

![Navy Oxford shirt, white chinos, chocolate Derbies](strip-o3.webp)

## Before and after

![The colour-block figure beside the photo figure, same outfit](before-after.webp)

## The same brief, the same evening

ChatGPT and Gemini answered the same prompt on 10 December. The two ran side by side as parallel trials, so ChatGPT's figure appears here as the road not taken.

![ChatGPT's and Gemini's figures in the same three outfits](same-brief.webp)

## Who did what

- **The owner** set the bar and made every call: he ran the briefs in ChatGPT and Gemini and chose Gemini, held each round to his own eye test for production quality, split the prompt when Gemini stalled, generated the photos, chose the photo route and the mixed white rule, and asked for this record.
- **Claude** wrote the briefs and prompts, assembled round 3, and wrote the photo cut-out, colour locks, layering and the captures here.
- **Gemini** wrote the code for rounds 1 to 3. **Nano Banana** generated the grey garment photos.

## How the images were made

Each version was dressed in the three outfits by a script and captured on a transparent background: the colour-block figure from the design's own shapes, the prototypes through their own colour controls, the photo route through its recolouring code. The colours are library hex values: Navy `#1f2a44`, Optic White `#f4f5f0`, Khaki `#baaa91`, Chocolate `#5c3e35`, Burgundy `#64313e`, Coral `#e9897e`, Olive `#646a45`, Black `#1b1b1d`.
