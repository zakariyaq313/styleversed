# Plain-language garment names and retailer colour vocabulary (UK, US, Europe-English, India), 2026

Researched 2026-12-09 for StyleVersed's 29 garments (`src/data/garments.ts`) and 48 colours (`src/data/colors.ts`).

**Method and its limits (read first).**
- **Fetched directly and readable:** J.Crew men's clothing navigation, Charles Tyrwhitt UK shirts navigation, Gap men's navigation.
- **Blocked or failed:** M&S `/l/men` (404), Next (403), H&M UK (403), AJIO category page (403), Myntra (timed out), Uniqlo UK (timed out).
- **Not attempted (out of tool budget):** Zara, Massimo Dutti, Brooks Brothers, Louis Philippe's own site, Van Heusen India, Allen Solly.
- **Search-only evidence:** everything below on M&S, Nykaa Fashion, AJIO, Meesho and Flipkart comes from search-result titles, URLs and snippets, not full page reads. The shopper guides are also cited from search summaries; none was read in full.
- **No autocomplete data:** search-engine autocomplete and "people also ask" panels were not accessible.
- **Europe (English) has no direct evidence.** No Zara, H&M or Massimo Dutti page was read, so any Europe column below is inference.

---

## 1. What mainstream retailers call each garment, by market (and where words differ)

### Takeaway
Retailers sort shirts, trousers and shoes by **occasion, not construction**. US sites say "dress shirts", "casual shirts", "dress shoes" and "pants"; UK sites say "formal shirts" or "smart shirts" and "smart trousers"; Indian marketplaces say "formal shirts", "formal shoes" and "formal trousers". Precise terms (Oxford, Derby, chukka, sport coat) show up in product titles, filters and fabric menus, not in the top-level navigation. Charles Tyrwhitt treats "Oxford" as a fabric and "button-down" as a collar, which is exactly the split that confuses shoppers.

