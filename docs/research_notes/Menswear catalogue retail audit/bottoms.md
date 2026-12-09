# Retail colour audit: men's bottoms (UK, US, Europe, India), as of Dec 2026

**Method and reliability (read first).** Researched 2026-12-09. Direct reads of retailer pages mostly failed:
- **Timed out:** Myntra (formal trousers, linen trousers) and Uniqlo UK chinos.
- **404:** M&S chinos.
- **Bot-challenged or rate-limited (429):** Dockers UK, US and EU, including the Shopify `products.json` endpoints tried with curl.
- **No product grid:** the Peter England category page redirected to peterengland.abfrl.in, which served only marketing copy.

So almost every finding below comes from **search-engine result snippets**: cached category pages with their colour facet counts, product titles and product pages. These are snapshots of **unknown date**. Wherever a snippet carried an age signal, it is noted. Treat counts as relative signals, not exact current stock.
- **Myntra and other marketplaces:** seller-assigned colour facets that include textured (non-solid) items. Counts can't be filtered to "solid only" from snippets.
- **Charles Tyrwhitt, T.M. Lewin, John Lewis, Reiss, Bonobos, Brooks Brothers, Banana Republic, Gap, Jos. A. Bank, Amazon Essentials, COS, Mango, C&A, Suitsupply, Van Heusen India, Allen Solly, Arrow, Raymond/Park Avenue, Blackberrys and AJIO:** no usable results. They are **not covered**.

Library ids below refer to `src/data/colors.ts`.

## Which solid colours do mainstream retailers carry for each bottom garment, and how widely?

### Takeaway
The evidence is strongest for Indian formal trousers (Myntra facet counts) and for the chino/jeans ranges of Dockers, J.Crew and Levi's. Two patterns stand out:
- **Real ranges are wider and darker than the app's lists.** Black is a mass colour for tailored/formal trousers (top 2 in India), brown is the most common trouser colour at Massimo Dutti, brown and green chinos are standard at J.Crew and Uniqlo, and joggers come in beige, brown, olive, white and blue, not just greys and navy.
- **Bold chino colours exist but are sold by a few retailers.** Red and sage are confirmed at Next UK. Mustard and terracotta were not confirmed at any mainstream retailer.

### Cited Findings

