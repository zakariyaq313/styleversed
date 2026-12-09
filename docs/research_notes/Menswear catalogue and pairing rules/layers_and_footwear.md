# Layers and footwear for StyleVersed v1 (Western menswear, solid colours)

Research date: 2026-12-07. Scale: 1 Athleisure/lounge · 2 Casual · 3 Smart casual · 4 Business casual/tailored casual · 5 Business formal.
Colour ids refer to `src/data/colors.ts`. Labels: **[consensus]** means several independent sources agree. **[one school]** means a named source or camp holds it and others dispute it. **[inference]** is my own reasoning from the cited material, with no source stating it directly.

Source caveats:
- **Books not checked.** I did not consult the recommended books (Flusser, Roetzel, Boyer, Amies, Antongiavanni) directly. No claim below comes from them (see Gaps).
- **Permanent Style blocked fetches.** The site returned HTTP 403, so its views come only from search-result summaries and are marked that way.
- **Derek Guy not found.** No Die Workwear or Derek Guy pages came up in searches.

---

## Q1. Which LAYERS should a v1 cover?

### Takeaway
Seven layers cover the 1–5 range with no gaps: **suit**, **structured sport coat / blazer**, **unstructured blazer** (keep), **chore jacket** (keep), **denim trucker jacket**, **bomber** and **overcoat**. The suit should be modelled as one garment that fills both the Layer and Bottom slots, not as a jacket. Coats that go over a jacket (overcoat over a suit, trench over a suit) need a second "outer" slot, which v1 doesn't have. So in v1 the overcoat is modelled worn straight over a top, and its range stops at 4.

