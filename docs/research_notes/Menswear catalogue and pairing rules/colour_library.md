# Colour library for Western menswear (solid fabrics and leathers)

Scope: solid colours that men realistically wear in tops, bottoms, layers and footwear, proposed as a replacement for the colour library in `src/data/colors.ts`. Researched 2026-12-07.

**How to read the values.** Every hex below is a *representative* sRGB value. Real cloth and leather vary by dye lot, weave, finish and light. Leather in particular changes with lighting and screens ([The Shoe Snob, colour online and lighting](https://theshoesnobblog.com/understanding-shoe-colors-online-and-lighting/)). Where possible a value is anchored to a **Pantone Fashion, Home + Interiors (TCX)** reference. The TCX hex values come from a community dataset of 2,310 FHI colours: [Margaret2/pantone-colors on GitHub](https://github.com/Margaret2/pantone-colors), whose README says the names are Pantone's copyright and the hex numbers are freely available on Pantone's website. Pantone's own authoritative data is spectral data for its cotton (TCX) swatches, sold commercially ([Pantone, Cotton Swatch Spectral Data](https://www.pantone.com/products/fashion/cotton-swatch-spectral-data)). So the TCX hex is Pantone's screen approximation of a cotton swatch, not a measurement. Values marked **ESTIMATE** are my own judgement, usually because the Pantone colour with the menswear name is visibly wrong for the garment (see Q4).

OKLCH values were computed from the hex with the standard OKLab matrices (my own script, run 2026-12-07; `src/color/` should re-derive them). Every hex is in sRGB by construction, but rounding OKLCH to 3 decimal places can land a hair outside the gamut, so keep the existing gamut unit test. "ΔEok" is Euclidean distance in OKLab.

---

## Q1. Which named colours are standard in menswear fabrics, and what are their values and classifications?

### Takeaway
A 48-colour library covers the ordinary colours of shirts, knitwear, chinos, denim, outerwear and shoes. It keeps 31 of today's 32 entries (ink merges into navy), retunes a few values and adds 17 missing colours: cream, sky blue, cornflower, dark wash, sand, tan, snuff, chocolate, moss, teal, pale pink, salmon, coral, brick, ochre, lavender and aubergine. Every pair is at least ΔEok 0.031 apart (light grey and lavender is the closest), so no two swatches are near-duplicates.

### Cited Findings

**Evidence that these colours are standard (by group)**
- Whites and creams: Gentleman's Gazette's essential dress-shirt colours, in order, are white ("complements every skin tone"), blue, **ivory** ("a subtle yet essential variation from plain white", suited to "warmer shades" and "tweed"), **pink**, **light grey** ("a versatile neutral option that can be dressed up or down") and **burgundy** ("a rich, deep color", for autumn and winter). — [Gentleman's Gazette, First 10 Dress Shirts](https://www.gentlemansgazette.com/must-have-dress-shirts/)
- Permanent Style ran a 2025 piece on favourite off-white (cream) shirts, which suggests that off-white/cream is its own shirt category. Only the title and summary were seen. — [Permanent Style, The cream of the crop: off-white shirts](https://www.permanentstyle.com/2025/08/the-cream-of-the-crop-my-favourite-off-white-shirts.html)
- Real Men Real Style mentions cream (rollneck), light blue (shirt), charcoal (suit), camel, cognac, chocolate brown (suede jacket), burgundy, rust (overshirt, suede shoes), mustard (knit tie), teal (tie) and kelly green (chinos, "takes a lot of confidence"). — [Real Men Real Style, colour wheel for menswear](https://www.realmenrealstyle.com/color-wheel-menswear/)
- Blues: Gentleman's Gazette says light blue "complements almost every suit color". It adds that "a pastel or lighter shade of blue is a great starting point, as it offers maximum versatility", that a second, darker or lighter twill shade complements it, and that royal blue is "a bolder alternative". — [Gentleman's Gazette](https://www.gentlemansgazette.com/must-have-dress-shirts/)
- Retailers sell light blue as a named shirt colour (retailer evidence): Suitsupply "Light Blue Cotton Shirt" ([Suitsupply](https://suitsupply.com/en-in/men/shirts/light-blue-cotton-shirt/HCS10024BL1.html)), COS "relaxed oxford shirt light blue" ([COS](https://www.cos.com/en-au/men/menswear/shirts/cottonshirts/product/relaxed-oxford-shirt-light-blue-1269790004)).
- Chambray and denim shirts are an established menswear category (Permanent Style sells its own denim shirt and a lighter-denim version). — [Permanent Style, Everyday Denim](https://www.permanentstyle.com/2019/03/everyday-denim-shirts-back-in-stock-and-lighter-denim-for-the-first-time.html); [Permanent Style × Buck Mason work shirt, Nov 2026](https://www.permanentstyle.com/2026/11/introducing-the-work-shirt-with-buck-mason.html)
- Chino colours (retailer evidence): an Aubin chino at John Lewis comes in navy, khaki, light khaki, stone and toffee ([John Lewis](https://www.johnlewis.com/aubin-witham-stretch-chinos/stone/p113098280)). According to a search snippet, Charles Tyrwhitt's chino guide calls stone, tan, olive and light grey classic neutrals, and its Ultimate Chino comes in 19 colours. A direct fetch didn't return the page body, so this is **unverified** ([Charles Tyrwhitt, Ultimate Chinos](https://www.charlestyrwhitt.com/intl/editorial-style-tips/ultimate-chinos.html)). Hackett has a grey-chino category ([Hackett](https://www.hackett.com/uk/en_gb/men/b/trousers/gray-chinos/)).
- MR PORTER's colour guide uses light-grey trousers with a navy blazer and tan desert boots with olive chinos as subtle-contrast examples. It also includes a dark-green suit with a light-brown sweater. — [MR PORTER, how to wear colour](https://www.mrporter.com/en-kw/journal/fashion/how-to-wear-bold-colour-770058) (read via search summary, not a full fetch)

**Proposed library (48 colours)**

Families stay as the four in the code. Roles, temperature and formality follow the rules in `docs/styling-rules.md`. Column "Ref" gives the Pantone TCX anchor, all from the [Margaret2/pantone-colors dataset](https://github.com/Margaret2/pantone-colors) unless marked ESTIMATE. "Nearest" is the closest other colour in this library, for checking distinctness.

*Core neutrals*

| id | Name (aliases) | Hex | OKLCH [L, C, h] | Ref | Typical garments | Roles | Temp | Formality | Nearest |
|---|---|---|---|---|---|---|---|---|---|
| optic-white | Optic White (white) | #f4f5f0 | [0.968, 0.007, 116] | TCX 11-0601 Bright White | dress shirts, OCBD, tees, polos, leather sneakers | neutral, leather* | neutral | 0 | cream 0.039 |
| cream | Cream (ivory, off-white) | #f5ecd2 | [0.943, 0.036, 91] | TCX 11-0507 Winter White | shirts, rollnecks, knitwear, linen trousers | neutral | warm | 0 | optic-white 0.039 |
| ecru | Ecru (undyed, natural) | #e6dac4 | [0.892, 0.032, 83] | TCX 12-0703 Seedpearl (ESTIMATE mapping; see Q4) | ecru denim, knitwear, chore jackets, canvas sneakers | neutral, leather* | warm | 0 | pale-pink 0.047 |
| light-grey | Light Grey (heather grey, pale grey) | #c5c6c7 | [0.826, 0.002, 248] | TCX 14-4102 Glacier Gray | shirts, tees, sweatshirts, light-grey trousers | neutral | neutral | 0 | lavender 0.031 |
| mid-grey | Mid Grey (grey flannel) | #848182 | [0.606, 0.004, 355] | TCX 17-4016 Gray Flannel | flannel trousers, suits, knitwear, grey suede | neutral, leather* | neutral | 0 | moss 0.060 |
| charcoal | Charcoal | #434447 | [0.387, 0.005, 271] | TCX 19-0201 Asphalt (Pantone's "Charcoal Gray" 18-0601 #6c6868 is too light; see Q4) | suits, trousers, knitwear, overcoats | neutral | neutral | +1 | dark-wash 0.042 |
| black | Black | #1b1b1d | [0.223, 0.004, 286] | ESTIMATE (TCX 19-0303 Jet Black #2d2c2f reads lighter, being a cotton swatch) | shoes, knitwear, trousers, jackets | neutral, leather | neutral | +1 | washed-black 0.078 |
| navy | Navy (midnight, ink, dark navy) | #1f2a44 | [0.288, 0.050, 266] | ESTIMATE, between TCX 19-4024 Dress Blues #2a3244 and current #1a2b49 | suits, blazers, chinos, knitwear, overcoats, navy suede | neutral, leather* | cool | +1 | washed-black 0.042 |

*Denim and muted blues*

| id | Name (aliases) | Hex | OKLCH | Ref | Typical garments | Roles | Temp | Formality | Nearest |
|---|---|---|---|---|---|---|---|---|---|
| light-blue | Light Blue (pale blue, oxford blue) | #c7dbea | [0.881, 0.030, 240] | ESTIMATE (current oxford-blue value; nearest TCX 13-4304 Ballad Blue #c0ceda) | dress shirts (poplin, twill), OCBD | neutral (inferred, see Q3) | cool | 0 | lavender 0.058 |
| sky-blue | Sky Blue | #adbed3 | [0.795, 0.035, 254] | TCX 14-4112 Skyway | deeper shirt shades, polos, knitwear, linen | neutral (inferred) | cool | 0 | chambray 0.035 |
| chambray | Chambray | #9eb4d3 | [0.764, 0.051, 257] | TCX 15-4030 Chambray Blue | chambray and work shirts | neutral | cool | −1 | sky-blue 0.035 |
| cornflower | Cornflower (French blue) | #7391c8 | [0.656, 0.089, 262] | TCX 16-4031 Cornflower Blue | French-blue shirts, polos, knitwear, linen | accent (one school; see Q3) | cool | 0 | light-wash 0.049 |
| light-wash | Light Wash | #7ba0c0 | [0.690, 0.062, 245] | TCX 16-4120 Dusk Blue (approximate) | jeans, denim jackets, denim shirts | neutral, denim | cool | −1 | cornflower 0.049 |
| mid-wash | Mid Wash | #4a638d | [0.498, 0.074, 260] | TCX 18-3928 Dutch Blue | jeans, denim jackets | neutral, denim | cool | 0 | slate 0.067 |
| dark-wash | Dark Wash | #35465e | [0.390, 0.046, 257] | TCX 19-4118 Dark Denim | jeans | neutral, denim | cool | 0 | charcoal 0.042 |
| indigo-rinse | Indigo Rinse (raw, dark indigo) | #233658 | [0.334, 0.065, 261] | TCX 19-4027 Estate Blue | raw and rinse jeans, indigo overshirts | neutral, denim | cool | +1 | navy 0.049 |
| washed-black | Washed Black | #2b2e33 | [0.300, 0.010, 261] | ESTIMATE (current value) | black jeans | neutral, denim | neutral | 0 | espresso 0.041 |
| slate | Slate (blue-grey) | #677283 | [0.549, 0.030, 259] | TCX 18-3916 Flint Stone | knitwear, chinos, overshirts | neutral | cool | 0 | taupe 0.058 |

*Earth neutrals and browns (light to dark)*

| id | Name (aliases) | Hex | OKLCH | Ref | Typical garments | Roles | Temp | Formality | Nearest |
|---|---|---|---|---|---|---|---|---|---|
| stone | Stone (putty, oatmeal) | #d4cab0 | [0.840, 0.037, 89] | TCX 13-0711 Putty | chinos, linen, knitwear, stone suede | neutral, earth, leather* | warm | 0 | sand 0.035 |
| sand | Sand (beige) | #d1be9b | [0.809, 0.052, 83] | TCX 14-1110 Boulder (Pantone's "Beige" 14-1118 #d5ba98 is ΔEok 0.011 away, so the two merge) | chinos, linen, sand suede chukkas | neutral, earth, leather* | warm | 0 | stone 0.035 |
| khaki | Khaki (chino khaki) | #baaa91 | [0.745, 0.039, 79] | TCX 15-1116 Safari | chinos, field jackets | neutral, earth | warm | 0 | sage 0.045 |
| camel | Camel | #b4835b | [0.649, 0.082, 60] | TCX 16-1336 Biscuit (Pantone's "Camel" 17-1224 #b0846a is ΔEok 0.019 away and pinker) | overcoats, knitwear, suede jackets | neutral, earth | warm | 0 | tan 0.057 |
| tan | Tan (caramel, light brown) | #a47149 | [0.592, 0.085, 58] | TCX 17-1137 Cashew (ESTIMATE mapping to tan shoe leather) | tan leather shoes, tan suede, suede jackets | earth, leather | warm | −1 | snuff 0.050 |
| snuff | Snuff | #8b6a4f | [0.550, 0.058, 60] | TCX 18-1029 Toasted Coconut (ESTIMATE mapping to C.F. Stead snuff) | suede shoes and boots, suede jackets, cords | earth, leather | warm | −1 | taupe 0.040 |
| taupe | Taupe (grey-brown) | #7b6660 | [0.529, 0.029, 36] | TCX 18-1312 Deep Taupe | knitwear, chinos, taupe suede | neutral, earth, leather* | warm | 0 | snuff 0.040 |
| cognac | Cognac | #97572b | [0.522, 0.103, 53] | TCX 18-1142 Leather Brown (Pantone's "Cognac" 18-1421 #8b645a is a mauve-brown; see Q4) | loafers, brogues, boots | earth, leather | warm | 0 | brick 0.038 |
| tobacco | Tobacco (mid brown, walnut, chili) | #755139 | [0.468, 0.061, 54] | TCX 18-1031 Toffee (≈ current value) | mid-brown shoes, tobacco suede, cords, knitwear | neutral, earth, leather | warm | 0 | cognac 0.069 |
| chocolate | Chocolate (dark brown) | #5c3e35 | [0.395, 0.045, 37] | TCX 19-1214 Chocolate Lab | dark-brown shoes and suede, cords, knitwear | neutral, earth, leather | warm | 0 | burgundy 0.045 |
| espresso | Espresso (very dark brown, coffee) | #40312f | [0.329, 0.022, 27] | TCX 19-0915 Coffee Bean | dark-brown shoes, knitwear, trousers | neutral, earth, leather | warm | 0 | washed-black 0.041 |
| olive | Olive | #646a45 | [0.509, 0.055, 116] | TCX 18-0527 Olive Branch | chinos, field and chore jackets, overshirts | neutral, earth | warm | 0 | taupe 0.061 |
| moss | Moss | #858961 | [0.616, 0.057, 113] | TCX 17-0525 Mosstone | knitwear, overshirts, chinos | neutral (inferred), earth | warm | −1 | mid-grey 0.060 |
| sage | Sage | #adbba1 | [0.774, 0.039, 130] | TCX 15-6313 Laurel Green (Pantone's "Sage" 16-0421 #91946e is yellower) | knitwear, shirts, linen | accent | cool (borderline; see Inferences) | −1 | khaki 0.045 |

*Statement and accent colours*

| id | Name (aliases) | Hex | OKLCH | Ref | Typical garments | Roles | Temp | Formality | Nearest |
|---|---|---|---|---|---|---|---|---|---|
| forest | Forest (bottle green, hunter) | #335749 | [0.425, 0.048, 167] | TCX 19-5511 Hunter Green (Pantone's "Bottle Green" 17-5722 #427d6d is a lighter blue-green) | knitwear, cords, chinos, overcoats | accent (dark) | cool | 0 | charcoal 0.063 |
| teal | Teal | #478589 | [0.577, 0.064, 201] | TCX 17-4919 Teal | knitwear, polos | accent | cool | 0 | slate 0.061 |
| petrol | Petrol (deep teal) | #18454b | [0.362, 0.049, 207] | TCX 19-4914 Deep Teal | knitwear, overshirts, chinos | accent (dark) | cool | 0 | dark-wash 0.049 |
| pale-pink | Pale Pink | #f8d7dd | [0.908, 0.038, 5] | TCX 12-2906 Barely Pink | dress shirts, OCBD | accent (one school treats it as a soft neutral; see Q3) | warm | 0 | ecru 0.047 |
| dusty-pink | Dusty Pink (dusty rose) | #dcb1af | [0.798, 0.050, 21] | TCX 14-1508 Silver Pink | knitwear, polos, linen | accent | warm | −1 | sand 0.053 |
| salmon | Salmon | #d29b83 | [0.736, 0.074, 45] | TCX 15-1322 Dusty Coral (Pantone's "Salmon" 14-1323 #faaa94 is too bright for fabric) | chinos, shorts, polos, linen shirts | accent | warm | −1 | khaki 0.048 |
| coral | Coral | #e9897e | [0.730, 0.119, 27] | TCX 16-1529 Burnt Coral (Pantone's "Coral" 16-1539 #ed7464 has C 0.153, which breaks the muted-palette limit) | polos, tees, shorts, chinos | accent | warm | −1 | salmon 0.053 |
| rust | Rust | #b55a30 | [0.570, 0.131, 44] | TCX 18-1248 Rust | overshirts, knitwear, cords, suede | accent | warm | 0 | brick 0.055 |
| terracotta | Terracotta | #c26a5a | [0.621, 0.116, 31] | TCX 17-1540 Apricot Brandy (ESTIMATE mapping) | knitwear, linen, polos | accent | warm | −1 | rust 0.059 |
| brick | Brick | #a14d3a | [0.522, 0.116, 34] | TCX 18-1350 Burnt Brick | knitwear, cords, chinos | accent | warm | 0 | cognac 0.038 |
| burgundy | Burgundy (wine) | #64313e | [0.384, 0.075, 5] | TCX 19-1617 Burgundy | knitwear, shirts, cords, chinos | accent (dark) | warm | 0 | oxblood 0.035 |
| oxblood | Oxblood | #70393f | [0.416, 0.078, 14] | TCX 19-1524 Oxblood Red | loafers, boots, knitwear | accent (dark), leather | warm | 0 | burgundy 0.035 |
| mustard | Mustard | #c6973f | [0.705, 0.118, 80] | TCX 15-0948 Golden Spice (ESTIMATE mapping) | knitwear, cords, overshirts | accent | warm | −1 | ochre 0.071 |
| ochre | Ochre | #d6af66 | [0.773, 0.102, 82] | TCX 14-1036 Ochre | knitwear, overshirts, linen | accent | warm | −1 | sand 0.061 |
| lavender | Lavender (lilac) | #d2c4d6 | [0.837, 0.029, 319] | TCX 13-3820 Lavender Fog | dress shirts, polos, knitwear | accent (one school: soft neutral) | cool | 0 | light-grey 0.031 |
| aubergine | Aubergine (eggplant, plum) | #462639 | [0.317, 0.056, 344] | TCX 19-2520 Potent Purple | knitwear, cords | accent (dark) | cool (borderline; see Inferences) | 0 | espresso 0.044 |

`leather*` = a proposed new leather role, needed so footwear can take sneaker or suede colours (see Q2). Formality values are a **Product heuristic** (see Inferences), not a source value.

**Change list against the current file (32 entries today, not 31 as the brief says)**
- Kept (some renamed): optic-white, ecru, heather-grey → light-grey, mid-grey, charcoal, navy, black, stone, khaki, camel, taupe, cognac, tobacco, espresso, olive, oxford-blue → light-blue, chambray, light-wash, mid-wash, slate, indigo-rinse, washed-black, burgundy, oxblood, rust, terracotta, mustard, sage, forest, petrol, dusty-pink.
- Merged: **ink → navy**. The current ink (#131a2b) is a darker navy (ΔEok 0.075 from the current navy), but nothing in the sources separates "ink" or "midnight" from navy as its own garment colour, and the swatch would sit almost on top of washed black and the new navy.
- Values changed beyond small tuning:
  - **taupe**: the current #8b7d71 is ΔEok 0.027 from mid grey, so it was nearly invisible as its own swatch.
  - **sage**: the current #96ac91 is fine. The change to Laurel Green is minor, just for the Pantone anchor.
  - **forest**: the current #20462f, at [0.359, 0.060, 155], is darker and more saturated than Hunter Green. Either value works.
  - **navy**: slightly less saturated.
  - **heather-grey/light-grey**: nearly unchanged.
- Added (17): cream, sky-blue, cornflower, dark-wash, sand, tan, snuff, chocolate, moss, teal, pale-pink, salmon, coral, brick, ochre, lavender, aubergine.

### Inferences
- **Formality bias (Product heuristic):** +1 for black, charcoal, navy and indigo rinse, the dark, low-chroma colours of suits and formal trousers. −1 for colours that sources and retailers place in casual garments: chambray, light wash, tan, snuff, moss, sage, and the warm brights (salmon, coral, terracotta, mustard, ochre, dusty pink). 0 elsewhere. Pale pink and lavender get **0, not −1**: Gentleman's Gazette lists pink among essential *dress* shirts ([source](https://www.gentlemansgazette.com/must-have-dress-shirts/)). That conflicts with the current header comment in `colors.ts` ("pastels push down"), so the owner should choose.
- **Temperature rule used (Product heuristic):** C < 0.02 → neutral. Otherwise hue 0–140° or above 330° → warm, and 140–330° → cool. Two colours sit on the border:
  - **Sage** (h 130): the current file says cool, so I kept that.
  - **Aubergine** (h 344, red-purple): purples are conventionally cool, but the hue says warm.

  Light grey, mid grey, charcoal, black, washed black and optic white are neutral.
- **Distinctness threshold:** I aimed for ΔEok ≥ 0.035 between swatches, but light grey and lavender sit at 0.031. Burgundy and oxblood sit at 0.035 and are kept apart only because oxblood is mainly a shoe colour (Q4). Anything below about 0.03 was merged: sand/beige 0.011, camel/Pantone camel 0.019, light blue/oxford blue 0.023, navy/ink, olive/loden 0.031, oatmeal/stone 0.025.
- **Chroma:** rust (C 0.131) is the most chromatic and is slightly above the "no v1 colour exceeds 0.13" note in R6(d), though below the 0.14 check itself. Coral (0.119) and mustard (0.118) come next. Nothing else exceeds 0.11, which fits RMRS's "keep the big pieces dark and muted" ([source](https://www.realmenrealstyle.com/color-wheel-menswear/)).
- **R1 risk:** pale pink, lavender and cornflower as `accent` mean a two-garment outfit (shirt + trousers, no layer) **fails R1** ("at least 2 neutrals"), even though "pale pink shirt + grey trousers" is a stock combination. See Q3.

### Gaps
- I didn't consult Alan Flusser's or Bernhard Roetzel's books, Put This On, Die Workwear or Articles of Style, so no claims are attributed to them.
- Pantone TCX hex values are approximations of physical swatches published for screens. I couldn't verify the community dataset against Pantone's own site, and the dataset has no date.
- No retailer publishes hex values. Shirt "light blue" across Suitsupply, COS and Charles Tyrwhitt clearly varies in photos, and I made no measurements.
- I found no source for pale yellow, mint or royal-blue solids being common enough to include. Gentleman's Gazette mentions royal blue as "bolder". These are candidates for later.
- Spier & Mackay, J.Crew and Uniqlo colour lists weren't retrieved. The only Spier & Mackay result was a 2018 Drop listing that says "six colors" without naming them.

---

## Q2. Which leather and suede colours do shoes come in, and which are distinct enough to keep separate?

### Takeaway
Keep eight smooth-leather colours: black, espresso, chocolate (dark brown), tobacco (mid brown/walnut), cognac, tan, oxblood, and optionally burgundy via its alias. Treat suede as a *material*, not a colour. Suede colours map onto existing swatches: snuff, sand, stone, taupe, chocolate, navy, mid grey and tobacco. Only **snuff** needs its own new swatch. White and ecru need the leather role for sneakers.

### Cited Findings
- **Crockett & Jones:**
  - Dark brown is a core colour: Dark Brown Pebble Grain, Dark Brown Suede, and "the already successful Dark Brown and Snuff Suede versions". — [Crockett & Jones, AW18 collection](https://www.crockettandjones.com/the-article/new-season-collection-aw18)
  - Chestnut calf and dark brown calf have their own "full works" articles; tan and beechnut also appear as antique-calf names. — [C&J chestnut calf](https://crockettandjones.com/blogs/the-article/full-works-chestnut-calf); [C&J dark brown calf](https://eu.crockettandjones.com/blogs/the-article/the-full-works-dark-brown-calf); [C&J material guide](https://www.crockettandjones.com/pages/material-guide)
- **Allen Edmonds:**
  - Its catalogues list colours side by side, for example "5735 Walnut, 2175 Coffee, 5705 Black, 5737 Dark Chili, 5710 Black Dainite, 5738 Oxblood". Oxblood is a separate catalogue colour from cordovan burgundy. — [Allen Edmonds 2018 Fall Black Book (issuu)](https://issuu.com/allenedmonds/docs/ae_2018_fall_black_book)
  - Allen Edmonds says Cordovan's colour depth is "most commonly a deep burgundy or black". — [Allen Edmonds cordovan collection](https://www.allenedmonds.com/browse/collection/cordovan)
  - Reviewer: Coffee "while not light like walnut … was still too light", so Walnut is lighter than Coffee. — [Dappered, AE Mahogany review](https://dappered.com/2021/03/in-review-what-is-the-new-allen-edmonds-mahogany-color/)
  - A StyleForum commenter: Chili "has some red tones in it". — [StyleForum AE thread](https://www.styleforum.net/threads/allen-edmonds-appreciation-thread-2019-news-pictures-clothing-accessories-etc.641227/page-1631)
  - Polish matching (approximate): Walnut → light brown, cognac or medium brown polish; Dark Chili and Coffee → tobacco or medium brown polish. — [Kirby Allison, AE polish recommendations](https://help.kirbyallison.com/en-US/allen-edmonds-polish-recommendations-256177)
- **Snuff vs tobacco suede (C.F. Stead, the tannery):** snuff is "a warm, mid-brown shade that is more muted and lighter than tobacco suede", while "maintaining rich color saturation". — [Patina Project, C.F. Stead Snuff Bison](https://www.patinaproject.com/cf-stead/janus-calf-suede/snuff-bison); tobacco listing: [C.F. Stead Tobacco](https://www.patinaproject.com/cf-stead/janus-calf-suede/tobacco)
- Retailers use "tobacco" loosely. One reviewer called a Todd Snyder boot colour tobacco "snuff" brown, so retail naming is inconsistent. — [Dappered, Todd Snyder Nomad review](https://dappered.com/2022/07/in-review-todd-snyder-nomad-chukka-boots-in-suede/amp/)
- Charles Tyrwhitt sells "Suede Trainers – Tobacco Brown" (retailer evidence that tobacco is a suede colour name). — [Charles Tyrwhitt](https://www.charlestyrwhitt.com/uk/suede-trainers---tobacco-brown/SHW0246TBR.html)
- I found **no source describing "sand" suede** beyond product names such as "Desert Sand Suede Boots" (from the same search).
- The project already holds the shoe formality order from wdrobe (black > dark brown > burgundy > mid brown > tan > suede > white trainers), and Ape to Gentleman's "chocolate or mahogany with navy … tan or caramel with beige and khaki". — `docs/styling-rules.md` R7, R8 ([wdrobe](https://wdrobe.app/blog/mens-outfit-color-combinations); [Ape to Gentleman](https://www.apetogentleman.com/trousers-shoes-matching/))

### Inferences
- **Smooth-leather ladder (light to dark):** tan #a47149 (L 0.59) → cognac #97572b (0.52, the most orange) → tobacco/mid brown #755139 (0.47) → chocolate #5c3e35 (0.40) → espresso #40312f (0.33) → black. Oxblood #70393f sits beside chocolate in lightness, with a red hue. Each step is at least ΔEok 0.04, so they read as separate swatches.
- **Merge walnut, chili and chestnut into tobacco as aliases.** A Walnut test value (#8b593e) was only ΔEok 0.028 from cognac, and a reddish mid-brown (#855141) was only 0.033 from tobacco. That is too close for a swatch picker. Keep the names as search aliases.
- **Burgundy vs oxblood:** smooth-leather "burgundy" (cordovan) and "oxblood" are only ΔEok 0.035 apart at fabric values. For footwear, one swatch (oxblood) is enough. Burgundy stays as a fabric accent without the leather role, or gets it as an alias of oxblood.
- **Suede maps to existing swatches:**

  | Suede | Swatch |
  |---|---|
  | snuff | snuff (new) |
  | sand | sand |
  | stone | stone |
  | taupe | taupe |
  | dark brown | chocolate |
  | tobacco | tobacco |
  | navy | navy |
  | grey | mid-grey |

  This needs the `leather` role on sand, stone, taupe, navy and mid-grey (marked `leather*` above). If suede formality matters to R7 (wdrobe puts suede below smooth tan), model it as a *material* on the shoe, not as separate colour ids. Adding "navy suede" as its own colour would duplicate navy.
- **Sneakers:** R8 already exempts "white or ecru sneakers", but neither optic-white nor ecru has the `leather` role today. Add it, or the exemption can never fire.

### Gaps
- No manufacturer publishes reference hex or Lab values for shoe colours. Every leather hex here is an ESTIMATE mapped to the nearest plausible Pantone TCX value.
- Many listings and blog posts are several seasons old (2018–2022). I didn't confirm which of these colours C&J or AE sell in 2026.

---

## Q3. Which colours are "menswear neutrals", which are accents, and how are pastels (especially light blue) treated?

### Takeaway
Sources agree on the neutrals: black, white and grey, plus navy, brown, khaki and olive, with denim treated as a neutral (R5). Light blue *behaves* as a neutral in menswear writing (it goes with "almost every suit color"), but no source I found uses the word "neutral" for it. Pale pink and lavender are described as alternatives to white and blue, which is a gap for the engine.

### Cited Findings
- "Black, white, and gray are true neutrals — they have no hue at all … in menswear we treat a few more colors as neutrals too: navy, brown, khaki, and olive." The same source says to "keep the big pieces dark and muted, and save the saturated color for the small pieces", gives roughly 60/30/10, and advises "Start with burgundy and olive, then work your way up". — [Real Men Real Style](https://www.realmenrealstyle.com/color-wheel-menswear/)
- MR PORTER describes neutrals as "low-contrast, malleable colours that will work with anything (as well as each other)" and includes navy and beige ("not so dark that it's almost brown"). It also says neutrals can serve as the lead colour or as an accent. — [MR PORTER](https://www.mrporter.com/en-kw/journal/fashion/how-to-wear-bold-colour-770058) (search summary)
- Gentleman's Gazette calls **light grey** "a versatile neutral option". It says **light blue** "complements almost every suit color" and that a pastel light blue "offers maximum versatility". It calls **pink** "a refreshing alternative to traditional white or blue shirts". — [Gentleman's Gazette](https://www.gentlemansgazette.com/must-have-dress-shirts/)
- Gentleman's Gazette advises sticking to very pale solid pinks over bold pink. — [Gentleman's Gazette, over- and underrated dress shirts](https://www.gentlemansgazette.com/overrated-underrated-dress-shirt-details/) (search summary, not fetched)
- Other menswear sites (search summary only, not verified by fetch) describe light blue as pairing with navy, black, brown, grey, tan and olive suits, and as close to white in versatility. They describe lavender as resembling light blue from a distance but as a bolder choice. — [The Modest Man, dress shirt colors](https://www.themodestman.com/dress-shirt-colors/); [Irreverent Gent](https://www.irreverentgent.com/mens-dress-shirts-colors/)
- My search for a Permanent Style statement that light blue is "a neutral" found none.

### Inferences
- **Role assignments:** `neutral` for white, cream, ecru, the greys, navy, black, light blue, sky blue, chambray, slate, all denim washes, stone, sand, khaki, camel, taupe, tobacco, chocolate, espresso, olive and moss. Moss is inferred as a lighter olive. Tan, snuff and cognac are browns but behave as shoe or suede colours, so I kept them `earth` + `leather` only, as the current cognac is. The owner could add `neutral`, given RMRS counts "brown" as neutral.
- **Light blue as neutral** is well supported in substance but is an inference in wording. Label it "Consensus (behaviour), inferred (term)" if it enters `styling-rules.md`.
- **Pastels:** to make "pale pink shirt + grey trousers" pass R1 without inventing a rule, the cleanest option is a third role such as `soft-accent`. It would not count as the outfit's one accent but also would not count toward the two neutrals. That would be a Product heuristic and needs a golden test. The alternative is to accept that such outfits need a neutral layer. Owner decision.
- **Cornflower/French blue:** I marked it accent because its chroma (0.089) is well above the other blues. Business-shirt writing treats French blue as standard office wear, so a "one school" note fits.
- **Dark accents** for `DARK_ACCENTS` (R1 exception): burgundy, oxblood, forest, petrol, plus **aubergine** (new). Brick and rust are too light (L 0.52–0.57) to qualify on the same logic.

### Gaps
- I found no authoritative source that classifies sage, moss, teal or slate as neutral or accent. My assignments are inferences from chroma and how the garments are used.
- I couldn't fetch the full text of a source that explicitly treats pastel shirts (pink, lavender) as neutrals.

---

## Q4. Which naming ambiguities need resolving?

### Takeaway
Pantone's names often disagree with menswear usage (Pantone "Khaki", "Cognac", "Sand", "Ecru", "French Blue", "Bottle Green", "Maroon", "Charcoal Gray"). Garment names are loose across retailers too. Choose ids by *appearance in menswear*, keep the other names as aliases, and never assume a retailer name equals a Pantone name.

### Cited Findings
- **Khaki vs stone vs beige vs sand:** sources agree that stone is the palest, "closer to putty". One forum thread notes that some retailers' stone and beige chinos look almost identical while others differ markedly. Another source says khaki is both a light tan colour and a cotton-twill fabric, and sources conflict on whether khaki is one colour or a family of shades. — [Ask Andy forum, stone or beige chinos](https://www.askandyaboutclothes.com/threads/stone-or-beige-color-chinos-trad-wear.248277/); [Real Men Real Style, khakis vs chinos](https://www.realmenrealstyle.com/khakis-versus-chinos/); [eBay community thread](https://community.ebay.com/t5/Selling/Difference-between-Beige-jeans-khakis-and-chino/m-p/34137152) (all via search summary)
- A forum member suggests that stone chinos give too little contrast with a white shirt, so beige works better. — [Ask Andy](https://www.askandyaboutclothes.com/threads/stone-or-beige-color-chinos-trad-wear.248277/) (search summary)
- Pantone uses menswear names for colours that don't match the garment ([dataset](https://github.com/Margaret2/pantone-colors)):

  | Pantone name and code | Hex | OKLCH | How it differs from the garment colour |
  |---|---|---|---|
  | Khaki 16-0726 | #a39264 | [0.664, 0.066, 90] | olive-leaning military khaki, not chino khaki (Safari 15-1116 is closer) |
  | Sand 15-1225 | #cca67f | | orange-leaning |
  | Ecru 11-0809 | #f3dfca | [0.914, 0.036, 69] | peach-leaning; menswear ecru (undyed cotton, ecru denim) is greyer and yellower |
  | Cognac 18-1421 | #8b645a | [0.541, 0.053, 35] | muted mauve-brown, not the orange-brown of cognac shoes |
  | French Blue 18-4140 | #0072b5 | [0.534, 0.135, 245] | saturated mid-blue, not French-blue shirting |
  | Bottle Green 17-5722 | #427d6d | [0.545, 0.067, 174] | light blue-green |
  | Maroon 18-1619 | #834655 | | mauve |
  | Charcoal Gray 18-0601 | #6c6868 | [0.521, 0.005, 17] | far lighter than charcoal suiting |
  | Navy Blazer 19-3923 and Dress Blues 19-4024 | #282d3c and #2a3244 | | both greyer than the navy in the current file |
- Allen Edmonds shoe-colour names (Walnut, Coffee, Chili, Dark Chili, Oxblood, Burgundy cordovan) differ from C&J's (Dark Brown, Tan, Chestnut, Beechnut, Snuff). — [AE catalogue](https://issuu.com/allenedmonds/docs/ae_2018_fall_black_book); [C&J AW18](https://www.crockettandjones.com/the-article/new-season-collection-aw18)

### Inferences
- **Khaki / stone / beige / sand:** keep **stone** (palest, greyest, "putty"), **sand** (warmer, with beige as an alias) and **khaki** (mid, the classic chino). Beige and sand are ΔEok 0.011 apart at Pantone values, so one swatch is enough. Oatmeal is a knit term for a heathered stone, so make it an alias of stone.
- **Tan / cognac / camel / caramel:**
  - **Camel**: a fabric colour (coats, knitwear).
  - **Tan**: the lightest smooth-leather brown and a suede colour. Caramel is an alias, matching Ape to Gentleman's "tan or caramel".
  - **Cognac**: an orange-red leather brown, darker than tan.
  - Fabric "tan chinos" should map to khaki or camel. A separate fabric tan (TCX 16-1334 #b69574) was within ΔEok 0.048 of camel and 0.043 of mustard, so it crowded both.
- **Burgundy / oxblood / maroon:** burgundy is the purple-red fabric accent (h 5). Oxblood is browner-red (h 14) and mainly a shoe colour. Drop "maroon" as a name, because Pantone's maroon is mauve and the word adds nothing.
- **Navy / midnight / ink:** one swatch, navy, with midnight and ink as aliases. Navy and indigo rinse stay separate because they have different roles (denim) and different garments.
- **Light blue / oxford blue / sky:** "oxford blue" is the same colour as light blue (ΔEok 0.023 to a pale-blue alternative). Oxford cloth reads paler because of the white weft, which is texture, not colour. Keep **light blue** (aliases: pale blue, oxford blue) and **sky blue** as a distinctly deeper shade (ΔEok 0.086 from light blue). Gentleman's Gazette's advice to own a second, lighter or darker blue supports this.
- **French blue vs cornflower:** in shirting they overlap. Use one swatch, cornflower, with French blue as an alias.
- **Ochre vs mustard:** kept as two (ΔEok 0.071). Ochre is lighter and yellower, mustard deeper. If the picker feels crowded, merge them into mustard.
- **Rust / brick / terracotta:** all ≥ 0.055 apart, but three red-oranges is generous. Terracotta is the easiest to drop if the library needs trimming (it would become an alias of brick).
- Add an `aliases: string[]` field to `FabricColor` so that search, the URL decoder and explanations can accept retailer names without adding swatches. This is a data-model suggestion, not sourced.

### Gaps
- I found no standards body or industry glossary that defines the boundaries between khaki, stone, beige and sand. Usage is brand-specific, so those boundaries here are my judgement, informed by the forum and blog sources above.
- I didn't check how the 2026 ranges of Uniqlo, J.Crew or Suitsupply name their colours. Their names could suggest more aliases.
