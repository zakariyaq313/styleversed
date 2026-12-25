# The photo figure

Every outfit in the app is shown on a figure that looks photographed, with real folds and shading, and every piece in the exact colour the engine chose. There are millions of possible outfits, so none of these pictures is stored. The app makes each one when it's needed, by recolouring grey product photos in code.

This page covers how the figure came about, then how it works. The code is in [`src/figure/`](../src/figure/).

## From colour blocks to photographs

The figure went through three stages in three days, 9 to 11 December 2026. The photographs were refined over the next ten days, so the last picture shows the finalised version, from 21 December.

![One outfit, a navy blazer, white shirt, khaki chinos and chocolate Derbies, at each stage: plain colour blocks on 9 December, an illustration on 10 December, and the photo figure, finalised on 21 December.](images/figure-evolution.webp)

**Colour blocks (9 December).** My first attempts at garments, drawn in code and in 3D, didn't look real. So the figure began as plain shapes. The colours were exact, but it didn't look like clothes.

**Illustration (10 and 11 December).** I tried drawn garments again, giving the same brief to three AI tools: ChatGPT, Gemini and Claude. Gemini's drawing was the best, and two more rounds improved it. It still looked like a drawing.

![The same outfit drawn by ChatGPT and Gemini on 10 December and by Claude on 11 December. Gemini's was chosen.](images/figure-three-tools.webp)

**Photographs (11 December, finalised on 21 December).** The next idea was to stop drawing: generate a product photo of every garment in plain grey, then recolour it in code. The outfits finally looked like real clothes. I compared the photos from ChatGPT and Gemini too, by recolouring the same denim jacket from each. Gemini's kept the wash and the stitching, so it made the rest. After that came the finer work described below: exact colour on the lit cloth, highlights, shadows, and black shoes that keep their shape.

## How it works

### The photos

Every garment is a grey "invisible mannequin" photo, the kind shops use: the clothes keep the shape of a body, with nobody inside them. All the photos share one frame, so a T-shirt, jeans and shoes line up when they're laid on top of each other.

There are 33 of them: the 29 garments, a suit's jacket and trousers, and three variants the styling rules need (a shorter T-shirt and polo to wear under jackets, and a casual shirt worn untucked).

They are grey because the app only needs the light and shade of the cloth, never its colour.

Some parts can't be told apart by brightness alone: a jacket's lining from its outer cloth, a sneaker's white sole from a pale upper, the inside of a waistband. For those, a copy of the photo was made with that part painted flat magenta. Magenta never occurs in grey cloth, so it can be found exactly.

### Light maps

A script run once, whenever a photo changes, turns each photo into two small images that the app downloads:

- **A light map.** For every pixel, how bright the cloth is compared with the garment's typical brightness. Typical brightness is 1, a fold in shadow is less, and a highlight is more. The red channel holds the main cloth and the green channel the second part, such as a lining or a sole.
- **A mask.** How much of each pixel belongs to the garment, to its second part, and, for jackets, the outline a top has to stay inside.

![A grey soft blazer, its light map in red and yellow on black, and the same blazer recoloured navy, olive and cream in a full outfit.](images/figure-recolour.webp)

Both are 332 × 880 pixels, and a whole outfit comes to about 150–200 KB. Two details keep them accurate:

- The brightest part of a garment can be about three times its typical brightness, so each light map has its own scale. That keeps the detail where most of the pixels are.
- The images have no transparency. Browsers multiply colour by transparency when they load an image, and that would round away detail.

### Recolouring in linear light

Screens store brightness on a curve that matches how eyes see, so doubling a stored value doesn't double the light. Multiplying colours stored that way gives muddy results. The figure converts the colour into linear light first, where the numbers match physical light. It does the arithmetic there and converts back at the end.

Each pixel is then the chosen colour multiplied by how lit the cloth is there. On its own, that made bright areas too bright: the lit side of a cream blazer went past white. So the light map is adjusted first:

- **The well-lit cloth shows the chosen colour exactly,** or a touch under it when the colour is pale, so the seams still show. "Well-lit" is the brightness that three quarters of the garment sits below. Tests check this over the colour library.
- **Folds fall away from it,** and keep their shape.
- **Highlights level off below white,** so no colour clips and a cream jacket stays cream.
- **Dark pieces get a little sheen.** We see the shape of black leather by the light its surface reflects. Without that, a black shoe is a flat silhouette. So dark pieces get some extra light where the photo is bright, more on leather than on cloth, and slightly stronger folds.

### Layering

The garments are painted in the order a body wears them, on a transparent background:

1. the floor's shadow, drawn from the outline of the shoes: close and dark under the soles, then wide and faint;
2. the shoes, with an off-white sole on sneakers and a tan one on desert boots;
3. a jacket's lining and the back of its collar, so a shirt's own collar stands in front of it;
4. either the back of the waistband, the tucked top and the trousers, or the trousers, a soft shadow under the untucked hem, and the top;
5. the jacket, over the soft shadow it casts on what's beneath. Without that shadow, a suit's jacket and trousers run together.

A few rules decide which photo each piece uses:

- **Tucking.** A formal shirt is always tucked. A casual shirt is tucked into tailored trousers and chinos, and under a hip-length jacket. Otherwise it's worn out, and the figure uses its untucked photo. T-shirts, polos and knits are never tucked.
- **Under a jacket,** a T-shirt or polo uses its shorter photo, so it never hangs below the jacket's hem.
- **Below a short jacket,** such as a denim jacket or a bomber, the top shows only where it really would: across the torso, and at the sides only where it hangs well below the jacket.

Because the background stays transparent, the page's own colour shows through, and switching between light and dark mode redraws nothing.

### In the browser

A result screen can show seven figures at once, and each takes about 60 ms to compose on a desktop. That would freeze the page for a moment, so figures are composed in their own Web Worker, separate from the engine's.

- The worker fetches each garment's two images once and keeps them. They are decoded with colour management and premultiplied transparency turned off, because either would change the stored numbers.
- The finished picture goes back to the page as an `ImageBitmap`. It is *transferred*, not copied: the page takes ownership of the memory, so nothing is duplicated.
- The page keeps the last 32 figures, keyed by the pieces and their exact colours, so going back to an outfit is instant.
- Until a figure arrives, a skeleton of the same size holds its place, so nothing on the page moves. A figure that fails to load is asked for three more times.

The compositor itself is plain TypeScript over arrays of numbers. It uses no WebGL and no canvas filters, so the browser and the tests run exactly the same code.

### Checked against a reference

A slower reference compositor works on the full-size photos. Its output, shrunk to app size, is the reference for eight outfits that between them cover every rule. The app's compositor, working from the small light maps, must match it: the average difference is under 0.4 of a level out of 255, and 99% of pixels are within 6. Separately, tests check that the lit cloth shows the chosen colour for random library colours (a touch under it for the pale ones), and that no library colour reaches pure white.

## Choices worth knowing

- **No outline on dark pieces.** Elsewhere, a colour block gets an outline when it's too close to its background, as WCAG asks. Around a photographed garment, an outline looks cut out. The figure isn't the only way to know the outfit, because every piece is also named in text, so the figure goes without.
- **Front view only.** One frame and one angle keep every garment aligned with every other.
- **The figure has a spoken description,** such as "Navy soft blazer, light blue casual shirt, mid grey formal trousers and tobacco leather loafers", so screen reader users get the outfit too.

## Code map

| File | What it does |
|---|---|
| `plan.ts` | Which photo each piece uses, tucking, and the layers in order |
| `compose.ts` | The compositor: the response curve, the sheen, the shadows and the layering |
| `blur.ts` | The soft shadows |
| `assets.ts`, `assets.json` | The light maps' sizes, scales and the measurements the rules need |
| `service.ts`, `worker.ts`, `client.ts` | The figure worker, and the page's side of it with the cache |
| `golden/`, `golden.test.ts` | The reference renders, and the test against them |
| [`ui/OutfitView/`](../src/ui/OutfitView/) | The component that shows a figure on a canvas |