### Cited Findings
**US**
- **J.Crew (fetched):** the men's navigation lists "sweaters", "casual shirts", "dress shirts", "t-shirts & polos", "pants & chinos", "Jeans", "suits & tuxedos", "blazers & sportcoats", "coats & jackets", "sweatshirts & sweatpants" and "shorts". The shoe navigation lists "Boat Shoes", "Loafers & Slip Ons", "Dress Shoes", "Sneakers" and "Boots". Blazers and sport coats share one category. — [J.Crew men's clothing](https://www.jcrew.com/plp/mens/categories/clothing)
- **Gap (fetched):** the men's clothing navigation lists "Jeans", "Pants", "Shorts", "Polos", "Shirts", "Sweatshirts & Sweatpants", "Sweaters" and "Coats & Jackets". Its Sweats sub-menu lists "Crewneck", "Quarter-Zips" and "Sweatpants". The colour filter values didn't load. — [Gap men](https://www.gap.com/browse/category.do?cid=5225)

**UK**
- **Charles Tyrwhitt (fetched):**
  - Shirt styles: "Smart Shirts", "Smart Casual Shirts", "Casual Shirts", "Non-Iron Shirts", "Evening Shirts", "Linen Shirts", "Polo Shirts", "Overshirts".
  - Fabrics: "Oxford Weave", "Poplin Weave", "Twill Weave", "Flannel", "Linen".
  - Collars: "Classic Collar", "Cutaway Collar", "Semi-Cutaway Collar", "Point Collar", "Button Down".
  - Colour filter: "White", "Blue", "Pink", plus "Check" and "Stripe" (patterns listed under Colour).
  - Tyrwhitt does not use the label "formal shirts" in this menu. — [Charles Tyrwhitt UK shirts](https://www.charlestyrwhitt.com/uk/mens-shirts/)
- **M&S (search snippets only; the page couldn't be fetched):**
  - The suits and occasionwear menu lists "Formal Shirts" beside blazers, "smart trousers" and ties.
  - Chinos have their own page, and the shoe menu has a "Trainers" subcategory.
  - Separate URLs exist for "waistcoats" and "suits".
  - Source: [M&S men (search result)](https://marksandspencer.com/c/men)

**India**
- **Nykaa Fashion:** category URLs are `/men/topwear/formal-shirts/` and `/men/footwear/formal-shoes/`. Its formal-shirt subcategories include "Stretch formal shirts", "Office shirts" and "Interview shirts". — [Nykaa formal shirts](https://www.nykaafashion.com/men/topwear/formal-shirts/c/6828?p=197); [Nykaa formal shoes](https://www.nykaafashion.com/men/footwear/formal-shoes/c/6859?p=21)
- **Louis Philippe on Nykaa:** sold under "Formal Shoes" with titles such as "Louis Philippe Men Brown Leather Lace-Up Derbies"; "Men Brown Leather Lace Up Oxfords" also appears. The precise term sits in the product title under a "formal shoes" umbrella. — [Nykaa Louis Philippe derbies](https://www.nykaafashion.com/louis-philippe-men-brown-leather-lace-up-derbies/p/21786115)
- **Indian product-title pattern:** "[Brand] Men [Colour] [Fit] [Pattern] [Collar] Formal/Casual Shirt".
  - "Men Slim Fit Solid Full Sleeves Cutaway Collar Formal Shirt - White" (Nykaa). — [Nykaa formal shirts p.124](https://www.nykaafashion.com/men/topwear/formal-shirts/c/6828?p=124)
  - "Mens Cotton Blend Solid Slim Fit Full Sleeves Formal Maroon Shirt" (Meesho). — [Meesho](https://www.meesho.com/mens-cotton-blend-solid-slim-fit-full-sleeves-formal-maroon-shirt-for-boys-and-men-pack-of-1/p/6wooxs)
  - "BLUE SQUAD Men Slim Fit Solid Spread Collar Casual Shirt" in maroon (Flipkart). — [Flipkart](https://www.flipkart.com/blue-squad-men-solid-casual-maroon-shirt/p/itme486d275a73d2)
- **Myntra (2023 report):** its top men's products are "T-shirts, Shirts, Jeans". Its URLs use slugs such as `/tshirts/` and `/lounge-tshirts/`. Myntra's live menu couldn't be read. — [Lokmat Times / IANS (2023)](https://www.lokmattimes.com/international/with-over-4-lakh-styles-menswear-category-on-myntra-woos-customers-during-eors-18/amp)

**Words that change meaning by market**
- **Pants:** in Britain "pants" means underwear; Americans use it for trousers. The British wear "trousers over their pants". — [Wikipedia: garments with different names in American and British English](https://en.wikipedia.org/wiki/List_of_garments_having_different_names_in_American_and_British_English); [Mental Floss](https://www.mentalfloss.com/language/words/words-different-meanings-american-and-british-english)
- **Jumper / sweater:** British English understands "sweater" in the American sense but more often says "jumper". In the US a "jumper" is a sleeveless dress (UK: pinafore). — [Wikipedia list](https://en.wikipedia.org/wiki/List_of_garments_having_different_names_in_American_and_British_English)
- **Sneakers / trainers:** US "sneakers" = UK "trainers"; in American English a "trainer" is a person. — [Spellzone: clothes edition](https://www.spellzone.com/blog/american_english_vs_british_english_the_clothes_edition.htm)
- **Sweatpants / joggers:** US "sweatpants" = UK "joggers". — [Spellzone](https://www.spellzone.com/blog/american_english_vs_british_english_the_clothes_edition.htm)
- **Suspenders / braces:** UK braces = US suspenders. — [Wikipedia list](https://en.wikipedia.org/wiki/List_of_garments_having_different_names_in_American_and_British_English)
- **Vest:** the US "vest" is the UK "waistcoat", while the UK "vest" is an undershirt. None of my search results stated this directly, so treat it as general knowledge (it's on the Wikipedia list page but I didn't read it in full). The app has no waistcoat, so this only matters for future catalogues.

### Inferences
**Per-garment name table.** Mark: **S** = the market term appears in a source above; **I** = my inference from general retail usage, not verified this session. Europe-English is all I unless noted.

| id | Current name | UK | US | Europe (EN) | India | Precise term |
|---|---|---|---|---|---|---|
| crew-tee | Crew-neck tee | T-shirt (I) | t-shirt (S J.Crew) | T-shirt (I) | T-shirt (S Myntra slug) | Crew-neck T-shirt |
| sweatshirt | Sweatshirt | Sweatshirt (I) | Sweatshirt / "Crewneck" (S Gap) | Sweatshirt (I) | Sweatshirt (I) | Crew-neck sweatshirt |
| polo | Pique polo | Polo shirt (S Tyrwhitt) | Polo (S Gap, J.Crew) | Polo shirt (I) | Polo T-shirt (I) | Piqué polo |
| ocbd | Oxford button-down | Smart casual / casual shirt; "Oxford" fabric + "Button Down" collar (S Tyrwhitt) | casual shirt (S J.Crew) | Oxford shirt (I) | Casual shirt (S Flipkart title pattern) | Oxford-cloth button-down (OCBD) |
| dress-shirt | Dress shirt | Formal shirt (S M&S) / Smart shirt (S Tyrwhitt) | dress shirt (S J.Crew) | Formal shirt (I) | Formal shirt (S Nykaa, Meesho) | Dress shirt |
| crew-knit | Crewneck sweater | Jumper; "sweater" understood (S Wikipedia) | sweater (S J.Crew, Gap) | Jumper / sweater (I) | Sweater (I) | Crew-neck sweater (knit) |
| sweatpants | Sweatpants | Joggers (S Spellzone) | sweatpants (S J.Crew, Gap) | Joggers (I) | Track pants / joggers (I, unverified) | Sweatpants |
| shorts | Chino shorts | Shorts / chino shorts (I) | shorts (S J.Crew, Gap) | Shorts (I) | Shorts (I) | Chino shorts |
| jeans | Five-pocket jeans | Jeans (I) | Jeans (S J.Crew, Gap) | Jeans (I) | Jeans (S Myntra report) | Five-pocket jeans |
| chinos | Chinos | Chinos (S M&S) | chinos (S J.Crew "pants & chinos") | Chinos (I) | Chinos / casual trousers (I) | Chinos |
| linen-trousers | Linen trousers | Linen trousers (I) | Linen pants (I) | Linen trousers (I) | Linen trousers (I) | Linen trousers |
| wool-trousers | Wool trousers | Smart trousers (S M&S) | Dress pants (I; J.Crew files them under "pants & chinos" / "suits") | Tailored trousers (I) | Formal trousers (I; Nykaa trouser listings seen only as product titles) | Wool dress trousers |
| suit | Suit | Suits (S M&S) | suits (S J.Crew) | Suit (I) | Suit (I) | Two-piece suit |
| sport-coat | Sport coat | Blazer (S M&S lists "blazers"; no "sport coat" seen) | blazers & sportcoats (S J.Crew) | Blazer (I) | Blazer (I) | Sport coat (structured) |
| unstructured-blazer | Unstructured blazer | Blazer (I) | blazers & sportcoats (S J.Crew) | Blazer (I) | Blazer (I) | Unstructured / soft blazer |
| chore-jacket | Chore jacket | Overshirt / chore jacket (S Tyrwhitt "Overshirts"; Permanent Style) | Chore coat (I; Gear Patrol uses "chore coat") | Overshirt (I) | Shacket / overshirt (I) | Chore jacket |
| denim-jacket | Denim jacket | Denim jacket (I) | Denim jacket (I) | Denim jacket (I) | Denim jacket (I) | Trucker / denim jacket |
| bomber | Bomber jacket | Bomber jacket (I) | Bomber (I) | Bomber (I) | Bomber jacket (I) | Bomber (MA-1 style) |
| overcoat | Overcoat | Coat / overcoat (I) | coats & jackets (S J.Crew, Gap) | Coat (I) | Overcoat (I) | Wool overcoat |
| oxford | Cap-toe Oxford | Formal / smart shoes (I) | Dress Shoes (S J.Crew) | Formal shoes (I) | Formal shoes; "Lace Up Oxfords" in titles (S Nykaa) | Cap-toe Oxford (closed lacing) |
| derby | Derby | Formal / smart shoes (I) | Dress Shoes (S J.Crew) | Formal shoes (I) | Formal shoes; "Lace-Up Derbies" (S Nykaa) | Derby (open lacing; US "blucher") |
| penny-loafer | Penny loafer | Loafers (I) | Loafers & Slip Ons (S J.Crew) | Loafers (I) | Loafers (I) | Penny loafer |
| chelsea-boot | Chelsea boot | Chelsea boots (I) | Boots (S J.Crew) | Chelsea boots (I) | Chelsea boots (I) | Leather Chelsea boot |
| suede-loafer | Suede loafer | Suede loafers (I) | Loafers & Slip Ons (S J.Crew) | Suede loafers (I) | Loafers (I) | Suede loafer |
| suede-chelsea | Suede Chelsea boot | Suede Chelsea boots (I) | Boots (S J.Crew) | Chelsea boots (I) | Chelsea boots (I) | Suede Chelsea boot |
| chukka | Suede chukka | Desert boots / chukka boots (I; desert boot = suede chukka per RMRS) | Chukka boots (I) | Desert boots (I) | Chukka / desert boots (I) | Suede chukka |
| leather-sneaker | Leather sneaker | Leather trainers (S M&S "Trainers") | Sneakers (S J.Crew) | Trainers / sneakers (I) | Sneakers (I) | Minimal leather sneaker |
| canvas-sneaker | Canvas sneaker | Canvas trainers / plimsolls (I) | Sneakers (S J.Crew) | Sneakers (I) | Canvas shoes / sneakers (I) | Canvas low-top sneaker |
| running-sneaker | Running sneaker | Running trainers (I) | Running shoes / sneakers (I) | Running shoes (I) | Sports shoes / running shoes (I, unverified) | Running shoe |

**Name collision:** "Oxford" names both a shirt (a cloth) and a shoe (a lacing style). A non-expert seeing "Oxford" on both a shirt and a shoe will assume they're related. The plain-first label should keep the word out of the lead on at least one of them.

### Gaps
- **Blocked or skipped sources:** I could not read the Myntra, AJIO, Next, H&M, Uniqlo, Zara or Massimo Dutti navigation, nor the Louis Philippe, Van Heusen or Allen Solly sites. The India column rests on Nykaa, Meesho and Flipkart titles and URLs plus a 2023 Myntra press report.
- **Unconfirmed Indian labels:** whether Myntra and AJIO use "Formal Trousers", "Casual Trousers", "Track Pants" and "Sports Shoes" as menu labels is unconfirmed (they're commonly reported, but I didn't see them this session).
- **Europe-English:** I found no evidence at all for EU English-language sites.
- **No search-volume data:** I couldn't measure which plain names shoppers actually type (no autocomplete or "people also ask" data).

---

## 2. Which garments shoppers confuse, and the one visible feature that tells them apart

### Takeaway
Every confusable pair has one visible tell:
- **Shirts:** buttons on the collar points (plus a pebbly basket-weave texture) mean an Oxford button-down; a plain collar on smooth cloth means a formal (dress) shirt.
- **Shoes:** closed lacing (the eyelet flaps tucked under the front) means an Oxford; open lacing (the flaps stitched on top) means a Derby.
- **Boots:** elastic side panels mean a Chelsea; laces mean a chukka.
- **Jackets:** padding in the shoulders and a matching pair of trousers sort the jackets; hip pockets and a boxy cut sort the chore jacket from the overshirt.

**The owner's shirt:** a smooth burgundy shirt with no collar buttons is a **formal (dress) shirt**. The app's dress-shirt colour list has no burgundy, but Indian retailers sell maroon formal shirts widely (see 4).

### Cited Findings
**Dress shirt vs Oxford button-down**
- A button-down has small buttons on the collar points that fasten it to the shirt front; a dress shirt's collar is not buttoned down. — [Gear Patrol](https://www.gearpatrol.com/style/button-down-vs-button-up-shirt/); [Men's Wearhouse](https://www.menswearhouse.com/blog/guidelines/button-up-vs-button-down/); [Paul Fredrick](https://paulfredrick.com/blogs/news/button-up-vs-button-down-is-there-a-difference)
- Oxford cloth is a basket weave, with yarns crossing in pairs. Dress shirts use finer, lighter weaves such as poplin and herringbone, and are cut longer to stay tucked. — [Nimble Made](https://nimble-made.com/blogs/news/what-is-an-oxford-shirt); [Difference Wiki](https://difference.wiki/oxford-shirt-vs-dress-shirt)
- Charles Tyrwhitt lists "Oxford Weave" under fabric and "Button Down" under collar, as separate attributes. — [Charles Tyrwhitt UK](https://www.charlestyrwhitt.com/uk/mens-shirts/)

**Oxford vs Derby**
- On an Oxford the eyelet tabs are stitched under the front panel (closed lacing); on a Derby they sit on top of it (open lacing) and spread apart when unlaced. Oxfords are the more formal of the two. — [Cheaney](https://cheaney.co.uk/blog/what-is-the-difference-between-a-derby-shoe-vs-an-oxford-shoe); [Gentleman's Gazette: Derby guide](https://www.gentlemansgazette.com/derby-shoe-blucher-guide/); [The Modest Man](https://www.themodestman.com/oxford-vs-derby/)
- Nykaa describes Derbies as sharing the Oxford's polish but feeling "slightly more relaxed". — [Nykaa formal shoes](https://www.nykaafashion.com/men/footwear/formal-shoes/c/6859?p=21)

**Suede chukka vs suede Chelsea boot**
- A Chelsea has no laces: it has an elastic gore in each side and a pull tab. A chukka is an ankle-high, open-laced boot with two or three pairs of eyelets. Chelseas are generally dressier. — [Real Men Real Style](https://www.realmenrealstyle.com/chukka-chelsea-boots/); [Blundstone](https://www.blundstone.com/blogs/guides/chelsea-boots-vs-chukka-boots); [John White](https://www.johnwhiteshoes.com/blogs/guides/chelsea-boot-or-chukka-boot-how-to-choose-the-right-silhouette-for-autumn)
- Desert boots are chukkas with suede uppers and crepe rubber soles: every desert boot is a chukka, but not every chukka is a desert boot. — [Real Men Real Style](https://www.realmenrealstyle.com/chukka-chelsea-boots/)

**Sport coat vs blazer vs suit jacket**
- The suit jacket is the most structured, with more shoulder padding and canvas. — [Gentleman's Gazette](https://www.gentlemansgazette.com/suit-jackets-sport-coats-and-blazers-whats-the-difference/); [Dappered](https://dappered.com/2018/07/sportcoat-blazer-vs-suit-jacket-the-four-key-differences/)
- Sport coats typically have "natural" unpadded shoulders and are often unstructured, sometimes without lining. — [Art of Manliness](https://www.artofmanliness.com/style/clothing/suit-sport-jacket-blazer-difference/)
- **Sources conflict on the blazer:** one says blazers keep padded shoulders and clean lines, another says they are looser and less structured than a suit coat. Retail usage doesn't follow either: J.Crew sells "blazers & sportcoats" as one category. — [Gentleman's Gazette](https://www.gentlemansgazette.com/suit-jackets-sport-coats-and-blazers-whats-the-difference/); [Paul Fredrick](https://paulfredrick.com/blogs/news/sport-coat-vs-blazer-vs-suit-jacket-how-to-choose); [J.Crew](https://www.jcrew.com/plp/mens/categories/clothing)
- **Important for the app:** in classic menswear terms, the app's "Sport coat" (structured) and "Unstructured blazer" reverse the textbook association, where sport coats are the *less* structured ones. Shoppers won't know either convention; the tell has to be physical (padding in the shoulders).

**Chore jacket vs overshirt**
- A chore jacket has hip pockets (up to four large front pockets), a boxy cut and a large point collar. An overshirt has chest pockets and no hip pockets, a shirt collar and a straight hem, and fits like a shirt. — [Permanent Style](https://www.permanentstyle.com/?p=86333); [Universal Works](https://universalworks.com/pages/faqs/what-is-an-overshirt); [Gentleman's Gazette: overshirts](https://www.gentlemansgazette.com/overshirt-shacket-guide/); [Wikipedia: Chore coat](https://wikipedia.com/wiki/Chore_coat)
- Many brands label both as "overshirt", so pockets, weight and fit are the reliable check. — [Permanent Style](https://www.permanentstyle.com/?p=86333)

**Chinos vs wool trousers vs linen trousers**
- No source was fetched for this pair. M&S describes "smart trousers" as flat-front or pleated, for formal events, and chinos as dressing up or down. — [M&S men (search result)](https://marksandspencer.com/c/men)

### Inferences
Proposed "how to tell" lines. Sourced where cited above; chinos/wool/linen and the denim and bomber tells are my own wording from general knowledge.

| Pair | One-line tell |
|---|---|
| Formal (dress) shirt vs Oxford button-down | "Buttons on the collar tips and a slightly bumpy, matte weave? Oxford button-down. Plain collar and smooth or shiny cloth? Formal shirt." |
| Oxford shoe vs Derby | "Look where the laces sit: if the two lace flaps are sewn *under* the front (a closed V), it's an Oxford; if they sit *on top* and open like wings, it's a Derby." |
| Suede chukka vs suede Chelsea | "Laces with 2–3 eyelet pairs: chukka (desert boot). No laces, stretchy side panels: Chelsea." |
| Suit jacket vs structured blazer vs soft blazer | "Has matching trousers? Suit jacket. Firm, padded shoulders and a full lining? Structured blazer (sport coat). Shoulders follow your own and it feels like a cardigan? Soft (unstructured) blazer." |
| Chore jacket vs overshirt | "Big pockets at the hips and a boxy cut: chore jacket. Only chest pockets and a shirt-like hem: overshirt (not in the v1 list)." |
| Chinos vs wool trousers vs linen trousers | "Sturdy cotton twill, often with no front crease: chinos. Fine, drapey cloth with a pressed crease: wool (formal) trousers. Slubby, airy and creases on sight: linen." (I) |
| Leather vs canvas vs running sneaker | "Smooth leather upper: leather. Woven fabric upper with a rubber toe cap: canvas. Mesh upper with a cushioned, shaped sole: running." (I) |
| Penny loafer vs suede loafer | Same shape; the tell is material (smooth and shiny vs napped and matte). (I) |
| Chelsea boot vs suede Chelsea boot | Same shape; the tell is material. (I) |

Other pairs a non-expert may confuse:
- **Crew-neck sweater vs sweatshirt:** knitted loops versus a smooth jersey face with a fleecy inside. (I)
- **Pique polo vs T-shirt:** the collar and placket. (I)

### Gaps
- I found no shopper survey or search data ranking *which* pairs people confuse most. The pairs above come from the brief and from the guides' existence, not from measured confusion.
- No source was read in full for chinos vs wool vs linen trousers.

---

## 3. One plain umbrella name per garment that works across all four markets

### Takeaway
"Formal" is the one register word that reads correctly in all four markets: India uses it in navigation and titles, M&S uses it for shirts, and US shoppers understand it even though retailers say "dress". "Smart" is UK-specific, and "dress" is US-specific (in India and the UK, "dress" alone suggests womenswear). For shoes, "sneakers / trainers" must be paired or chosen per market. "Pants" should be avoided because it means underwear in the UK.

### Cited Findings
- India navigation and titles use "formal shirts" and "formal shoes". — [Nykaa formal shirts](https://www.nykaafashion.com/men/topwear/formal-shirts/c/6828?p=197); [Nykaa formal shoes](https://www.nykaafashion.com/men/footwear/formal-shoes/c/6859?p=21)
- The UK uses "Formal Shirts" (M&S) and "Smart Shirts" (Tyrwhitt). — [M&S (search result)](https://marksandspencer.com/c/men); [Charles Tyrwhitt](https://www.charlestyrwhitt.com/uk/mens-shirts/)
- The US uses "dress shirts" and "Dress Shoes". — [J.Crew](https://www.jcrew.com/plp/mens/categories/clothing)
- "Pants" means underwear in the UK; "trainers" vs "sneakers"; "jumper" vs "sweater". — [Wikipedia list](https://en.wikipedia.org/wiki/List_of_garments_having_different_names_in_American_and_British_English); [Spellzone](https://www.spellzone.com/blog/american_english_vs_british_english_the_clothes_edition.htm)

### Inferences
Proposed label = plain name first, precise term in brackets. All of these are my recommendations, built from the findings above.

| id | Proposed label | Market note |
|---|---|---|
| crew-tee | T-shirt (crew neck) | universal |
| sweatshirt | Sweatshirt | universal |
| polo | Polo shirt (piqué) | universal; India often says "polo T-shirt" |
| ocbd | Casual shirt (Oxford button-down) | the "casual shirt" umbrella is in J.Crew, Tyrwhitt and Indian titles |
| dress-shirt | Formal shirt (dress shirt) | US users know "dress shirt", hence the bracket |
| crew-knit | Sweater (crew-neck knit) | UK: "Jumper" is more natural, but "sweater" is understood |
| sweatpants | Joggers (sweatpants) | UK/EU say joggers, US says sweatpants; both shown |
| shorts | Chino shorts | universal |
| jeans | Jeans | drop "five-pocket" from the lead; it's a precision term |
| chinos | Chinos (cotton trousers) | universal; avoid "pants" |
| linen-trousers | Linen trousers | US "linen pants"; "trousers" is understood in the US |
| wool-trousers | Formal trousers (wool) | UK "smart trousers", US "dress pants", India "formal trousers" |
| suit | Suit | universal |
| sport-coat | Structured blazer (sport coat) | retailers don't separate these, so the plain names must split them by structure |
| unstructured-blazer | Soft blazer (unstructured) | as above |
| chore-jacket | Chore jacket (workwear jacket) | brands often call it an "overshirt"; add a tell |
| denim-jacket | Denim jacket | universal |
| bomber | Bomber jacket | universal |
| overcoat | Overcoat (long wool coat) | universal |
| oxford | Formal lace-ups, closed (Oxford) | avoids leading with "Oxford", which clashes with the Oxford shirt |
| derby | Formal lace-ups, open (Derby) | India and Nykaa use "Derbies" in titles |
| penny-loafer | Leather loafers (penny loafer) | universal |
| chelsea-boot | Chelsea boots (leather) | universal |
| suede-loafer | Suede loafers | universal |
| suede-chelsea | Chelsea boots (suede) | universal |
| chukka | Desert boots (suede chukka) | "desert boot" is the everyday UK term; "chukka" in the US |
| leather-sneaker | Leather sneakers (trainers) | UK: "trainers"; consider showing both words |
| canvas-sneaker | Canvas sneakers (trainers) | as above |
| running-sneaker | Running shoes | sidesteps sneaker/trainer entirely |

**Possible data gap:** the owner's shirt suggests a gap. "Formal shirt" in India covers dark and saturated solids like maroon, which the app's `dress-shirt` doesn't offer (see 4). This is a garment colour-list question for the catalogue, not a naming one, but it's what stopped the owner.

### Gaps
- I couldn't test any of these labels with users or confirm them with search-volume data.
- I couldn't verify how EU English-language sites word "formal" vs "smart" vs "tailored".

---

## 4. Retailer colour names that map to the library, and gaps

### Takeaway
Several brief examples are already aliases: wine and maroon → `burgundy`; bottle green → `forest`; lilac → `lavender`. The rest (fawn, rust, mocha, taupe, biscuit, dusty blue, mint, peach, sky, teal) either match an existing id by name or need an alias. "Maroon" is a staple colour word in Indian formal-shirt titles. Widely used retailer colours with no near match in the library include true **brights** (royal blue, red, bright green, yellow, orange), **mint**, **mauve**, **pale yellow** (already deferred, D15), **sea green / turquoise**, and **khaki/olive-green in the Indian sense**.

### Cited Findings
- **Maroon in Indian titles:** "maroon" is used for formal and casual shirts across Indian marketplaces: AJIO (Arrow slim-fit shirt, colour slug `_maroon`), Meesho ("Formal Maroon Shirt"), Nykaa ("Snitch Double Cuff Maroon Shirt"), Flipkart ("maroon" casual shirt). — [AJIO Arrow](https://www.ajio.com/arrow-men-slim-fit-shirt/p/469795330_maroon); [Meesho](https://www.meesho.com/mens-cotton-blend-solid-slim-fit-full-sleeves-formal-maroon-shirt-for-boys-and-men-pack-of-1/p/6wooxs); [Nykaa Snitch](https://www.nykaafashion.com/snitch-double-cuff-maroon-shirt/p/18799763); [Flipkart](https://www.flipkart.com/blue-squad-men-solid-casual-maroon-shirt/p/itme486d275a73d2)
- **Burgundy family:** the same deep red is sold as "oxblood, burgundy, maroon, bordeaux", and Paul Fredrick groups "wine and maroon" under burgundy. — [The Globe and Mail](https://www.theglobeandmail.com/life/fashion-and-beauty/fashion/4-hottest-shades-in-mens-fashion-this-fall/article14416938/); [Paul Fredrick colour guide](https://paulfredrick.com/pages/style-guide-choosing-color)
- **Bottle green:** Fashionbeans uses "bottle green" for suits. — [Fashionbeans](https://www.fashionbeans.com/article/how-to-wear-colour-winter-men/)
- **Browns (Harrods AW25):** pairs "deep ebony and chocolate with caramel, taupe or rust". — [Harrods AW25](https://www.harrods.com/en-gb/c/stories/men/aw25-new-season)
- **Mocha:** a menswear guide credits Pantone's 2025 Mocha Mousse with driving a brown trend (from a search summary; the page wasn't read). — [Ape to Gentleman: winter 2026 colours](https://www.apetogentleman.com/best-mens-colours-winter/)
- **Neutrals:** Permanent Style lists "taupe, beige or stone" as a core neutral group. — [Permanent Style](https://www.permanentstyle.com/?p=76143)
- **Blank-garment colour names:** a supplier swatch list uses "Taupe", "Mushroom", "Cocoa" and "Walnut". — [AS Colour](https://www.ascolour.com.au/colours)
- **Shirt colour filter:** Charles Tyrwhitt offers only White, Blue and Pink (plus pattern values). — [Charles Tyrwhitt](https://www.charlestyrwhitt.com/uk/mens-shirts/)

### Inferences
**Proposed new aliases** (my mapping by typical retail usage; none verified against swatches):

| Retailer name | Nearest library id | Confidence / note |
|---|---|---|
| bordeaux | burgundy | high (Globe and Mail groups it with burgundy) |
| oxblood red, cordovan | oxblood | `cordovan` already present |
| mocha, coffee brown | espresso or chocolate | medium; `coffee` is already an `espresso` alias; mocha is usually lighter, nearer `chocolate`/`taupe` |
| cocoa | chocolate | medium |
| walnut | tobacco | already an alias |
| fawn, biscuit, oatmeal | sand / stone | fawn and biscuit → `sand`; oatmeal is already `stone` |
| mushroom | taupe | medium |
| caramel | tan | already an alias |
| camel brown | camel | high |
| rust | rust | id exists; no alias needed |
| teal | teal | id exists |
| sky, sky blue | sky-blue | add "sky" as an alias |
| powder blue, baby blue | light-blue | medium |
| dusty blue, steel blue | slate (darker) or sky-blue (lighter) | low; ambiguous |
| navy blue | navy | high; the usual Indian title form ("Navy Blue") |
| off white | cream | already an alias ("off-white"); add the spaced form |
| grey melange, heather | light-grey / mid-grey | medium; melange is a texture |
| khaki (India) | khaki or olive | **conflict:** Indian retail often uses "khaki" for a greenish olive-khaki; UK/US khaki is a tan beige |
| olive green | olive | high |
| emerald, bottle green | forest | bottle green is already an alias; emerald is brighter (weak) |
| lilac | lavender | already an alias |
| mauve | lavender / dusty-pink | low; no good match |
| peach | salmon / coral | medium; peach is lighter than salmon |
| plum, wine | aubergine / burgundy | plum and wine are already aliases |

**No near match in the library** (a widely sold retailer colour):
- **Brights:**
  - royal blue (cornflower is greyer)
  - true red
  - bright green / lime
  - yellow, including pale yellow (D15 defers this)
  - orange
- **Light cool tones:**
  - mint
  - sea green / turquoise / aqua (teal is darker)
- **Purple and pink:**
  - mauve
  - magenta
  - true purple (aubergine is near-black)
- **Metallics:** copper and similar finishes, out of scope.

### Gaps
- **No colour-filter lists read:** I couldn't read any retailer's full colour-filter list (Myntra, AJIO, Next, Zara, H&M and Uniqlo were blocked; Gap's didn't render), so I couldn't count how often each retailer colour name is used.
- **Myntra's colour values unconfirmed:** names often attributed to Myntra's filter ("Navy Blue", "Off White", "Coffee Brown", "Sea Green", "Grey Melange", "Mustard", "Peach", "Teal") are from my background knowledge only.
- **Mappings not checked against swatches:** the alias mappings are judgements, not hex comparisons.

---

## 5. How retailers group colours in filters

### Takeaway
E-commerce systems store each product's fine colour name ("Navy Blue", "Sky Blue") and map it to **one** parent family for the filter ("Blue"). Each value gets exactly one parent, and the hierarchy runs from basic hues down to shades. A shirt specialist like Charles Tyrwhitt cuts this to three families (White, Blue, Pink).

### Cited Findings
- **Why retailers group:** without mapping, navy and royal blue show as separate filter options, making the list long and hard to use. — [Prefixbox: color mapping](https://intercom.help/prefixbox/en/articles/12310644-color-mapping)
- **Merging into "Blue":** Maropost folds aqua, turquoise and navy into "Blue". — [Maropost](https://galaxy.maropost.com/kb/articles/2046-color-mapping)
- **Merged values still match:** Experro merges Sky, Navy, Baby and Royal Blue into one "Blue", and choosing it returns all of them. — [Experro](https://help.experro.com/experro_discovery/facets/manage_facet_values)
- **One parent per value:** a value can be merged into only one group. — [Boost Commerce](https://support.boostcommerce.net/en/articles/9359373-how-to-merge-values)
- **Hierarchy:** Wayfair uses a four-level colour tree, with basic hues at level 1 and navy as a child of blue. — [Wayfair Tech Blog](https://aboutwayfair.com/careers/tech-blog/from-rgb-to-descriptive-color-names-wayfairs-in-house-color-algorithms-to-improve-customer-shopping-experience)
- **Two-field model:** Bloomreach pairs a detailed `color` with a normalised `color_group`. — [Bloomreach: product color group](https://documentation.bloomreach.com/data-hub/docs/items-system-attributes-product-color-group)
- **Shirt specialist:** Charles Tyrwhitt's shirt filter is White / Blue / Pink plus patterns. — [Charles Tyrwhitt](https://www.charlestyrwhitt.com/uk/mens-shirts/)

### Inferences
**Mapping the picker to shopper families.** The app's four families (core-neutral, blue, earth, statement) are stylist groups, not shopper groups. Navy sits in "core-neutral", but every retailer system above files navy under **Blue**. A picker that wants to match shopper expectations could show hue-family headings with library ids beneath:

| Family | Library ids |
|---|---|
| White & cream | optic-white, cream, ecru |
| Grey & black | light-grey, mid-grey, charcoal, black, washed-black |
| Blue | navy, light-blue, sky-blue, chambray, cornflower, slate, the denim washes, indigo-rinse |
| Beige & brown | stone, sand, khaki, camel, tan, snuff, taupe, cognac, tobacco, chocolate, espresso |
| Green | olive, moss, sage, forest, teal, petrol |
| Pink & red | pale-pink, dusty-pink, salmon, coral, terracotta, brick, rust, burgundy, oxblood |
| Yellow & orange | mustard, ochre (rust could sit here) |
| Purple | lavender, aubergine |

**Edge cases.** Each id gets one parent, per Boost Commerce. Teal and petrol could be Blue or Green, and rust could be Red or Orange. Whichever parent is chosen, the other name should work in search.

### Gaps
- I couldn't read a single mainstream fashion retailer's live colour-family list (blocked), so the exact family set (e.g. whether Next, Zara or Myntra use "Neutral", "Natural" or "Multi") is unverified.
