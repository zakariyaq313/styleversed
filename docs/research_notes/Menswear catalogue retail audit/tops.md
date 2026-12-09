# Retail colour audit: men's tops (crew tee, sweatshirt, pique polo, OCBD, dress shirt, crewneck sweater), UK / US / Europe / India, 2025–2026

Researched 2026-12-09. Compared against `src/data/colors.ts` (48 colours) and `src/data/garments.ts` (the six top garments).

## Which solid colours do mainstream retailers carry for each top, and how widely?

### Takeaway
Retailers sell a much wider and darker range than the app's lists. This is clearest for the dress shirt (navy, black, burgundy/wine/maroon and dark green are all sold as plain formal shirts in the UK, US, Europe and India) and for the OCBD (M&S sells one Oxford shirt in 15 colours, including black, bordeaux, olive and dark green). Knits (tee, sweatshirt, polo, sweater) also add saturated colours that the library lacks: true red, cobalt or royal blue, purple, orange and yellow. **I could not reach the planned "X of N retailers" sample.** Most retailer sites refused or timed out on automated reads. So the CORE / OCCASIONAL / RARE tiers below are provisional, built from roughly 15 retailers' worth of partial evidence and not from a systematic count.

### Method and coverage (read this first)
- **Read directly (full category page with colour-filter counts):** M&S UK formal shirts, casual shirts and knitwear only. Note that M&S colour-filter counts include striped and checked items tagged by their dominant colour, so they show relative weight, not counts of plain shirts alone.
- **Blocked or timed out on direct fetch:** Next (403), H&M (403), Lacoste (403), Hawes & Curtis (404 on the guessed URL), Charles Tyrwhitt (404 on two guessed URLs), Uniqlo UK and US (timeouts), Myntra (timeout), Jos. A. Bank (timeout), Men's Wearhouse (timeout), Snitch and Van Heusen India (the pages render client-side, so no products appeared), M&S tee, polo and sweatshirt pages (404 on guessed URLs).
- **Seen through search-engine results** (product-page titles and snippets, summarised by the search tool, so medium confidence): Jos. A. Bank, Men's Wearhouse, DXL, Brooks Brothers, H&M (US/IN/MY/PH/Asia), Uniqlo (US/SE/DE/PL), Lacoste (global and US), Gap and Gap Factory, J.Crew, Amazon Essentials, Peter England, Van Heusen India, Louis Philippe, Allen Solly, Massimo Dutti, Zara.
- **Not covered at all:** T.M. Lewin, John Lewis, Reiss, Banana Republic, Bonobos, Mango, COS, C&A, Hugo Boss, Suitsupply, Arrow, Park Avenue/Raymond, Blackberrys, AJIO.