### Cited Findings
- **Suit jacket vs sport coat** [consensus]: "A suit jacket is more formal, and generally designed for business"; "odd jackets are more casual – they're often called sportcoats because they were originally worn for sport." Odd jackets take bolder colours, more texture and contrasting buttons. — [Put This On, Jesse Thorn, 2010](https://putthison.com/?p=23878)
- **Suit jacket as an odd jacket** [consensus, with exceptions]: Put This On says "if you want a general rule – just don't do it". Some country suits, or cotton and linen suits, are exceptions. — [Put This On](https://putthison.com/?p=23878). Gentleman's Gazette says formal structured jackets "don't usually look good with another color of pants", and "A formal, DB navy suit is best worn as a suit". — [Gentleman's Gazette, Spezzato, C. Lee, 2021](https://www.gentlemansgazette.com/spezzato-how-divide-suit/)
- **Splitting a suit** [one school, more relaxed]: GG treats wearing suit pieces separately ("spezzato") as a deliberate way to dress down. Jackets with patch pockets and unstructured shoulders split best. Chalk-stripe and pinstripe suits split badly. — [Gentleman's Gazette](https://www.gentlemansgazette.com/spezzato-how-divide-suit/)
- **Unstructured jackets** sit at the casual end of tailoring. GG allows dress sneakers only with "a combination outfit with a jacket and a different pair of trousers", and the jacket should be unstructured, in corduroy, cotton, linen or flannel. — [Gentleman's Gazette, Dress Sneakers, S. R. Schneider, 2022](https://www.gentlemansgazette.com/dress-sneakers-for-men/)
- **Overcoat** [consensus]: "When it is cold outside, the only acceptable outerwear with a suit is an overcoat." The Chesterfield is "a great business coat". A navy or charcoal Paletot "can be worn to the office, with a tuxedo, at funerals." — [Art of Manliness, Guide to Overcoats, updated Nov 2026](https://www.artofmanliness.com/style/clothing/mans-guide-overcoats/). Retailer Moss says its wool overcoats work "for both formal and casual outfits". — [Moss (retailer)](https://moss.co.uk/coats)
- **Trench coat**: a retailer guide suggests a double-breasted trench over a tailored suit for a "semi-sartorial" look. — [H&M style guide (retailer)](https://www2.hm.com/en_hk/life/culture/inside-h-m/mens-outerwear-style-guide.html). AoM calls the trench "a raincoat that is second to none" but says nothing about wearing it over a suit. — [Art of Manliness](https://www.artofmanliness.com/style/clothing/mans-guide-overcoats/)
- **Rough coat order** from search summaries of general guides: overcoat/topcoat, then trench and peacoat, then parka. For dress codes, one guide recommends a topcoat over a parka. — [Ties.com coat guide](https://www.ties.com/blog/mens-coat-guide); [Hockerty (retailer)](https://www.hockerty.com/en/blog/types-mens-coats). These are summaries of search results, not quotes from the pages.
- **Peacoat** sources describe it as laid-back over a T-shirt, while a longer cut "works as well over tailoring as it does casualwear". — [Mr Porter winter coat guide](https://www.mrporter.com/en-sa/journal/fashion/winter-coat-guide-25086386) (from a search summary)
- **Harrington**: "it will suit a tee and chinos down to the ground, but will also work nicely with a good shirt, tailored trousers and Derby shoes". Another guide says you can "replace your sports coat with it" in smart casual. — [FashionBeans Harrington guide](https://www.fashionbeans.com/2014/spring-summer-outerwear-harrington-jacket/); [The Modest Man](https://www.themodestman.com/what-is-a-harrington-jacket/) (from a search summary)
- **Bomber vs Harrington**: the bomber is "looser-fitting, often thicker, and has a ribbed collar", while the Harrington is "more clean-lined". — [Gear Patrol](https://www.gearpatrol.com/?p=5963) (from a search summary). A retailer calls the bomber a versatile everyday layer. — [H&M (retailer)](https://www2.hm.com/en_hk/life/culture/inside-h-m/mens-outerwear-style-guide.html)
- **Harrington with sneakers**: The Rake pairs a Harrington, and a "slightly crumpled linen-blend blazer", with sneakers as the casual end of tailoring. — [The Rake, How to Wear Sneakers with Tailoring, 2022](https://therake.com/stories/how-to-wear-sneakers-with-tailoring/therakemagazine)
- **Casual outerwear over a suit**: fleece coats "make you look like an amateur, especially if you wear a suit". — [Art of Manliness](https://www.artofmanliness.com/style/clothing/mans-guide-overcoats/)

### Proposed layer table (formality, colours)
The ranges are **[inference]** anchored on the findings above. The colour lists are **[inference]** about what is commonly sold; I gathered no retailer evidence for each garment (see Gaps).

| id | Garment | Formality | Realistic solid colours (library ids) | Tier | Why |
|---|---|---|---|---|---|
| `suit` | Suit (jacket + trousers, same cloth) | 4–5 | navy, ink, charcoal, mid-grey, heather-grey (light grey), black, taupe/stone (summer), espresso, olive | v1 | The business-formal anchor; nothing else reaches 5. Black suit: see Q4 (brown shoes clash). |
| `sport-coat` | Structured blazer / sport coat | 3–4 | navy, ink, charcoal, mid-grey, camel, tobacco, olive, stone, forest, burgundy | v1 | Business casual is built on it; "navy blazer + grey trousers" is canon (Q6). |
| `unstructured-blazer` | Unstructured blazer | 3–4 (keep) | keep current list | v1 | The only jacket GG allows with dress sneakers. |
| `chore-jacket` | Chore jacket | 2–3 (keep) | keep current list | v1 | Workwear casual. |
| `denim-jacket` | Denim (trucker) jacket | 2 | light-wash, mid-wash, indigo-rinse, washed-black, black, ecru | v1 [inference] | Very widely worn. Needs the denim rules (denim jacket over jeans means matching or deliberately contrasting washes; unresearched here). |
| `bomber` | Bomber (MA-1 style) | 1–2 | black, navy, olive, khaki/stone, charcoal, burgundy | v1 | The only layer that reaches level 1. Without it, athleisure outfits can only have "none". |
| `overcoat` | Overcoat (worn straight over a top in v1) | 3–4 in v1, 3–5 once an outer slot exists | camel, navy, charcoal, mid-grey, black, olive, espresso | v1 | The only acceptable coat over a suit (AoM), and also worn over knitwear. |
| `harrington` | Harrington | 2–3 | stone, khaki, navy, black, olive, burgundy | later | Overlaps bomber and chore in v1. The Q1 sources show it stands in for a sport coat. |
| `overshirt` | Overshirt / shacket | 2–3 | olive, navy, stone, khaki, charcoal, tobacco, rust, forest, ecru | later | Overlaps chore jacket in colour and formality. Also unclear whether it is a top or a layer. |
| `field-jacket` | Field jacket (M-65, waxed) | 2–3 | olive, khaki, navy, black, tobacco | later | Same formality band as chore. |
| `cardigan` | Cardigan | 2–4 | the KNIT list | later | Top-or-layer ambiguity; no source gathered. |
| `trench` | Trench / mac | 3–4 (5 over a suit) | stone, khaki, navy, black, olive | later | Needs the outer slot to show its formal use over a suit. |
| `peacoat` | Peacoat | 2–4 | navy, black, charcoal, camel | later | Mostly navy, so little colour variety. |
| `parka` | Parka | 1–3 | olive, navy, black, khaki, stone | later | Weather gear. A topcoat is recommended over it for dress codes. |
| `leather-jacket` | Leather jacket | 2–3 | black, espresso, tobacco, cognac | later | Would need the leather colour role on a layer; no source gathered. |
| `gilet` | Gilet / vest | 1–3 | navy, olive, black, stone | later | Niche; no source gathered. |

### Inferences
- **Formality coverage.** Lowest layer formality, highest layer formality: bomber 1–2, denim 2, chore 2–3, unstructured 3–4, sport coat 3–4, overcoat 3–4, suit 4–5. Every level from 1 to 5 has at least one layer, plus "none". Today level 1 has no layer and level 5 has none either.
- **One-slot limit.** v1 has one Layer slot, and an overcoat is normally the outermost of two layers (coat over jacket). Either keep overcoat/trench/peacoat/parka out of v1, or include the overcoat as a single layer over a top and cap it at 4. I recommend the second: an overcoat over a knit or OCBD with wool trousers is common and needs no new slot. Add an `outer` slot later.
- **Structured vs unstructured.** The sport coat and the unstructured blazer are the same garment class at the same formality. Keep both, because the sneaker conventions differ: only the unstructured one tolerates sneakers (GG). Use tags (`#structured` / `#unstructured`) so vetoes can target them.

### Gaps
- I gathered no retailer evidence of the colours each layer is sold in. The colour lists are inference and should be checked against two or three retailers (Uniqlo, J.Crew, Suitsupply) before shipping.
- I found no authoritative source on the formality of the denim jacket, bomber, leather jacket, cardigan or gilet. Their ranges are inference.
- The book sources (Flusser on the odd jacket and coats, Roetzel on outerwear) were not consulted.

---

## Q2. Which FOOTWEAR should a v1 cover?

### Takeaway
Eight shoes cover the range: **cap-toe Oxford**, **Derby** (keep), **penny loafer** (keep), **Chelsea boot**, **chukka / desert boot**, **minimal leather sneaker** (keep), **canvas sneaker** and **running / athletic sneaker**. Monk strap, tassel loafer, work boot, boat shoe and espadrille go in "later". The order Oxford > Derby > monk > loafer > casual is **[consensus]** across guides. Suede and sole weight each lower formality.

### Cited Findings
- **Bespoke Unit ranking** (10 = most formal): black calf Oxford 8; wholecut and Chelsea boot 7; monk strap 6; Derby, brogues and chukka 5; loafer 4; driving shoe and desert boot 3; boat shoe 2; sneaker and espadrille 1. — [Bespoke Unit, Shoe formality](https://bespokeunit.com/shoes/formality)
- **Bespoke Unit on monks and loafers**: monks are "More formal than a Derby but less formal than an Oxford". Loafers suit business casual or smart casual and are not required for any formal dress code. — [Bespoke Unit](https://bespokeunit.com/shoes/formality)
- **Chelsea and chukka**: "a slim black or dark brown Chelsea boot can be worn with a suit, especially in cold weather". A chukka in dark suede "is generally better suited for business casual attire". — [Bespoke Unit](https://bespokeunit.com/shoes/formality)
- **Minimal sneakers**: "Minimalist white leather versions can work for 'Smart Casual'." — [Bespoke Unit](https://bespokeunit.com/shoes/formality)
- **Art of Manliness hierarchy**: wholecut/cap-toe Oxford > semi-brogue Oxford > wingtip Oxford > plain/cap-toe Derby > single monk > double monk > semi-brogue Derby > longwing Derby > suede bucks. The cap-toe Oxford goes with suits and with "blazers or sport coats with wool trousers". The plain Derby works with "Suits (yes really)" and with jeans. — [Art of Manliness, Dress Shoe Hierarchy, J. Weber, 2016/2021](https://www.artofmanliness.com/style/shoes/the-mens-dress-shoe-hierarchy/)
- **Order holds across guides** [consensus]: Oxford > Derby > monk > loafer appears in several retailer and shoemaker guides, though details differ (one puts boots after loafers). — [John White Shoes](https://www.johnwhiteshoes.com/blogs/guides/the-formality-spectrum-a-definitive-ranking-of-mens-dress-shoes); [Mr Porter](https://www.mrporter.com/journal/fashion/everything-you-need-to-know-about-dress-shoes-747822); [Paul Smith](https://paulsmith.com/discover/comprehensive-guide-to-smart-formal-mens-shoes) (search summary)
- **Sneaker types**: a dress or minimal sneaker has a slim sole and is "finished all in one material". Running shoes have a "chunky or distracting" sole. Canvas high-tops are "more casual". — [Gentleman's Gazette, Dress Sneakers](https://www.gentlemansgazette.com/dress-sneakers-for-men/)
- **Converse** is "among the most casual" sneakers. — [The Rake](https://therake.com/stories/how-to-wear-sneakers-with-tailoring/therakemagazine)

### Proposed footwear table
The ranges are **[inference]** anchored on the Bespoke Unit and AoM rankings above.

| id | Shoe | Formality | Colours (library ids) | allowedRoles | Tier |
|---|---|---|---|---|---|
| `oxford` | Cap-toe Oxford (smooth calf) | 4–5 | black, espresso, oxblood, tobacco (cognac is rarer) | leather | v1 |
| `derby` | Plain / cap-toe Derby (smooth) | 3–5 (keep) | black, espresso, tobacco, cognac, oxblood | leather | v1 |
| `penny-loafer` | Penny loafer | 3–4 (keep). Suede variant: 2–4 | smooth: black, espresso, tobacco, cognac, oxblood; suede: see Q3 | leather (suede variant: suede) | v1 |
| `chelsea-boot` | Chelsea boot | smooth 3–5 (black or dark brown only at 5); suede 2–4 | smooth: black, espresso, tobacco, cognac; suede: see Q3 | leather / suede | v1 |
| `chukka` | Chukka / desert boot (suede by default) | 2–4 | suede: snuff, sand, taupe, espresso, navy, grey; smooth: espresso, tobacco, black | suede (and leather) | v1 |
| `leather-sneaker` | Minimal leather sneaker | 1–3 (keep) | optic-white, ecru, black, navy, heather-grey, tobacco (keep) | sneaker neutrals | v1 |
| `canvas-sneaker` | Canvas sneaker (low or high) | 1–2 | optic-white, ecru, black, navy, mid-grey, olive, burgundy, forest | neutrals plus a few accents | v1 |
| `running-sneaker` | Running / athletic sneaker | 1 (2 at most) | optic-white, black, heather-grey, mid-grey, navy, plus accents | any | v1 |
| `monk-strap` | Single or double monk | 3–5 | black, espresso, tobacco, oxblood; suede: espresso, snuff | leather | later |
| `tassel-loafer` | Tassel loafer | 3–4 | espresso, oxblood, tobacco, black; suede variants | leather | later |
| `work-boot` | Work / service boot | 2–3 | espresso, tobacco, cognac, black, oxblood | leather | later (first in line) |
| `boat-shoe` | Boat shoe | 2 | tobacco, cognac, espresso, navy | leather | later |
| `espadrille` | Espadrille | 1–2 | ecru, navy, black, stone, olive | canvas | later |

### Inferences
- **Why monk strap waits.** Monk strap and tassel loafer are niche for "a typical man". The Oxford, Derby and penny loafer already cover their formality band (3–5).
- **Running sneaker in v1.** It is what most men wear with athleisure, and it gives the level-1 vetoes something to act on (Q5).
- **Work boot first in "later".** It is the most commonly worn of the deferred shoes, but its band (2–3) is already covered by the chukka and the leather sneaker.

### Gaps
- I found no shoemaker guide that gives a formality score for the running sneaker or canvas sneaker beyond "sneaker = lowest" (Bespoke Unit) and GG's types. Separating level 1 from level 2 is inference.
- I found no retailer evidence for the colour lists of the canvas and running sneakers.

---

## Q3. Footwear colours, and whether suede should be its own material / colour role

### Takeaway
Smooth leather comes in black, dark brown (`espresso`), mid brown (`tobacco`), tan/cognac (`cognac`) and burgundy/oxblood (`oxblood`). All five are already in the library with the `leather` role. Suede comes in a different set: snuff, sand, taupe, navy, dark brown and grey. It is inherently a step more casual, so it should be modelled as a distinct material: either a `suede` colour role, or separate suede garment ids. Bolting it onto the leather colours won't work. Most of the suede colours map onto existing library colours. Two may be worth adding (snuff, and maybe sand).

### Cited Findings
- **Material order**, most formal first: patent leather > smooth calf > suede/nubuck > canvas and textiles. Suede is "A napped, textured finish that is inherently more casual." — [Bespoke Unit](https://bespokeunit.com/shoes/formality)
- **Texture lowers formality** [consensus]: "shoes with more texture are less formal". GG groups brown suede shoes with brogues and loafers as casual. — [Gentleman's Gazette, How to Wear Brown Shoes, S. R. Schneider, 2023](https://www.gentlemansgazette.com/how-to-wear-brown-shoes-boots-men/)
- **Suede across shoe types**: suede bucks rank last in the AoM hierarchy. Darker suede goes with "cords, chinos, and jeans". "grey suede, believe it or not, is hugely versatile". Suede makes single monks suit chinos. — [Art of Manliness](https://www.artofmanliness.com/style/shoes/the-mens-dress-shoe-hierarchy/)
- **Shoemaker evidence on suede colours**: Crockett & Jones' "main repello suede colours (dark brown, snuff, black, navy and earth-green)". — [Crockett & Jones, The Article](https://eu.crockettandjones.com/blogs/the-article/summer-colour-dark-brown-suede)
- **Snuff** is "a warm, mid-brown" calf suede, here from the tannery C.F. Stead. — [Patina Project (retailer)](https://www.patinaproject.com/cf-stead/janus-calf-suede/snuff)
- **Leather finishes** (Crockett & Jones material guide): "Patent is only used for dress shoes". Wax calf "lends itself to smart casual shoes and boots". The guide doesn't list colours by leather. — [Crockett & Jones material guide](https://www.crockettandjones.com/pages/material-guide)
- **Smooth-leather colour order**: black, dark brown, cordovan, navy, charcoal, medium brown, tan, white, then non-standard colours. Black is "the most formal color". Dark brown is "Arguably just as dressy as black" but one step below it. Tan belongs to spring and summer. — [Bespoke Unit](https://bespokeunit.com/shoes/formality)
- **Pale suede** [one school]: GG prefers a white buck over a white sneaker when you want bright contrast with a suit. — [Gentleman's Gazette, Dress Sneakers](https://www.gentlemansgazette.com/dress-sneakers-for-men/)

### Mapping to the library
**[inference]**: closeness judged by eye against the hex values in `colors.ts`.

| Shoe colour | Library id | Notes |
|---|---|---|
| Black calf | `black` | already `leather` |
| Dark brown | `espresso` | already `leather` |
| Mid brown | `tobacco` | already `leather` |
| Tan / cognac | `cognac` | already `leather`. "Tan" is lighter than `cognac` (#9e6033); `camel` (#b68852) is closer, so `camel` could take the `leather` role as "tan". |
| Burgundy / oxblood / cordovan | `oxblood` | already `leather` |
| Snuff suede | no exact match | Sits between `cognac` and `tobacco`. Consider adding a `snuff` colour, or reuse `tobacco`. |
| Sand suede | `stone` / `khaki` | Add the `suede` role to `stone`. |
| Taupe suede | `taupe` | Add the `suede` role. |
| Navy suede | `navy` | Add the `suede` role (shoemaker evidence: C&J). |
| Dark brown suede | `espresso` | Add the `suede` role (C&J). |
| Grey suede | `mid-grey` (or `charcoal`) | Add the `suede` role (AoM: versatile). |
| Black suede | `black` | Exists (C&J), but rare. Optional. |

### Inferences
- **Recommended model.** Add `'suede'` to `ColorRole`. Then either:
  - **(a)** give each suede-capable shoe a separate garment id (`chukka` with `allowedRoles: ['suede']`, plus `suede-loafer` and `suede-chelsea`), or
  - **(b)** add a `material` field to the selection.

  Option (a) needs no domain-model change, because each garment already has a formality range and `allowedRoles`. Option (b) is cleaner long-term but touches the URL schema. **For v1, choose (a).**
- **Formality offset.** Suede lowers the top of a style's range by one (smooth Chelsea 3–5, suede Chelsea 2–4; smooth loafer 3–4, suede loafer 2–4). This follows from Bespoke Unit's material order. The size of the drop (exactly −1) is a product heuristic.
- **Leather colour formality.** Add a footwear-specific formality cap, or reuse the existing `formalityBias`: black +1; espresso and oxblood 0; tobacco and cognac (tan) −1 for footwear at level 5. The bias is about the shoe colour; tan can still work in an outfit at level 4.

### Gaps
- I found no Carmina, Meermin or Allen Edmonds colour charts. The Crockett & Jones material guide names no calf colours. So the existence of smooth colours (black, dark brown, mid brown, tan, burgundy) rests on Bespoke Unit and GG, not on shoemaker catalogues.
- I couldn't fetch Permanent Style's suede pieces ("suede shoes at the weekend", 2012) (403). Only a fragment surfaced: don't wear suede gomminos "out around town". — [Permanent Style](https://www.permanentstyle.com/2012/04/suede-shoes-at-the-weekend.html)

---

## Q4. Shoe colour vs formality, and shoe colour vs trouser colour

### Takeaway
**[Consensus]**: black smooth Oxford is the most formal shoe. Formality drops as the shoe gets lighter (black > dark brown ≈ burgundy > mid brown > tan) and as texture appears (suede, grain, brogueing). The "no brown in town" rule is widely considered **dated**. It survives only in parts of London finance and with black or charcoal clothes. The rules safe to encode are:
- no brown shoes with black suits or trousers
- dark brown, not tan, with charcoal
- navy is the classic home for brown
- shoes darker than the suit

### Cited Findings
- **Black is the formal default** [consensus]: "Black is the most formal color for shoes". Dark brown is fine for most dress codes but shouldn't be worn with a tuxedo. — [Bespoke Unit](https://bespokeunit.com/shoes/formality)
- **No brown with black**: "don't wear a black suit with brown shoes". Brown shoes with black trousers "should typically be avoided" (corduroy excepted). — [Gentleman's Gazette, Brown Shoes](https://www.gentlemansgazette.com/how-to-wear-brown-shoes-boots-men/)
- **Charcoal**: dark brown can replace black, but avoid tan. Choose "browns with reddish or burgundy undertones". With charcoal separates GG suggests "black over any form of brown". — [Gentleman's Gazette](https://www.gentlemansgazette.com/how-to-wear-brown-shoes-boots-men/)
- **Navy**: black works, and "cordovan, tan, and dark brown shoes and boots also look magnificent". Light tan with navy makes you "stand out visually". — [Gentleman's Gazette](https://www.gentlemansgazette.com/how-to-wear-brown-shoes-boots-men/)
- **Mid and light grey**: "Dark to mid-brown shoes including brighter cherry tones are excellent". Tan only with lighter greys. — [Gentleman's Gazette](https://www.gentlemansgazette.com/how-to-wear-brown-shoes-boots-men/)
- **Dark brown suits**: wear brown shoes and "skip black altogether". With khaki, dark brown or tan. — [Gentleman's Gazette](https://www.gentlemansgazette.com/how-to-wear-brown-shoes-boots-men/)
- **Darker shoe than suit**: "always choose a shade of brown dress shoes darker than your suit color". Lighter brown with a darker suit gathers "more attention". This matches the existing R8. — [Gentleman's Gazette](https://www.gentlemansgazette.com/how-to-wear-brown-shoes-boots-men/)
- **Brown in town is dated** [consensus that it is dated, contested in places]: the rule was "very much respected" in the 1800s, but by the 1950s it "was no longer valid". Brown is now "generally accepted both in town and during the evening". — [Gentleman's Gazette](https://www.gentlemansgazette.com/how-to-wear-brown-shoes-boots-men/)
- **Still enforced in parts of the City**: a 2019 Telegraph report says that in the City of London the rule retains enough force to "weed out prospective employees". — [The Daily Telegraph via PressReader, 2019](https://pressreader.com/uk/the-daily-telegraph/20190410/282260961841624) (from a search summary). Permanent Style discusses the rule in its "rules and how to break them" series. — [Permanent Style](https://www.permanentstyle.com/2008/09/the-rules-and-how-to-break-them-no2.html) (not fetched; 403)
- **Brogueing**: "the more brogueing, the more casual the shoe". Slim leather soles are more formal than double, crepe or athletic soles. — [Bespoke Unit](https://bespokeunit.com/shoes/formality)
- **Bright shoes**: tan "may not be the best option for the evening". — [Gentleman's Gazette](https://www.gentlemansgazette.com/how-to-wear-brown-shoes-boots-men/)

### Inferences
Candidate rules, using the library ids:
- **Veto [consensus]**: a black `suit` or black `wool-trousers` with `cognac`, `tobacco` or `espresso` smooth leather.
- **Score penalty [one school, GG]**: charcoal suit or trousers with `cognac` or `tobacco`.
- **Score bonus**: navy with `espresso`, `oxblood` or black.
- **Formality-5 cap**: at level 5 (suit), prefer black, `espresso` or `oxblood` smooth Oxford, Derby or Chelsea. `cognac` (tan) at level 5 gets a penalty, not a veto, because GG accepts tan with navy at the cost of attention.

### Gaps
- I couldn't get first-hand Permanent Style or Derek Guy text on brown shoes. The UK-vs-US difference (US convention is looser) is plausible but I found no source for it.

---

## Q5. Formality clashes (vetoes) and accepted "high-low" pairings

### Takeaway
Four clashes are strong enough for vetoes:
- **[consensus]** suit or structured sport coat with athletic sneakers or athletic/lounge bottoms
- **[consensus]** fleece or casual outerwear over a suit
- **[consensus]** brown shoes with a black suit
- **[inference]** an overcoat over a full athleisure outfit

Suit with minimal white sneakers is **contested**. GG rejects it, while The Rake and fashion media accept it with low-profile sneakers. Model it as "allowed in Custom, not proposed in Guided". The safest high-low is an unstructured jacket with jeans or chinos and minimal sneakers. Suit with loafers is widely practised, but I found no source that names it directly.

### Cited Findings
- **Sneakers with suits (GG)**: "sneakers really don't look good with a suit". "Dress sneakers are more of a casual shoe and are not appropriate for tailored clothes meant for more formal wear". White sneakers "really shouldn't be combined with a full suit". "we don't recommend dress sneakers for the business casual dress code". "T-shirt, suit, and sneakers just isn't a look for us." — [Gentleman's Gazette, Dress Sneakers, 2022](https://www.gentlemansgazette.com/dress-sneakers-for-men/)
- **Sneakers with suits (The Rake, the opposing school)**: The Rake styles sneakers with suits, including a navy pinstripe. For "a proper two-piece suit, one might be more inclined to opt for a less athletic type of sneaker". "If there is a rule of thumb governing sneakers and suits, it is to coordinate the colours throughout your outfit." — [The Rake, 2022](https://therake.com/stories/how-to-wear-sneakers-with-tailoring/therakemagazine)
- **Fashion-media guides** on suits with sneakers agree: keep it simple, choose "low-profile, minimalist styles", and avoid bulky athletic shoes. For formal dress codes, wear traditional dress shoes. — [Mr Porter](https://www.mrporter.com/en-bh/journal/fashion/you-asked-can-i-wear-sneakers-with-a-suit-and-how-902286); [Highsnobiety](https://www.highsnobiety.com/p/sneakers-with-suit-guide) (from a search summary)
- **Too-smart shoes can clash too**: The Rake suggests a smarter shoe such as a double monk would clash with a flamboyant pastel suit. — [The Rake](https://therake.com/stories/how-to-wear-sneakers-with-tailoring/therakemagazine)
- **Athletic and lounge bottoms with a suit jacket**: "sweatpants and shorts with suit jackets are fashion, not traditional menswear". Casual bottoms with a suit jacket are "not recommended". — [Gentleman's Gazette, Spezzato](https://www.gentlemansgazette.com/spezzato-how-divide-suit/)
- **Casual outerwear over a suit**: "the only acceptable outerwear with a suit is an overcoat". Fleece over a suit looks amateur. — [Art of Manliness](https://www.artofmanliness.com/style/clothing/mans-guide-overcoats/)
- **Dress shoes with jeans**: AoM lists the plain Derby, semi-brogue Oxford, wingtip and monks with dark jeans. It does not list the plain cap-toe Oxford with jeans (only with suits, tailoring and pressed trousers). — [Art of Manliness](https://www.artofmanliness.com/style/shoes/the-mens-dress-shoe-hierarchy/)
- **Smart-casual high-low** [consensus in mainstream guides, rejected by GG for business casual]:
  - GG accepts dress sneakers up to "a combination outfit with a jacket and a different pair of trousers" with an unstructured jacket. — [Gentleman's Gazette](https://www.gentlemansgazette.com/dress-sneakers-for-men/)
  - Bespoke Unit accepts white leather minimal sneakers for smart casual. — [Bespoke Unit](https://bespokeunit.com/shoes/formality)
  - The Rake pairs a linen-blend blazer and a Harrington with sneakers. — [The Rake](https://therake.com/stories/how-to-wear-sneakers-with-tailoring/therakemagazine)
- **Harrington as a sport-coat substitute**: Harrington, chinos and Derby shoes. — [FashionBeans](https://www.fashionbeans.com/2014/spring-summer-outerwear-harrington-jacket/)
- **Loafers in smart and relaxed business settings**: guides place loafers in "smart-casual and relaxed business contexts, not at formal occasions". — [John White Shoes](https://www.johnwhiteshoes.com/blogs/guides/the-formality-spectrum-a-definitive-ranking-of-mens-dress-shoes) (from a search summary); [Bespoke Unit](https://bespokeunit.com/shoes/formality)

### Proposed vetoes (extending `VETOES`)
| id | Fires on | Label | Basis |
|---|---|---|---|
| `tailoring-with-athletic-shoe` | (`suit` or `sport-coat`) + `running-sneaker` | consensus | GG; fashion guides on bulky athletic soles |
| `tailoring-with-lounge-bottoms` | (`suit`, `sport-coat` or `unstructured-blazer`) + `#athletic` bottom | consensus | GG Spezzato. Extends the existing `blazer-with-lounge` veto. |
| `overcoat-over-athleisure` | `overcoat` + `running-sneaker` + `#athletic` bottom | inference | Follows from AoM's casual-over-suit rule in the opposite direction. No source states it. |
| `brown-with-black-suit` | black `suit` (or black wool trousers) + brown smooth leather | consensus | GG Brown Shoes |
| `formal-oxford-with-casual` | `oxford` + (`jeans` or any formality-1/2 bottom) | one school / inference | AoM leaves cap-toe Oxford with jeans off its list. Some fashion stylists do it; I didn't research this. |
| `suit-with-canvas-or-running` | `suit` + (`canvas-sneaker` or `running-sneaker`) | consensus that it's a veto in Guided Mode | GG; The Rake prefers "less athletic" sneakers with a proper suit |

### Contested (allowed in Custom; Guided Mode decides by school)
- `suit` + `leather-sneaker`: one school (The Rake, Mr Porter) for; GG against. Recommend: Guided Mode doesn't propose it; Custom shows an informational note naming both views.
- `sport-coat` (structured) + `leather-sneaker`: GG accepts unstructured jackets only, so this is a score penalty, not a veto.

### Whitelist
Extending `WHITELIST`:
- **Keep** `unstructured-blazer` + `jeans` + `leather-sneaker`.
- **Add** `unstructured-blazer` + `chinos` + `leather-sneaker`.
- **Add** `harrington` + `chinos` + `derby`, if the Harrington ships later.
- **Add** `suit` + `penny-loafer` [one school / inference]. Loafers top out at 4 and the suit starts at 4, so the formality ranges overlap at 4 without a whitelist entry. Whitelist it only to prevent a too-strict "spread" penalty. No source fetched names "suit + loafers" directly; see Gaps.

### Gaps
- I couldn't fetch a source that explicitly endorses **suit + loafers** (Ivy Style and Permanent Style would be the likely sources; not fetched).
- I couldn't fetch Derek Guy's view on sneakers with tailoring; none came up in search.
- I found no source on bomber, denim jacket or parka over a sport coat or suit beyond the AoM rule. The stacking question is moot in v1 (one Layer slot).

---

## Q6. Matching suit vs odd jacket, and jacket/trouser contrast

### Takeaway
**[Consensus]**: a suit jacket belongs with its own trousers, so the suit should be one garment with one colour, filling both the Layer and Bottom slots. An odd jacket (sport coat or blazer) must **clearly contrast** with the trousers in colour, and ideally in texture. Navy jacket with grey trousers is the canonical pairing. Grey trousers and cream or stone trousers are the safe partners for dark jackets.

### Cited Findings
- **Don't orphan a suit jacket**: "if you want a general rule – just don't do it". Separated suit pieces also wear at different rates. — [Put This On](https://putthison.com/?p=23878)
- **Make the contrast obvious**: "you don't want to mix two hues that are too similar". "Make it obvious that top and bottom are separated." Coordinating colours (brown and blue) or tones within one family both work. — [Gentleman's Gazette, Spezzato](https://www.gentlemansgazette.com/spezzato-how-divide-suit/)
- **Match the cloth**: "worsted tends only to look good with worsted". Mismatched weights or seasons look wrong (a summer jacket with moleskin trousers). — [Gentleman's Gazette, Spezzato](https://www.gentlemansgazette.com/spezzato-how-divide-suit/)
- **Navy blazer with grey trousers** is the classic separates pairing. Grey flannels and cream trousers contrast well with dark jackets. Trousers too close in colour to the jacket are the thing to avoid. — [Permanent Style, How to wear separate jackets and trousers, 2013](https://www.permanentstyle.com/2013/10/how-to-wear-separate-jackets-and-trousers.html) (from a search summary only; the page returned 403, so I couldn't check the wording). GG also lists "navy with gray" among its navy/grey/brown combinations. — [Gentleman's Gazette, Spezzato](https://www.gentlemansgazette.com/spezzato-how-divide-suit/)
- **Jacket cloths** differ from suit cloths. Permanent Style has a guide on what makes a cloth suitable for a jacket but not for a suit. — [Permanent Style, Guide to jacketings](https://www.permanentstyle.com/2020/07/the-guide-to-jacketings) (title only; not fetched)

### Inferences
- **Modelling the suit.** Use one garment `suit` with a `covers: ['layer', 'bottom']` field on `GarmentDef` (the CLAUDE.md §6 extension point; today `covers` lives only on `SlotDef`, so it would move to or be mirrored on `GarmentDef`). One colour, one formality range (4–5). This makes a mismatched suit impossible by construction and avoids a cross-slot "must match" constraint.

  The alternative is a `suit-jacket` layer plus `suit-trousers` bottom with a linking constraint. It is more flexible but needs a new rule type, and it reopens the orphan problem. Not recommended for v1.

  If the user has a suit selected and then edits the Bottom slot, the UI must either release the suit or block the edit. That is a design question for the owner.
- **Odd jacket with odd trousers (`sport-coat` or `unstructured-blazer` + any bottom).** Add a rule: jacket and trouser colours must differ visibly. Suggested: ΔEok ≥ ~0.08, or an OKLCH lightness difference ≥ ~0.12. Both thresholds are my heuristic and should be tuned with golden tests.
  - Veto when the jacket and trousers are the same library colour and the jacket is tailored. This is the "looks like an orphaned suit" failure.
  - Score bonus for navy/ink jacket with `mid-grey`, `heather-grey`, `charcoal`, `stone` or `ecru` trousers (canon).
- **Texture.** Texture contrast can't be expressed with solid colours. Leave it out, and note it in the explanation copy ("in a different cloth").
- **Wool trousers vs suit.** `wool-trousers` (week3) as odd trousers stays a separate garment from the suit's trousers.

### Gaps
- I couldn't verify the Permanent Style wording on navy + grey and on contrast (403). Flusser's *Dressing the Man* covers jacket/trouser contrast at length, but I didn't consult it.
- I found no source for a numeric contrast threshold. Any ΔE or lightness value is a product heuristic for golden-test tuning.
- One search summary claimed that a grey sport coat is hard to contrast without a pattern, but I couldn't trace it to a specific page, so it is excluded from the findings.