**Formal / tailored ("wool") trousers**
- **Myntra (India), Men Formal Trousers colour facet:** Grey 4157, Black 3368, Navy Blue 2375, Blue 1691, Brown 1672, Beige 1174, Green 564, plus 40 more colours (Olive not visible in snippet) — [Myntra Men Formal Trousers](https://www.myntra.com/men-formal-trousers)
- **Myntra, Louis Philippe trousers (all trouser types):** Grey 691, Black 496, Navy Blue 458, Beige 324, Brown 249, Olive 150, Blue 88 — [Myntra Louis Philippe Trousers](https://www.myntra.com/louis-philippe-trousers)
- **Myntra, Peter England trousers (all trouser types):** Navy Blue 452, Grey 434, Black 394, Beige 216, Brown 212, Olive 133, Khaki 108 — [Myntra Peter England Trousers](https://www.myntra.com/peter-england-trousers)
- **Peter England, one slim-fit formal style on Amazon.in:** offered in Beige 1, Beige 2, Jet Black, Light Grey, Medium Blue, Medium Grey, Navy, Olive — [Amazon.in Peter England](https://www.amazon.in/Peter-England-Work-Utility-Pants/dp/B0BLRZ7ZJL)
- **Peter England's own site, solid formal trousers:**
  - Black — [PE black](https://peterengland.abfrl.in/p/men-black-solid-ultra-slim-fit-formal-trousers-908492.html), [PE black 2](https://peterengland.abfrl.in/p/men-black-solid-slim-fit-formal-trousers-39632429.html)
  - Cream — [PE cream](https://peterengland.abfrl.in/p/men-cream-solid-slim-fit-formal-trousers-898805.html)
  - Brown or charcoal: one page's URL slug says "brown" but its title says "Charcoal" (conflicting) — [PE brown/charcoal](https://peterengland.abfrl.in/p/men-brown-solid-genericfit-formal-trousers-40089358.html)
  - Olive: an "Olive Textured" formal trouser is mentioned — [search summary of PE site](https://peterengland.abfrl.in/c/men-trousers-chinos)
- **Peter England trousers category copy** names beige, brown, blue, grey, olive, black, white, navy and khaki (marketing text, not a facet) — [Peter England trousers](https://peterengland.abfrl.in/c/men-trousers-chinos)
- **Louis Philippe styling blog:** black and grey as classics, brown or beige "for a more elevated look" — [Louis Philippe blog](https://louisphilippe.abfrl.in/blog/tips-for-choosing-the-right-mens-formal-wear-outfits/)
- **Next (US site), tailored trousers:** Charcoal Grey Tailored Fit Stretch Smart Trousers, Black Tailored Fit Suit Trousers, Navy versions — [Next US tailored](https://www.next.us/en/shop/mens/clothing/trousers/f/fit-tailored), [Next US grey](https://www.next.us/en/shop/mens/clothing/trousers/f/colour-grey)
- **Slaters (UK):**
  - Trousers in navy, black, charcoal and beige — [Slaters navy trousers](https://www.slaters.co.uk/mens-trousers/navy-trousers), [Slaters grey](https://www.slaters.co.uk/mens-trousers/grey-trousers)
  - A tailored plain trouser in Stone — [Slaters navy trousers](https://www.slaters.co.uk/mens-trousers/navy-trousers)
- **Moss Bros, tailored-fit trousers:** "black, burgundy and navy for winter … stone, tobacco, greys and blues for summer" (undated) — [Moss Bros tailored](https://us.mossbros.com/trousers/tailored-fit)
- **Peter Millar (US premium), tailored pants:** Navy, Stone, Charcoal — [Peter Millar pants](https://www.petermillar.com/c/men/bottoms/pants)
- **Massimo Dutti (Europe; UK page; all trousers, not only tailored):** brown is the most common colour, then blue, grey, green and beige, with black, white and ecru in smaller numbers. The page was ~378 days old when indexed, so roughly late 2025 — [Massimo Dutti GB trousers](https://www.massimodutti.com/gb/men/trousers-n1399)
- **Massimo Dutti 100% wool suit trousers in brown** are listed on Lyst — [Lyst](https://www.lyst.com/clothing/massimo-dutti-100-wool-suit-trousers-25/)
- **Boohooman (value, US site)** runs dedicated black, grey and charcoal suit-trouser pages — [Boohooman black](https://www.boohooman.com/us/shop/black-suit-trousers), [charcoal](https://www.boohooman.com/us/shop/charcoal-trousers)

**Chinos**
- **Dockers UK chinos copy:** "Navy, Black, Grey, Beige, Khaki and more". The Original Chino Slim Fit shows 7 colours — [Dockers UK chinos](https://uk.dockers.com/collections/mens-chinos)
- **Dockers US Ultimate Chino:** 5 colours (Steelhead, Dark Ginger, New British Khaki, Black, Pembroke) — [Dockers US Ultimate Chino](https://us.dockers.com/collections/mens-ultimate-chino), [product page](https://us.dockers.com/products/ultimate-chinos-straight-fit-844670003)
- **J.Crew 484 Slim-fit Stretch Chino:** Onyx Grey, Forest Night, Jet Grey, Mushroom, White, Khaki, Weathered Chino, Catskill Green, Inky Mocha, River Brown, Navy, Overcast Blue, Faded Black, Black. That is 14 colours, current listing, date unconfirmed — [J.Crew 484](https://www.jcrew.com/p/mens/categories/clothing/pants-and-chinos/chino/484-slim-fit-stretch-chino-pant/AR885)
- **Next UK:**
  - Sage Green Slim and Straight Fit Stretch Chinos — [Next sage slim](https://www.next.co.uk/style/st525777/al7032), [Next sage straight](https://www.next.co.uk/style/st525777/al7036)
  - Red Slim Fit Cotton Rich Stretch Chinos, plus a red chino filter page — [Next red chino](https://www.next.co.uk/style/su926163/w99742), [Next red chinos filter](https://www.next.co.uk/shop/category-trousers/colour-red-style-chino)
  - No mustard chino found — [same search](https://www.next.co.uk/shop/designfeature-chino/colour-red)
- **Uniqlo:**
  - Men's Slim Chino Pants added "a new deep brown" (colour 34) for fall/winter — [Uniqlo US update](https://www.uniqlo.com/us/en/special-feature/update/366), [Uniqlo AU update](https://www.uniqlo.com/au/en/special-feature/update/366)
  - "Classic chino colours" listed as beige (32), olive (57) and black (09), plus pink (10). This was for a Wide Chino filed under women's, so it may not apply to men — [Uniqlo US update](https://www.uniqlo.com/us/en/special-feature/update/366)
  - No men's navy chino found in snippets — [Uniqlo SG chinos](https://www.uniqlo.com/sg/en/men/bottoms/chinos)
- **Zara:** a straight-leg chino in camel — [Zara India linen trousers](https://www.zara.com/in/en/man-trousers-linen-l851.html). Cotton/linen pleated chinos in "sea green" and khaki — [Zara linen collection](https://www.zara.com/cw/en/man-linen-l708.html)
- **Levi's India chinos colour filter:** Beige, Black, Blue, Brown, Coral, Cream, Green, Grey, Khaki, Mauve, Navy blue, Olive green (no counts) — [Levi's India chinos](https://www.levi.in/men/clothing/chinos)
- **Nykaa Fashion (India):** chinos listed in beige, navy, olive and khaki, e.g. R&B Olive and Snitch Khaki — [Nykaa chinos](https://www.nykaafashion.com/men/bottomwear/chinos/c/6838)

**Five-pocket jeans**
- **Levi's US, men's 501 colour facet:** Dark Wash 23, Medium Wash 19, Black 12, Light Wash 9, Grey 4, White 2. Other 501 pages also show Tan, Brown, Green and Purple facets. "Ecru" is not a facet label — [Levi's 501](https://www.levi.com/US/en_US/jeans-by-fit-number/men/jeans/501/c/levi_jeans_by_fit_number_men_jeans_501)
- **Named Levi's 501 colourways:**
  - "Sweater Weather – Grey" (grey denim) — [Levi's 501 Grey](https://www.levi.com/US/en_US/clothing/men/jeans/straight/501-original-mens-jeans/p/005013530)
  - "Rinse – Dark Wash" — [Levi's 501 Rinse](https://www.levi.com/US/en_US/clothing/men/jeans/straight/501-original-mens-jeans/p/005010115)
  - From a third-party guide (may be dated): Clean Rigid, Light Stonewash, Optic Daisy (bright white), Timberwolf Twill (khaki) — [Real Men Real Style guide](https://www.realmenrealstyle.com/mens-levis-jeans-buying-guide/)
- **Levi's India jeans colour filter** includes Dark blue, Dark green, Dark indigo, Grey, Indigo — [Levi's India jeans](https://levi.in/collections/men-jeans?page=2)
- **Indian marketplace (Flipkart), one value jean (Metronaut):** Black, Blue, Dark Blue, Dark Grey, Green, Grey — [Flipkart Metronaut](https://www.flipkart.com/metronaut-slim-men-blue-jeans/p/itmda3fda343aefc). Grey jeans are common product titles on Flipkart, e.g. Lzard and Muktips — [Flipkart Lzard grey](https://www.flipkart.com/lzard-regular-men-grey-jeans/p/itm7b7c2fdb7ea79)

**Linen trousers**
- **Zara India linen trousers:** light beige, light grey, black, brown/taupe, burgundy, white — [Zara India linen](https://www.zara.com/in/en/man-trousers-linen-l851.html)
- **H&M Asia linen trousers (some tagged Summer 2025):** black, cream, dark brown. Regular-fit linen-blend trousers come in cream, black, white, dark beige and sage green — [H&M Asia linen trousers](https://www2.hm.com/en_asia1/men/shop-by-product/linen/trousers.html)
- **Myntra:** has a men's linen trousers category (exists; facet counts not retrieved; page timed out) — [Myntra linen trousers](https://www.myntra.com/men-linen-trousers)

**Chino and linen shorts**
- **Zara US chino shorts:** washed green, light yellow, faded blue, pearl grey — [Zara chino shorts](https://www.zara.com/us/en/man-bermudas-chino-l2535.html)
- **Zara US linen shorts:** white, black, blue, light beige, brown/taupe, light grey — [Zara linen shorts](https://www.zara.com/us/en/man-bermudas-linen-l601.html)
- **H&M US linen shorts:** light beige, white, black, light blue, dark pink, dark brown. Navy and dusty blue appear on some premium styles — [H&M linen shorts](https://www2.hm.com/en_us/men/products/shorts/linen.html)
- **Next UK:**
  - Sage Green Straight Fit Stretch Chino Shorts — [Next sage shorts](https://www.next.co.uk/style/st447779/988512)
  - Next has a dedicated green chino-shorts filter page — [Next green chino shorts](https://www.next.co.uk/shop/gender-men-category-shorts/colour-green-style-chino)

**Sweatpants / joggers / track pants**
- **Uniqlo US joggers & sweatpants colour facet:** Beige 2, Black 14, Blue 14, Brown 3, Gray 13, Green 7 — [Uniqlo US joggers (brown filter)](https://www.uniqlo.com/us/en/men/pants/joggers-and-sweatpants/brown)
- **Uniqlo US men's sweatpants filters:** White, Gray, Black, Red, Beige, Brown, Green, Blue — [Uniqlo US sweatpants](https://www.uniqlo.com/us/en/men/bottoms/sweatpants?path=%2C%2C31817%2C)
- **Uniqlo : C Wide Sweatpants (unisex, 2025 release):** olive, grey, beige, navy, black. Colour codes include 31 Beige and 08 Dark Gray — [eBay listing](https://www.ebay.com/itm/177217511586). A brown Uniqlo : C filter page exists in the EU store — [Uniqlo LT brown](https://www.uniqlo.com/eu-lt/en/men/bottoms/joggers-and-sweatpants?colorCodes=COL34&tagSpecialCollection=uniqlo-c)
- **Myntra track pants colour facets:**
  - All track pants: Black 83633, Multi 71191, Grey 51469, White 26464, Olive 26459, Grey Melange 23891, Navy Blue 5828 — [Myntra track pants](https://www.myntra.com/track-pants-for-men)
  - Gym track pants: Multi 26584, Black 21743, Grey 13071, White 7285, Olive 3008, Blue 2603, Grey Melange 2173 — [Myntra gym track pants](https://www.myntra.com/men-gym-track-pants)
  - "GenZ" relaxed/jogger trackpants: Black 3580, Grey 2847, Navy Blue 2093, Blue 1382, Brown 1380, Cream 588, Beige 429 — [Myntra GenZ trackpants](https://www.myntra.com/trackpants-for-men-fwd)
  - An older Myntra track-pants snapshot (metadata ~4,000 days old, so stale): Grey, Black, Blue, Brown, Cream, Navy, Charcoal — [Myntra men-trackpants](https://www.myntra.com/men-trackpants)

### Inferences
Tiers are my judgement from the evidence above. "n/e" means no evidence was found for that market. Library ids are shown.

**Formal / tailored trousers (`wool-trousers`)**

| Colour | UK | US | Europe | India |
|---|---|---|---|---|
| navy | CORE | CORE | CORE | CORE |
| charcoal / mid-grey / light-grey | CORE | CORE | CORE | CORE ("Grey" is the #1 Myntra facet) |
| black | CORE (Next, Slaters, Moss Bros) | CORE (Next US, Boohooman) | OCCASIONAL (Massimo Dutti "smaller numbers") | CORE (#2 Myntra facet) |
| stone / sand / beige | OCCASIONAL (Slaters stone, Moss Bros summer) | OCCASIONAL (Peter Millar stone) | OCCASIONAL (beige 5th at Massimo Dutti) | CORE (Beige 1174; LP 324; PE 216) |
| brown (tobacco / chocolate) | RARE–OCCASIONAL (Moss Bros "tobacco" summer) | n/e | CORE at Massimo Dutti (brown #1); other EU retailers not checked | CORE (Brown 1672) |
| mid-blue, not navy | OCCASIONAL (Moss Bros "blues") | n/e | OCCASIONAL ("blue" #2 at Massimo Dutti, likely includes navy) | CORE (Blue 1691; PE "Medium Blue") |
| olive / green | n/e | n/e | OCCASIONAL ("green" 4th at Massimo Dutti) | OCCASIONAL (Green 564; LP Olive 150; PE Olive 133) |
| cream | n/e | n/e | RARE (ecru "smaller numbers") | RARE–OCCASIONAL (PE cream solid) |
| burgundy | RARE (Moss Bros winter) | n/e | n/e | n/e |
| khaki | n/e | n/e | n/e | OCCASIONAL (PE Khaki 108, not formal-only) |

**Chinos**
- **CORE everywhere:** khaki/sand/stone (beige), navy, black, olive, grey (charcoal or mid-grey).
- **OCCASIONAL:** brown (J.Crew River Brown and Inky Mocha, Uniqlo deep brown, Zara camel); forest (J.Crew Forest Night); white (J.Crew); slate-blue (J.Crew Overcast Blue, Dockers Steelhead); sage (Next); cream (Levi's India).
- **RARE:** red (Next); coral and mauve (Levi's India filter); pink (Uniqlo, possibly women's only).
- **Not found at any checked mainstream retailer:** mustard, terracotta, dusty blue.
- **App change this implies:** black is CORE in real chino ranges (Dockers, J.Crew, Uniqlo, Levi's India), but the app lists it as rare.

**Five-pocket jeans**
- **CORE:** dark wash/rinse, mid wash, black, light wash.
- **OCCASIONAL:** grey denim. It is a facet at Levi's US and Levi's India and common on Flipkart. The app has no grey denim colour.
- **RARE:**
  - White (Levi's US, 2 items on the 501 facet)
  - Ecru (not a Levi's facet label; not evidenced)
  - Tan, brown and green non-denim five-pockets (Levi's facets; Levi's India "Dark green"; Flipkart Green)

**Linen trousers**
- **CORE:** beige/sand, white, black, cream, grey (light-grey). Black appears at both Zara and H&M, so the app's "rare" tag for black looks too low.
- **OCCASIONAL:** dark brown (H&M, Zara brown/taupe), sage (H&M), navy (no evidence here; assumed from the app's existing data).
- **RARE:** burgundy (Zara India).

**Chino shorts**
- **CORE:** beige/stone, navy, olive/green, black.
- **OCCASIONAL:** white, light grey, dusty or faded blue, sage.
- **RARE:** light yellow (Zara), dark pink (H&M linen shorts).

**Joggers / sweatpants**
- **CORE:** black, grey (light-grey melange and mid/charcoal), navy.
- **OCCASIONAL:**
  - Olive: Myntra Olive is about 26k, near White. Uniqlo : C carries it.
  - Beige/cream: Uniqlo, Myntra Cream and Beige.
  - Brown: Uniqlo 3, Myntra GenZ 1380.
  - White: Myntra 26k.
  - Blue (non-navy): Uniqlo Blue 14, Myntra Blue.
- **RARE:** red (Uniqlo filter).
- **App change this implies:** the current `rareColors: ['olive','ecru']` understates olive, beige, brown and white.

### Gaps
- Retailers named in the brief but not reached by any method:
  - **UK:** M&S, Charles Tyrwhitt, T.M. Lewin, John Lewis, Reiss, Levi's UK. Uniqlo UK timed out.
  - **US:** Brooks Brothers, Banana Republic, Gap, Bonobos, Amazon Essentials, Jos. A. Bank.
  - **Europe:** H&M (outside linen), Mango, COS, C&A, Suitsupply.
  - **India:** Van Heusen, Allen Solly, Arrow, Raymond/Park Avenue, Blackberrys, AJIO.

  So most UK/US/EU tiers rest on two to four retailers each. Counts across "most sampled retailers" could not be computed for those markets.
- **Myntra counts:** cached snapshots of unknown date that mix solid and textured items and many sellers. The Olive count for "Men Formal Trousers" was not visible.
- **Jeans in India:** no Myntra jeans facet counts were found.
- **Dockers colour names:** Steelhead, Pembroke and Dark Ginger could not be seen, because the site blocked fetches. Their mapping is inferred from the names only.
- **Mustard and terracotta chinos:** no mainstream retailer evidence either way. Absence in snippets is not proof of absence.

## How do retailer colour names map onto the app's 48 library colours, and where are the gaps?

### Takeaway
Most retailer names map cleanly onto the library. There are two real gaps and several weaker ones:
- **Grey denim (real gap):** the library has greys, but none with the `denim` role.
- **Indian "Blue" / "Medium Blue" formal trouser (real gap):** a mid suiting blue between navy and cornflower that only `mid-wash` (a denim colour) approaches.
- **Weaker gaps:** a true red chino, light yellow shorts, and a cooler "dusty/faded blue" non-denim.

### Cited Findings
- Retailer colour names come from the sources cited in the first section. Key examples:
  - Myntra facets: Grey, Black, Navy Blue, Blue, Brown, Beige, Green, Olive, Khaki, Cream, Grey Melange — [Myntra formal](https://www.myntra.com/men-formal-trousers), [Myntra track pants](https://www.myntra.com/track-pants-for-men)
  - J.Crew 484 colour names — [J.Crew 484](https://www.jcrew.com/p/mens/categories/clothing/pants-and-chinos/chino/484-slim-fit-stretch-chino-pant/AR885)
  - Dockers names — [Dockers US](https://us.dockers.com/collections/mens-ultimate-chino)
  - Peter England "Medium Blue", "Beige 1/2", "Jet Black" — [Amazon.in PE](https://www.amazon.in/Peter-England-Work-Utility-Pants/dp/B0BLRZ7ZJL)
  - Levi's "Sweater Weather – Grey", "Optic Daisy", "Timberwolf Twill" — [Levi's Grey 501](https://www.levi.com/US/en_US/clothing/men/jeans/straight/501-original-mens-jeans/p/005013530), [RMRS](https://www.realmenrealstyle.com/mens-levis-jeans-buying-guide/)
  - Zara "light yellow", "faded blue", "pearl grey", "washed green" — [Zara chino shorts](https://www.zara.com/us/en/man-bermudas-chino-l2535.html)
- **"Fawn"** did not appear as a colour name in any Indian formal-trouser result. Beige (with numbered variants) and Khaki are the names used — [Amazon.in PE](https://www.amazon.in/Peter-England-Work-Utility-Pants/dp/B0BLRZ7ZJL), [Myntra PE](https://www.myntra.com/peter-england-trousers)

### Inferences
The mapping below is my judgement. The approximate hexes for gaps are estimates, not measured from product images.

| Retailer name (where) | Nearest library id | Note |
|---|---|---|
| Grey / Grey Melange (Myntra, Uniqlo) | light-grey (melange), mid-grey | |
| Onyx Grey, Jet Grey (J.Crew) | charcoal | |
| Black, Jet Black (all) | black | |
| Faded Black (J.Crew chino) | washed-black or charcoal | washed-black carries the `denim` role, so charcoal is safer for a chino |
| Navy, Navy Blue, Pembroke (Dockers, name only) | navy | |
| Blue (Myntra formal), Medium Blue (PE) | **GAP**; nearest mid-wash (#4a638d), but that is a denim colour | suggest a "Suiting Blue" ≈ **#3e5687** |
| Overcast Blue (J.Crew), Steelhead (Dockers, name only), faded blue (Zara), dusty blue (H&M) | slate (#677283) or chambray (#9eb4d3) | the gap between them suggests a "Dusty Blue" ≈ **#8197b0** (weak gap) |
| Light blue (H&M linen shorts) | light-blue / sky-blue | |
| Beige, Beige 1/2, light beige, Weathered Chino | sand (alias beige) or stone | |
| Khaki, New British Khaki, Timberwolf Twill | khaki | |
| dark beige (H&M) | khaki | |
| Cream (PE, H&M, Myntra) | cream | |
| ecru (Massimo Dutti) | ecru | |
| White, Optic Daisy | optic-white | |
| Mushroom (J.Crew) | taupe or stone | |
| camel (Zara chino) | camel | |
| Brown (Myntra), River Brown (J.Crew), Moss Bros "tobacco" | tobacco or chocolate | |
| deep brown (Uniqlo 34), dark brown (H&M), Inky Mocha (J.Crew) | chocolate or espresso | |
| brown/taupe (Zara) | taupe | |
| Dark Ginger (Dockers, name only) | cognac or rust | unverified visually |
| Olive, Olive green | olive | |
| Green (Myntra facet) | ambiguous: olive, forest or moss | |
| Catskill Green (J.Crew), washed green (Zara) | moss or sage | |
| sea green (Zara) | sage or teal | |
| Forest Night (J.Crew) | forest | |
| Sage Green (Next, H&M) | sage | |
| Burgundy (Zara linen, Moss Bros) | burgundy | |
| Red (Next chino) | brick (#a14d3a) is the nearest | a clear "chino red" is brighter, ≈ **#b23a35** (partial gap) |
| Coral (Levi's India chinos) | coral | |
| Mauve (Levi's India) | dusty-pink or lavender | partial |
| Pink (Uniqlo), dark pink (H&M) | dusty-pink | dark pink is deeper, ≈ **#c0727f** (weak gap) |
| light yellow (Zara shorts) | **GAP**; ochre is too saturated and dark | ≈ **#eee2a6**. Pale yellow is already logged as D15 stretch |
| pearl grey (Zara) | light-grey | |
| Grey denim ("Sweater Weather – Grey", Levi's Grey facet, Flipkart Grey/Dark Grey jeans) | mid-grey or charcoal by hex, but neither has the `denim` role | **GAP (role)**: "Grey Denim" ≈ **#6f7276**; a darker variant ≈ **#4b4e53** sits near washed-black |
| Purple (Levi's facet) | aubergine | rare novelty |
| Tan (Levi's jeans facet) | khaki or tan | |

**Checks requested in the brief**
- **Indian formal trousers**
  - Beige/fawn → sand or stone (covered).
  - Brown → tobacco or chocolate (covered).
  - Olive → olive (covered).
  - Black → black (covered).
  - Mid-blue → **GAP**.
- **Jeans**
  - Raw indigo → indigo-rinse (covered).
  - Black → washed-black or black (covered).
  - White → optic-white (covered).
  - Ecru → ecru (covered).
  - Grey denim → **GAP**.
- **Bold chinos**
  - Red → brick (partial).
  - Sage → sage (covered).
  - Mustard → mustard (covered, but not evidenced at retail).
  - Terracotta → terracotta (covered, but not evidenced at retail).
  - Dusty blue → slate or chambray (weak gap).
- **Joggers:** olive, beige, brown, white and cream are all covered by existing ids (olive, sand, tobacco or chocolate, optic-white, cream). Non-navy "Blue" joggers are ambiguous: mid-wash is the nearest by hex but has the wrong role, and cornflower is an accent.

### Gaps
- No product images were inspected, so every mapping is by colour name only. Dockers "Steelhead", "Pembroke" and "Dark Ginger" are especially uncertain.
- Myntra's generic "Blue" and "Green" facets bundle many shades. The split between mid-blue, royal and teal-blue, or between olive and bottle green, could not be measured.

## Do the markets differ materially (especially Indian formal trousers vs UK/US tailored trousers)?

### Takeaway
Yes. Indian "formal trousers" are a mass category with a visibly broader spread than UK/US tailoring:
- **Black** ranks #2.
- **Mid-blue (not navy)**, **brown** and **beige** each run at roughly a third to a half of the grey count.
- **Olive and green** are a real tail.

UK/US tailored ranges centre on navy, charcoal and grey, with black and stone as secondary. Europe (Massimo Dutti, one retailer) leans brown and earthy.

### Cited Findings
- **India:** Myntra Men Formal Trousers facet: Grey 4157, Black 3368, Navy Blue 2375, Blue 1691, Brown 1672, Beige 1174, Green 564 — [Myntra](https://www.myntra.com/men-formal-trousers). Blue and Brown each ≈ 40% of Grey; Beige ≈ 28% (arithmetic from these counts).
- **India, brand level:** Louis Philippe Grey > Black > Navy > Beige > Brown > Olive > Blue — [Myntra LP](https://www.myntra.com/louis-philippe-trousers). Peter England Navy > Grey > Black > Beige > Brown > Olive > Khaki — [Myntra PE](https://www.myntra.com/peter-england-trousers)
- **India, a single PE formal style** is sold in two beiges, Medium Blue and Olive alongside greys, navy and black — [Amazon.in PE](https://www.amazon.in/Peter-England-Work-Utility-Pants/dp/B0BLRZ7ZJL)
- **UK/US tailored examples:**
  - Next: charcoal, black, navy — [Next US](https://www.next.us/en/shop/mens/clothing/trousers/f/fit-tailored)
  - Peter Millar: navy, stone, charcoal — [Peter Millar](https://www.petermillar.com/c/men/bottoms/pants)
  - Slaters: navy, black, charcoal, beige, stone — [Slaters](https://www.slaters.co.uk/mens-trousers/navy-trousers)
  - Moss Bros: black, burgundy, navy (winter); stone, tobacco, greys, blues (summer) — [Moss Bros](https://us.mossbros.com/trousers/tailored-fit)
- **Europe:** Massimo Dutti trousers, brown most common, then blue, grey, green and beige — [Massimo Dutti GB](https://www.massimodutti.com/gb/men/trousers-n1399)
- **Indian chinos** add colours rarely seen in UK/US core ranges: Levi's India chinos filter includes Coral, Mauve and Cream — [Levi's India chinos](https://www.levi.in/men/clothing/chinos)
- **Indian track pants** show Olive and White at volumes comparable to each other (≈26k each) and well above Navy (5.8k) — [Myntra track pants](https://www.myntra.com/track-pants-for-men). In Uniqlo US joggers, Blue (14) and Green (7) are substantial — [Uniqlo US](https://www.uniqlo.com/us/en/men/pants/joggers-and-sweatpants/brown)

### Inferences
- **For an Indian user, the current `wool-trousers` list misses common colours.**
  - **Black** sits in `rareColors`, but it is CORE.
  - **Brown** sits in `rareColors` as chocolate/espresso, but it is CORE; tobacco is not listed at all.
  - **Mid-blue** is absent.
  - **Cream** is listed as common, which may be too high for India: it appears only as a single PE style.

  Widening the picker list to include black, tobacco, chocolate and a mid-blue would match real Indian shopping.
- **The Indian category is not wool.** Indian "formal trousers" are a different product from Western wool tailoring. These are mainly poly-viscose or cotton-blend office trousers; this is my understanding and wasn't evidenced here (see Gaps). The colour spread follows office-uniform norms (black, grey, navy, blue, brown, beige), not tailoring canon.
- **UK/US black is a mass-market colour.** It appears in tailored trousers at Next, Slaters and Moss Bros, so it is at least OCCASIONAL there too, not rare.
- **Europe is uncertain.** The earthy lean (brown first) rests on one retailer, so treat it as a hint, not a finding.
- **Smaller markets in other garments are minor.** Jeans and chinos look broadly similar across markets, with India's marketplace tail wider (more grey denim, coral and mauve chinos).

### Gaps
- No usable data from Charles Tyrwhitt, M&S, T.M. Lewin, Reiss, Brooks Brothers, Jos. A. Bank or Suitsupply, which are the core UK/US/EU tailoring retailers. The UK/US side of the comparison is therefore thin.
- No fabric-composition data was gathered for Indian formal trousers. The claim that they are mostly poly-viscose, not wool, is unverified here.
- Myntra facets include textured and stripe items, so the "solid only" spread may differ somewhat.

## Are there common bottom garments the app lacks?

### Takeaway
Four gaps are worth noting:
- **Pleated trousers:** a large, distinct mass-market listing in India (thousands of items on Myntra).
- **Cargo trousers:** cited in trend coverage as the strongest-growing casual trouser.
- **Indian "formal trousers":** a mass category that only loosely matches the app's "Wool trousers".
- **Linen and denim shorts:** separate from chino shorts.

Corduroy exists but is a smaller, seasonal niche (already on the app's stretch list).

### Cited Findings
- **Myntra "Pleated Trousers Men" category:** Black 2320, Grey 1914, Beige 928, Brown 860, Navy 639, Green 437, Olive 415, so more than 7,500 items across the top seven colours — [Myntra pleated](https://www.myntra.com/pleated-trousers-men)
- **Myntra "Men Formal Trousers"** is its own category, with roughly 16k items across the top seven colours (sum of the facets above) — [Myntra formal](https://www.myntra.com/men-formal-trousers)
- **Trend coverage:**
  - Cargo pants "continue to dominate search interest and sales", and pleated trousers and chinos are "experiencing a resurgence" — [Accio 2025 trends](https://www.accio.com/business/trend-for-mens-trousers-2025)
  - Searches for specific trouser types stayed low from Aug 2024 to Aug 2025 except men's cargo pants, which spiked in March 2025 — [Accio](https://www.accio.com/business/latest-trend-in-mens-trousers)
  - This is a B2B sourcing site, so it is weak evidence.
- **Corduroy:** searches fell 56.5% from Jan to Jul 2025 while sales were reportedly steady (single weak source) — [Accio](https://www.accio.com/business/latest-trend-in-mens-trousers). Corduroy cargo trousers are widely listed across brands on Stylight — [Stylight UK](https://www.stylight.co.uk/Cargo-Trousers/Corduroy/Men/)
- **Linen shorts** are a dedicated category at Zara and H&M — [Zara linen shorts](https://www.zara.com/us/en/man-bermudas-linen-l601.html), [H&M linen shorts](https://www2.hm.com/en_us/men/products/shorts/linen.html)
- **Track pants** (Myntra) and **joggers & sweatpants** (Uniqlo) are the retail category names for the app's "Sweatpants" — [Myntra](https://www.myntra.com/track-pants-for-men), [Uniqlo US](https://www.uniqlo.com/us/en/men/pants/joggers-and-sweatpants/brown)
- **Uniqlo also sells "geared"/cargo joggers in olive and navy** — [search summary of Uniqlo listings](https://www.sopicks.com/brand/uniqlo/pants/men)

### Inferences
- **Cargo trousers** (olive, khaki, black, stone) and **pleated trousers** (black, grey, beige, brown) are the most likely garments a user expects but doesn't find.
- **A distinct "Formal trousers" (non-wool) garment, or a renamed "Wool trousers", would fit the Indian market better.** The colour list would be grey, black, navy, mid-blue, brown and beige, with olive as less common.
- **Drawstring/relaxed trousers and corduroy** are already on the app's stretch list (CLAUDE.md §13). This research adds no strong reason to move them up.

### Gaps
- No Lyst Index or EDITED data was retrieved, so there are no reliable sales or market-share figures for cargo, pleated or corduroy trousers.
- Denim shorts and cargo shorts were not researched.