### Cited Findings: dress shirt (smooth formal shirt)
- **M&S UK, formal-shirt colour filter (approx. 482 tagged items, patterns included):** White 167, Blue 139, Navy 53, Pink 35, **Black 28**, Grey 16, **Green 15**, Brown 7, **Purple 7**, Cream 6, **Red 5**, Beige 4 — [M&S formal shirts](https://www.marksandspencer.com/l/men/mens-shirts/formal-shirts)
- **M&S UK, formal-shirt swatch names** on products the page doesn't describe as patterned (Easy Iron, Non Iron, Supima, Egyptian cotton, twill, stretch and similar): White, Mid Blue, Navy, Dark Navy, Black, Blue, Pale Pink, Light Blue, Pink, Green, Neutral, **Burgundy**, **Dark Sage**, **Dark Evergreen**, Mole, Pewter, Light Grey, Grey, Teak, Sable, Mocha, Dark Ink — [M&S formal shirts](https://www.marksandspencer.com/l/men/mens-shirts/formal-shirts) (read as page text; I couldn't confirm from photos that each swatch is a plain shirt)
- **H&M** sells a "Slim Fit Easy-iron shirt" in **Burgundy**, described as solid colour, on its India, Malaysia, Philippines and Asia sites (article 0976709010; also 0781758008) — [H&M IN](https://www2.hm.com/en_in/productpage.0976709010.html), [H&M MY](https://www2.hm.com/en_my/productpage.0781758008.html), [H&M PH](https://www2.hm.com/en_ph/productpage.0976709010.html)
- **H&M** sells the Easy-iron slim-fit shirt in **Dark green** in the US and Singapore — [H&M US 0781758016](https://www2.hm.com/en_us/productpage.0781758016.html), [H&M US 0501616004](https://www2.hm.com/en_us/productpage.0501616004.html), [H&M SG](https://www2.hm.com/en_sg/productpage.1202479001.html). A black version on H&M's own site was not confirmed; only resale listings turned up.
- **Jos. A. Bank (US)** has a Burgundy colour filter on dress shirts, including the non-iron "Traveler" line — [Jos. A. Bank burgundy dress shirts](https://www.josbank.com/c/dress-shirts/f/color/Burgundy), [Traveler burgundy](https://www.josbank.com/c/dress-shirts/traveler-wrinkle-free/f/color/Burgundy)
- **Men's Wearhouse (US)** has a "Burgundy & Wine Dress Shirts" colour filter — [Men's Wearhouse](https://www.menswearhouse.com/c/mens-clothing/dress-shirts/f/color=burgundy)
- **DXL (US)** lists burgundy dress shirts, including a Michael Kors solid non-iron stretch shirt — [DXL](https://www.dxl.com/o/mens-burgundy-dress-shirts)
- **Brooks Brothers (US)** has a "Black Noniron Dress Shirts" category page and a "Solid Color Shirts" page — [BB black non-iron](https://www.brooksbrothers.com/l/black-noniron-dress-shirt-0adz00a.html), [BB solid colour](https://www.brooksbrothers.com/l/solid-color-shirt-0ahz08b.html). The search tool also reported burgundy and navy on a non-iron product page, but that list mixed shirt colours with monogram thread colours, so it is **unreliable**.
- **Peter England (India):** a solid **maroon** slim-fit formal shirt (Myntra, Rs 1,399; Flipkart) and a solid **black** formal shirt (Flipkart) — [Myntra](https://www.myntra.com/shirts/peter-england/peter-england-men-maroon-slim-fit-solid-formal-shirt/5710212/buy), [Flipkart maroon](https://www.flipkart.com/peter-england-men-solid-formal-maroon-shirt/p/itmfdhxezfw3h9hw), [Flipkart black](https://www.flipkart.com/peter-england-men-solid-formal-black-shirt/p/itm21906efdccc62)
- **Van Heusen India:** a maroon custom-fit solid formal shirt on its own store (Rs 5,999). Pantaloons lists Van Heusen solid shirts in wine and maroon — [Van Heusen India](https://vanheusenindia.abfrl.in/c/men-shirts), [Pantaloons formal shirts](https://www.pantaloons.com/c/men-formal-shirts)
- **Louis Philippe (India):** a wine solid relaxed-fit shirt at Pantaloons — [Pantaloons formal shirts](https://www.pantaloons.com/c/men-formal-shirts)
- **Amazon India** has search pages for "maroon formal shirt for men" (a weak signal that the term is searched and stocked) — [Amazon.in](https://www.amazon.in/maroon-formal-shirt-for-men/s?k=maroon+formal+shirt+for+men)
- **Massimo Dutti:** its US shirts page mentions white, brown, green and ecru. Plain burgundy or black poplin couldn't be confirmed; those appear only on resale listings — [Massimo Dutti US shirts](https://www.massimodutti.com/us/men/shirts-n1356)

### Cited Findings: Oxford button-down (OCBD)
- **M&S "Pure Cotton Ultimate Oxford Shirt"** comes in 15 swatches: Blue, **Black**, Chambray, Pink, **Navy**, White, **Dark Slate**, **Olive**, Dark Blue, **Dark Green**, Red Mix, **Mushroom**, **Bordeaux**, Dark Charcoal, Sage — [M&S casual shirts](https://www.marksandspencer.com/l/men/mens-shirts/casual-shirts)
- **M&S casual-shirt colour filter** (all casual shirts, not just Oxfords): Navy 121, Blue 98, Green 95, Black 52, Brown 52, Red 44, Grey 41, White 40, Beige 38, Cream 14, Pink 9, Orange 3, Yellow 2, Purple 1 — [M&S casual shirts](https://www.marksandspencer.com/l/men/mens-shirts/casual-shirts)
- **J.Crew Broken-in Oxford:** solids include classic blue, **pale rose**, **championship green**, **pale sun yellow** and white. The category filter shows blue as the most common colour, then grey, pink, purple and white — [J.Crew product](https://www.jcrew.com/p/mens/categories/clothing/shirts/broken-in-oxford/broken-in-organic-cotton-oxford-shirt/BE996), [J.Crew category](https://www.jcrew.com/plp/mens/categories/clothing/shirts/broken-in-oxford) (search-snippet level; most J.Crew colourways are patterned)

### Cited Findings: pique polo
- **Lacoste L.12.12:** 67 colours on the global site. The US Light Piqué core shades are White, Black, Navy Blue, Khaki Green, **Bordeaux**, **Red**, Light Blue, Light Pink, Beige, Brown, Green, Dark Grey and Pine green. The US Classic Fit also lists **Fuchsia Pink**, **Purple** and Cream. Resellers add Kingdom Blue (royal) — [Lacoste global](https://global.lacoste.com/en/lacoste/men/clothing/polos/short-sleeves/lacoste-l.12.12-polo-shirt/L1212-00.html?dwvar_L1212-00_color=CBQ), [Lacoste US Light](https://www.lacoste.com/us/lacoste/men/clothing/polos/the-l1212-light-polo/), [Lacoste US Original](https://www.lacoste.com/us/lacoste/men/clothing/polos/the-original-polo/), [eBay reseller](https://www.ebay.com/itm/267140601086). Lacoste is premium; included as the reference pique polo.
- **Amazon Essentials regular-fit pique polo:** Black, White, Blue, **Apricot Orange**, Olive, dark green, grey and dark blue were seen. A Woot listing, possibly the slim-fit version, adds Brick Red, Caramel, Light Sage Green, **Lilac**, **Pale Peach**, **Bright Emerald Green**, Lavender and Rich Hazel — [Amazon Apricot Orange](https://www.amazon.com/Amazon-Essentials-Regular-Fit-Cotton-Available/dp/B0D4B7D59G), [Woot](https://sellout.woot.com/offers/amazon-essentials-mens-pique-polo-shirt-2), [Slickdeals](https://slickdeals.net/f/17670042-amazon-essentials-men-s-100-cotton-regular-fit-cotton-pique-polo-shirt-various-colors-7-60-free-shipping-w-prime-or-on-35)
- **Allen Solly (India):** at least seven distinct solid **maroon** polo-neck products on its own store, plus more on Flipkart and Amazon.in — [Allen Solly 745649](https://allensolly.abfrl.in/p/allen-solly-maroon-t-shirt-745649.html), [Allen Solly 258064](https://allensolly.abfrl.in/p/men-maroon-solid-polo-neck-t-shirt-258064.html), [Flipkart](https://www.flipkart.com/allen-solly-solid-men-polo-neck-maroon-t-shirt/p/itmdf18a0b90e1d5). Mustard and teal were not confirmed.

### Cited Findings: crew-neck tee
- **Uniqlo Supima cotton crew tee:** Black (09), Pink (12), Beige (31), Navy (69) and Blue (66, from reviews) on Uniqlo pages. Dark Gray (08) is on the +J version. Reseller colour codes add White (00), Gray (04/07), Blue (68) and Green (51) — [Uniqlo US](https://www.uniqlo.com/us/en/products/E455365-000/00?colorDisplayCode=31&sizeDisplayCode=005), [Uniqlo DE](https://www.uniqlo.com/de/en/products/E455365-001/00), [Uniqlo PL](https://www.uniqlo.com/eu-pl/en/products/E455365-001/00?colorDisplayCode=31&sizeDisplayCode=007), [eBay](https://www.ebay.com/itm/396647079467)
- **Zara oversized tees** come in "black, white, and blue, as well as green, red and other multi-coloured hues" (category copy) — [Zara oversized tees](https://www.zara.com/es/en/man-tshirts-oversized-l2542.html)

### Cited Findings: sweatshirt
- **Gap Vintage Soft crewneck:** Mauve Pink Wash, **Tuscan Red Wash**, True Black (Gap.com). Gap Factory adds woodsy brown, stone beige, black, "moonless night" grey, sage green, **deep garnet red**, tapestry navy, constellation blue and brown noir. These listings don't all say men's or women's — [Gap](https://www.gap.com/browse/product.do?pid=708744132), [Gap Factory](https://www.gapfactory.com/browse/product.do?pid=776856011)

### Cited Findings: crewneck sweater
- **M&S knitwear colour filter (all knitwear):** Navy 317, Brown 171, Green 169, Grey 159, Black 149, Blue 116, Beige 80, Red 77, Cream 70, Purple 10, Orange 9, Pink 7, White 4, Yellow 4 — [M&S knitwear](https://www.marksandspencer.com/l/men/mens-knitwear)
- **M&S Supersoft Textured Crew Neck Jumper** swatches: **Cobalt**, Navy, Ecru, Medium Brown, **Mid Blue**, Grey, **Butterscotch**, **Henna**, Black, Fawn, **Pale Gold**, **Mauve**, Bottle Green — [M&S knitwear](https://www.marksandspencer.com/l/men/mens-knitwear)
- **Uniqlo Extra Fine Merino crew:** about 9–13 colours by region. US: off-white, gray, dark gray, black, **red**, **orange**, dark brown, **yellow**, beige, blue, navy, dark green. Sweden: olive — [Uniqlo US](https://www.uniqlo.com/us/en/products/E429066-000/00), [Uniqlo SE](https://www.uniqlo.com/se/en/products/E450535-001/00), [Uniqlo US green filter](https://www.uniqlo.com/us/en/men/sweaters/extra-fine-merino/green)

### Inferences (provisional tiers; "seen at" = how many of the retailers I could read show the colour)
- **Dress shirt:**
  - **CORE in every market:** white, light blue, pink (as the app has).
  - **Navy:** CORE in the UK (M&S's third-largest filter, 53) and evidently common in India.
  - **Black:** at least OCCASIONAL in the UK (M&S 28), US (Brooks Brothers has a dedicated category) and India (Peter England). Likely CORE in India and fast fashion, but unproven.
  - **Burgundy/wine/maroon:** OCCASIONAL. Seen at 8 of the roughly 10 retailers I could read for this garment: M&S, H&M, Jos. A. Bank, Men's Wearhouse, DXL, Peter England, Van Heusen India, Louis Philippe. Not confirmed at Brooks Brothers or Massimo Dutti.
  - **Dark green:** OCCASIONAL (M&S Dark Evergreen and Green 15; H&M dark green).
  - **RARE:** purple and true red (M&S 7 and 5 including patterns), and browns and greys (M&S Mole, Pewter, Teak, Sable, Mocha).
  - The app's current lists (navy and black custom-only, no burgundy or dark green) under-represent what is sold.
- **OCBD:**
  - **CORE:** white, light blue, pink.
  - **OCCASIONAL:** navy, black, olive, sage, dark green, burgundy (bordeaux), chambray, charcoal or slate, and pale yellow (J.Crew).
  - **RARE:** mushroom (taupe).
  - The app's `customOnlyColors: ['black']` for the OCBD contradicts M&S selling a black Oxford as a mainline colour.
- **Polo:**
  - **CORE:** white, black, navy.
  - **OCCASIONAL:** light blue, light pink, bordeaux/maroon (strong in India: Allen Solly), dark/bottle green, olive/khaki green, beige, red, grey.
  - **RARE:** fuchsia, purple, royal blue, orange, lilac, peach, emerald.
  - True red is a Lacoste core shade, and the library has no true red.
- **Crew tee:**
  - **CORE:** white, black, navy, grey.
  - **OCCASIONAL:** beige, blue, green, pink.
  - **RARE:** red. Evidence is thin; no UK or India tee page was readable.
- **Sweatshirt:**
  - **CORE:** black, grey, navy.
  - **OCCASIONAL:** sage, brown, stone, deep red or garnet, mauve pink (US evidence only).
- **Crewneck sweater:**
  - **CORE:** navy, grey, black, brown, green.
  - **OCCASIONAL:** cream or ecru, beige or fawn, red (M&S 77), mid or cobalt blue, mustard or butterscotch.
  - **RARE:** purple, orange, yellow, pink.
  - M&S's knitwear filter ranks **black** fifth (149), so treating black as a rare sweater colour is off.

### Gaps
- No systematic "X of N retailers per market" counts were possible. Most retailer category pages blocked automated reads or render client-side, so the tiers above are provisional.
- India: no readable Myntra or AJIO colour-filter counts. Arrow, Park Avenue, Blackberrys and Snitch were not covered. India evidence is product-level (maroon, wine, black exist) and not about share of range.
- Europe: Zara, Mango, COS, C&A, Hugo Boss and Suitsupply colour ranges were not obtained, so Europe rests almost entirely on H&M product pages and Zara category copy.
- UK: only M&S was read. Next, Charles Tyrwhitt, T.M. Lewin, Hawes & Curtis, Uniqlo UK, John Lewis and Reiss failed or were skipped.
- Tee, polo and sweatshirt ranges at value UK/EU retailers (Next, H&M basics, Primark-level) are unknown.
- Whether every M&S swatch named above is a plain shirt was not verified from product images.

## How does each retailer colour name map to the app's 48 library colours, and where are the gaps?

### Takeaway
Most retailer names map cleanly. The real gaps are saturated mid-tones the library deliberately left out: true red, cobalt or royal blue, mid purple, fuchsia, bright orange, clear yellow, emerald or kelly green, turquoise, plus pastel peach and mint. Separately, the library's `burgundy` (#64313e, OKLCH chroma 0.075) is quite muted. Retail "maroon" or "wine" formal shirts may well be more saturated, but **I could not measure any retailer swatch**, so this is a flagged risk, not a finding. One alias collision also needs attention: `mid blue` currently resolves to the denim colour `mid-wash`, but M&S uses "Mid Blue" for shirts and knitwear.

### Cited Findings (retailer name → nearest library id; sources as in section 1)
- **Burgundy, Bordeaux, Wine, Maroon** (M&S, H&M, Lacoste, Jos. A. Bank, Men's Wearhouse, Peter England, Van Heusen India, Louis Philippe, Allen Solly) → `burgundy` (aliases already include wine and maroon). Possible saturation gap; see Inferences — [M&S formal](https://www.marksandspencer.com/l/men/mens-shirts/formal-shirts), [H&M IN](https://www2.hm.com/en_in/productpage.0976709010.html), [Myntra PE maroon](https://www.myntra.com/shirts/peter-england/peter-england-men-maroon-slim-fit-solid-formal-shirt/5710212/buy)
- **Deep garnet red, Tuscan Red Wash** (Gap) → `burgundy` or `brick` — [Gap Factory](https://www.gapfactory.com/browse/product.do?pid=776856011)
- **Dark Evergreen, Bottle Green, Dark green, Championship green, Pine green, Green** (M&S, H&M, J.Crew, Lacoste) → `forest`. "Bright Emerald Green" (Amazon/Woot) → **GAP** — [M&S knitwear](https://www.marksandspencer.com/l/men/mens-knitwear), [H&M US](https://www2.hm.com/en_us/productpage.0781758016.html), [Woot](https://sellout.woot.com/offers/amazon-essentials-mens-pique-polo-shirt-2)
- **Khaki Green** (Lacoste), **Olive** (M&S, Amazon, Uniqlo SE) → `olive`
- **Dark Sage** (M&S) → between `sage` and `moss`. **Sage, Sage green, Light Sage Green** → `sage`
- **Red, Persian Red** (Lacoste), **Red** (Uniqlo merino, M&S filter, Zara) → **GAP: true red**. The nearest, `brick` (#a14d3a) and `burgundy`, are clearly different hues or much duller.
- **Cobalt** (M&S jumper), **Kingdom Blue** (Lacoste, reseller) → **GAP**. `cornflower` (#7391c8, C 0.089) is much paler and duller.
- **Mid Blue** (M&S shirt and jumper) → `cornflower` or `sky-blue` by eye. **Collision:** `resolveColorName('mid blue')` returns `mid-wash` (denim).
- **Dark Ink, Dark Navy, tapestry navy, constellation blue** → `navy`. **Dark Blue** (M&S Oxford) → `navy` or `indigo-rinse`.
- **Chambray** → `chambray`. **Blue, Light Blue** → `light-blue` or `sky-blue`.
- **Dark Slate** → `slate` or `charcoal`. **Dark Charcoal, Dark Gray, moonless night** → `charcoal`. **Pewter, Grey, Gray** → `mid-grey`. **Light Grey** → `light-grey`.
- **Mole, Mushroom** (M&S) → `taupe`. **Neutral, stone beige** → `stone`. **Beige, Fawn** → `sand` (Fawn possibly `camel`). **Cream, off-white** → `cream`. **Ecru** → `ecru`.
- **Teak, Medium Brown, Caramel, Rich Hazel** → `tobacco` or `tan`. **Sable, Mocha, woodsy brown, dark brown** → `chocolate`. **Brown Noir** → `espresso`.
- **Butterscotch, Pale Gold** (M&S) → `ochre`. **Yellow** (Uniqlo merino) and **pale sun yellow** (J.Crew OCBD) → **GAP** (pale yellow was already deferred under D15).
- **Henna** (M&S) → `rust` or `brick`. **Brick Red** → `brick`.
- **Apricot Orange** (Amazon Essentials) → `salmon` or `coral`, possibly OK. **Orange** (Uniqlo merino, M&S knitwear filter) → **GAP: bright orange** (`rust` is dark and dull).
- **Pink, Light Pink, Pale Pink, pale rose** → `pale-pink`. **Mauve, Mauve Pink Wash** → `dusty-pink` (Mauve could sit nearer `lavender`). **Fuchsia Pink** (Lacoste) → **GAP**.
- **Purple** (Lacoste, M&S filters, J.Crew OCBD filter) → **GAP: mid purple** (`aubergine` is near-black, `lavender` is pastel). **Lilac, Lavender** → `lavender`.
- **Pale Peach** (Amazon/Woot) → **GAP** (`salmon` is darker and more orange). **Mint** was not seen in any source I read.
- **Turquoise** (Lacoste) → **GAP** (`teal` is muted).
- **Black** → `black` (exists; currently custom-only on the dress shirt and the OCBD).

### Inferences
- Indicative hexes for the gaps. **These are my estimates of a typical retail shade, NOT sampled from any retailer swatch or photo**, because I could not load retailer images:
  - true red ≈ #a82630
  - cobalt/royal ≈ #2f4f9f
  - mid purple ≈ #5e4a86
  - fuchsia ≈ #b8467c
  - bright orange ≈ #d4622c
  - clear yellow ≈ #e9c64a
  - pale yellow ≈ #f1e6ad
  - emerald ≈ #1f7a52
  - turquoise ≈ #2a9ea6
  - pale peach ≈ #f3cdb5
  - mint ≈ #c8e3d1
- On burgundy: Indian "maroon" and H&M "burgundy" product names suggest a redder, more saturated shade than #64313e. Sample 3–5 product images (e.g. Peter England 5710212, H&M 0976709010, Jos. A. Bank Traveler burgundy) before deciding between a new `maroon` colour and keeping the alias.
- Fix the `mid blue` alias collision either way. If retail "Mid Blue" is added for shirts and knits, it shouldn't resolve to a denim wash.

### Gaps
- No measured hex for any retailer colour. All retailer image and swatch reads failed (blocked or timed out).
- Mint, lilac and peach: only Amazon/Woot showed lilac and pale peach (on a listing that may be the slim-fit polo). There is no evidence on pastel dress shirts beyond pink and lilac at M&S-level filters.
- Olive dress shirts and true red dress shirts: only M&S filter counts (Green 15, Red 5, patterns included). No plain-shirt product page was confirmed.

## Do the markets differ materially?

### Takeaway
The evidence leans toward darker formal shirts being mainstream in India: maroon, wine and black solid formal shirts appear across all three big Madura/ABFRL formal brands. But burgundy and black dress shirts are also plainly sold in the US and UK, so this is a matter of degree, not an India-only pattern. The data is too thin to rank markets with confidence.

### Cited Findings
- India: maroon or wine solid formal shirts from Peter England, Van Heusen and Louis Philippe, and a black solid formal shirt from Peter England. Maroon is also a repeated solid polo colour at Allen Solly — [Myntra](https://www.myntra.com/shirts/peter-england/peter-england-men-maroon-slim-fit-solid-formal-shirt/5710212/buy), [Pantaloons](https://www.pantaloons.com/c/men-formal-shirts), [Allen Solly](https://allensolly.abfrl.in/p/men-maroon-solid-polo-neck-t-shirt-258064.html)
- H&M's burgundy easy-iron shirt is listed on its India and South-East Asia sites, while the dark-green version is listed in the US and Singapore — [H&M IN](https://www2.hm.com/en_in/productpage.0976709010.html), [H&M US](https://www2.hm.com/en_us/productpage.0781758016.html)
- US: dedicated burgundy dress-shirt filters at Jos. A. Bank and Men's Wearhouse, and a black non-iron category at Brooks Brothers — [Jos. A. Bank](https://www.josbank.com/c/dress-shirts/f/color/Burgundy), [Men's Wearhouse](https://www.menswearhouse.com/c/mens-clothing/dress-shirts/f/color=burgundy), [Brooks Brothers](https://www.brooksbrothers.com/l/black-noniron-dress-shirt-0adz00a.html)
- UK (M&S): formal shirts are dominated by white and blue (306 of about 482 tags). Navy is 11%, black 6%, green 3%, purple 1.5% and red 1% — [M&S formal shirts](https://www.marksandspencer.com/l/men/mens-shirts/formal-shirts)
- An Indian retailer's trend blog lists burgundy among 2025 formal-shirt colours alongside sage, taupe, rust and cream (low-authority source) — [Atlance](https://atlance.in/blogs/news/top-10-trending-formal-shirt-colors-and-patterns-for-2025)

### Inferences
- For the app: the burgundy dress shirt and the black dress shirt are sold in all four markets. That supports moving them out of "custom only" into `rareColors` (sold) in every market, whatever the app chooses to *suggest*.
- Fast-fashion Europe (H&M) carries burgundy and dark green formal shirts. Whether Zara or Mango go further (black or bold formals) is unverified.

### Gaps
- No share-of-range numbers for India, the US or Europe, so I can't say "maroon is X% of Indian formal shirts versus Y% in the UK". Myntra or AJIO colour-filter counts would settle it; they need a browser read.

## What do style authorities say about dark or bold dress shirts?

### Takeaway
Gentleman's Gazette lists burgundy among its essential dress-shirt colours (Nov 2024: autumn/winter, with navy or grey suits). The same site calls black shirts "overrated", best kept casual, worn without a tie, and wrong for Black Tie (2022). Derek Guy mocks a burgundy dress shirt worn as a nightlife casual look (with black jeans and tan sneakers), which is a comment on context, not a ban on the colour. I found nothing citable from Put This On, Permanent Style or MR PORTER on dark dress shirts.

### Cited Findings
- Gentleman's Gazette, "First 10 Dress Shirts A Man Should Own" (posted 13 Nov 2024): "A burgundy dress shirt introduces a rich, deep color to your wardrobe, ideal for autumn and winter … pairs excellently with navy or grey suits." Black is deliberately left out of the essentials — [Gentleman's Gazette](https://www.gentlemansgazette.com/must-have-dress-shirts/)
- Gentleman's Gazette, "Should You Wear A Black Shirt?" (23 Jun 2022):
  - "black is one of the most overrated colors in menswear"
  - "In most cases, a black shirt is a missed opportunity"
  - advises "Preserving your black shirt for obviously casual occasions"
  - "neckwear rarely works well with black shirts"
  - "For occasions that call for Black Tie, you shouldn't be wearing a black dress shirt"
  — [Gentleman's Gazette](https://www.gentlemansgazette.com/should-you-wear-black-shirt/)
- Gentleman's Gazette, "The Most Overrated Color In Menswear: Black": black is best suited to evening wear and formal day wear, and better mixed than worn all-black (search-snippet level, date not checked) — [Gentleman's Gazette](https://www.gentlemansgazette.com/the-most-overrated-color-black/)
- Derek Guy (@dieworkwear, X, undated in my read): "a burgundy dress shirt with black jeans and tan sneakers says nothing except 'I'm sad Express is closing.'" His argument is that clothes carry cultural meaning. A separate post describes a black silk shirt with a 1970s suit as "a very sleazy, rock and roll outfit filled with cultural meaning", i.e. intentional, not wrong — [X post 1](https://x.com/dieworkwear/status/1791208830057021950), [X post 2](https://x.com/dieworkwear/status/1859265430441119859)
- Permanent Style (Simon Crompton) wears mostly very dark tailoring with pale shirts, choosing a pale beige stripe to avoid the harshness of white. Nothing found on dark shirts — [Permanent Style](https://www.permanentstyle.com/?p=110274)

### Inferences
- Suggest-side paragraph for the app: Classic authorities treat **burgundy** as a legitimate autumn/winter dress shirt with navy or grey suits (Gentleman's Gazette, 2024). They treat **black** as an evening or casual shirt, best worn without a tie and never for Black Tie (Gentleman's Gazette, 2022). Derek Guy's criticism targets the club-night context (a burgundy shirt with black jeans and sneakers), not the colour under tailoring. A reasonable rule: suggest burgundy (rarely) at business-casual and below, and keep black and navy sold-but-not-suggested, or evening/no-tie only.

### Gaps
- Put This On and MR PORTER: no relevant article found in search. Permanent Style: no direct statement on navy, black or burgundy shirts.
- Derek Guy has no general rule on black or navy dress shirts that I could find. The two X posts are context-specific, and X wasn't fetched to confirm dates.
