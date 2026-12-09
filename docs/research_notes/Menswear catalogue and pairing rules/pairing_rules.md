# Colour pairing rules for Western menswear: validation of R1–R14 and missing rules (research notes, Dec 2026)

Method and source caveats (read first):
- Permanent Style (permanentstyle.com) and MR PORTER returned HTTP 403 to direct fetches. Every Permanent Style (PS) and MR PORTER claim below comes from search-engine extracts of those pages, not from reading the full page. The URLs and titles are real search results; the quoted wording should be checked in a browser before it goes into `styling-rules.md` as a cited source.
- I could not access the books (Flusser, Roetzel, Boyer, Amies, Antongiavanni, O'Brien). Flusser appears only through secondary summaries and one OCR scan on Scribd. No page numbers could be verified. Any "Flusser says" below is second-hand and labelled so.
- Derek Guy (Die Workwear / Put This On) is cited from his own posts on X and one MR PORTER essay (seen as an extract only). Posts on X are primary statements, but they are informal.
- Gentleman's Gazette (GG) is a publisher with a shop attached. It is stronger than an SEO retailer blog, but not neutral.
- Retailer and SEO blogs (xsuit, Beckett Simonon, The Black Tux, Hoerner & Co., Nathan Tailors, Aquila, Stitch Fix, TheVOU, menswearr, wdrobe and similar) are labelled **[retailer/SEO]** wherever they are used.
- Labels: **Consensus** = the authorities found agree. **One school** = a real position that other authorities dispute. **Inference** = my reasoning from cited material, not a stated source rule. **Product heuristic** = a number StyleVersed picks.
- OKLCH L values quoted below are from `src/data/colors.ts` (for example navy 0.29, charcoal 0.36, mid grey 0.64, heather grey 0.82, optic white 0.985, espresso 0.30, tobacco 0.46, cognac 0.55, black 0.18, oxblood 0.32).

---

## 1. Audit of existing rules R1–R14 against stronger sources

### Takeaway
Stronger sources confirm R8 (shoes darker than trousers), the core of R11 (navy takes black or dark brown) and the idea behind R12 (an odd jacket must differ from its trousers). They support tonal dressing (R4) and double denim (R5) more firmly than the current "one school" framing suggests. R3's "match undertones" side has no authoritative backing. R10, the oxblood bridge in R11, R13 and the 60/30/10 part of R1 have no authoritative source; keep them only as heuristics. R9 remains genuinely one school.

### Cited Findings

**R1 Neutral anchoring (currently Consensus)**
- Derek Guy's default palette is almost entirely neutrals: dress shirts in white or light blue, outerwear in navy, brown or olive, trousers in grey or tan. This supports "neutrals carry the outfit" in a tailored context. — [MR PORTER, Derek Guy, "How To Think About Colour When It Comes To Your Wardrobe" (extract only)](https://www.mrporter.com/en-us/journal/fashion/derek-guy-colour-25029222)
- PS describes its own wardrobe as muted and its combinations as "quite tonal". It says washed-out looks usually come from the combination as a whole, not from one colour. — [PS, "Wearing warm and cold colours" (2018)](https://www.permanentstyle.com/2018/04/wearing-warm-and-cold-colours.html); [PS, "The cold-colour capsule" (2020)](https://www.permanentstyle.com/2020/12/the-cold-colour-capsule.html)
- 60/30/10 comes from interior decorating. No named originator or menswear authority was found. Menswear sources that use it (TheVOU **[retailer/SEO]**) call it a composition aid that should not be measured literally. — [TheVOU, "The 6 3 1 Colour Rule for Men"](https://thevou.com/blog/golden-rule-of-colour-men/) **[retailer/SEO]**; [Livingetc, "Is the 60-30-10 rule outdated?"](https://www.livingetc.com/advice/is-the-60-30-10-rule-outdated) (interior design); [Homebuilding.co.uk](https://www.homebuilding.co.uk/home-improvements/60-30-10-rule) (interior design)
- "Wear one colour at a time, either monochromatic or backed with a neutral" (High Latitude Style, a style blog, secondary). — [High Latitude Style](https://highlatitudestyle.com/expert-tips-on-looking-effortlessly-stylish-in-colors/)

**R2 Lightness contrast (currently Consensus on contrast as the default)**
- Flusser (secondary) ties the level of outfit contrast to the contrast between the wearer's hair and skin. High-contrast men suit a dark suit with a white shirt; low-contrast men suit tonal outfits; medium-contrast examples include a navy blazer with a chambray shirt. — [The Rake, "How to Dress for Your Skin Tone"](https://therake.com/default/stories/skintone); [Real Men Real Style, "Men color contrast"](https://www.realmenrealstyle.com/men-color-contrast/) (secondary summary)
- A review of *Dressing the Man* says that when jacket and trousers share a hue, the shirt can relate to both "in a contrast or tonal relationship… dictated by complexion and personal taste". So Flusser does not make contrast the default; both are legitimate. — [Review of Dressing the Man (blog)](https://ahouserises2.wordpress.com/2016/07/30/review-dressing-the-man-sartorialism-style-masculinity-articlesofstyle-review-books/)
- Critics say Flusser does not always follow his own tonal advice, and that the nuance gets lost when people apply the system to the main garments only. — [PS, "The enigma of Flusser" (2008)](https://www.permanentstyle.com/2008/11/the-enigma-of-flusser.html); [Sigmon Studio, "On color and contrast in outfits"](https://sigmonstudio.substack.com/p/on-color-and-contrast-in-outfits)
- PS ran a dedicated 2025 piece on reversing the usual arrangement (dark trousers with light tops). This shows "light top, dark bottom" versus "dark top, light bottom" is a live debate, not a fixed rule. — [PS, "A contrasting view: Mixing dark trousers with light tops" (Feb 2025)](https://www.permanentstyle.com/2025/02/a-contrasting-view-mixing-dark-trousers-and-light-tops.html)
- No authority gives numeric lightness thresholds. The current ΔL bands are entirely a product heuristic.

**R3 Warm vs cool (currently One school)**
- PS treats temperature mainly as a formality signal, not a clash rule: "the 'temperature' of an outfit affects its formality". Brown is always warmer than blue; a mid-blue is warmer than navy; "paler and darker colours tend to be colder". — [PS, "Wearing warm and cold colours" (2018)](https://www.permanentstyle.com/2018/04/wearing-warm-and-cold-colours.html)
- PS says a warm overlay or fleck in a navy or grey suit helps. So PS sees mixing warm and cool as positive. — [PS, "Wearing warm and cold colours"](https://www.permanentstyle.com/2018/04/wearing-warm-and-cold-colours.html)
- Derek Guy: black, dark brown and mid-brown shoes are all fine with a navy suit, which is a warm/cool crossing. — [Derek Guy on X](https://x.com/dieworkwear/status/1914532278103167140)
- The only "match undertones" source in the current rules is TheVOU **[retailer/SEO]**. I found no authority stating it.

**R4 Tonal / monochrome (currently One school)**
- PS endorses tonal dressing and has published tonal outfit studies and a muted, tonal "cold-colour capsule". — [PS, "A tonal exercise in 14 looks"](https://www.permanentstyle.com/?p=97088); [PS, "The cold-colour capsule" (2020)](https://www.permanentstyle.com/2020/12/the-cold-colour-capsule.html); [PS, "Tonal layering with black jeans" (2023)](https://www.permanentstyle.com/2023/03/tonal-layering-with-black-jeans-comfy-drapey-easy.html)
- Flusser (secondary) prescribes tonal outfits for low-contrast men. In his system tonal is a legitimate mode, not an advanced trick. — [Real Men Real Style](https://www.realmenrealstyle.com/men-color-contrast/); [The Rake](https://therake.com/default/stories/skintone)
- PS: a grey jacket with dark grey trousers works only if the jacket has a bold pattern. In other words, same-family odd pieces need clear differentiation through texture or pattern. — [PS, "Trousers to wear with grey jackets" (2016)](https://www.permanentstyle.com/2016/05/trousers-to-wear-with-grey-jackets-reader-question.html)
- MR PORTER (extract only): a tonal pairing "can be as subtle as a navy blazer with light-grey trousers"; "a 50/50 split… has a bit of a blunt effect, so let one colour predominate". — [MR PORTER, "Everything You Ever Wanted To Know About Wearing Colour"](https://www.mrporter.com/en-us/journal/fashion/how-to-wear-bold-colour-770058)

**R5 Denim / double denim (currently Consensus + One school)**
- PS has a dedicated guide to double denim (rough with smooth) and wears a light-blue-on-light-blue "Canadian tuxedo" in summer. A major authority therefore endorses double denim. — [PS, "How to do double denim, and mixing rough and smooth" (Nov 2024)](https://www.permanentstyle.com/2024/11/how-to-do-double-denim-and-mixing-rough-and-smooth.html); [PS, "My favourite way to wear a denim jacket" (May 2025)](https://www.permanentstyle.com/2025/05/my-favourite-way-to-wear-a-denim-jacket.html)
- "Two washes apart, so they don't look like a mismatched suit" appears only in weak sources (Sew Mama Sew, trytheclothes) **[retailer/SEO]**. — [Sew Mama Sew](https://www.sewmamasew.com/35-tonal-outfit-ideas/)
- The text of the PS double-denim article could not be read (403), so its exact guidance on how close the washes may be is unverified.

**R6 Colour-wheel pairings and saturation (currently Consensus on muting)**
- Derek Guy argues that colour theory from art does not transfer cleanly to clothing. His key principle: "when everything has a similar intensity, the colours feel right with each other, even if they contrast". — [MR PORTER, Derek Guy essay (extract)](https://www.mrporter.com/en-us/journal/fashion/derek-guy-colour-25029222)
- Gentleman's Gazette: black and brown "can absolutely be worn together if the garments… harmonize in terms of intensity and formality". Intensity harmony is therefore a second, independent statement of the same principle. — [GG, "11 Bad Men's Style Rules To Ignore"](https://www.gentlemansgazette.com/11-bad-mens-style-rules-to-ignore/); [GG, "6 Ways To Wear A Brown Patterned Suit"](https://www.gentlemansgazette.com/ways-to-wear-brown/)
- Derek Guy calls colour combination "more akin to language than an absolute science": judge it by the cultural code it expresses, not by wheel geometry. — [Derek Guy on X](https://x.com/dieworkwear/status/1774922865235918942)

**R7 Formality (currently Product heuristic)**
- Derek Guy: "Navy suits can be worn with black oxfords because this was the uniform of London businessmen. Brown tweeds go with brogues because these clothes were worn in the country. In this way, we get formal vs. casual." — [Derek Guy on X](https://x.com/dieworkwear/status/1950404523106959480)
- PS: "black shoes means business… black, blue and grey mean business, not brown". "No brown in town" is a historical code that marks brown shoes as off-duty. — [PS, "The rules and how to break them no2"](https://www.permanentstyle.com/2008/09/the-rules-and-how-to-break-them-no2.html); [PS, "How to wear brown shoes" (2009)](https://www.permanentstyle.com/2009/07/how-to-wear-brown-shoes.html)
- PS: cooler outfits read as more formal (see R3). — [PS, "Wearing warm and cold colours"](https://www.permanentstyle.com/2018/04/wearing-warm-and-cold-colours.html)
- Suede is about one formality step below smooth calf of the same style; a dark brown suede oxford is more formal than a tan suede loafer (menswearr and others **[retailer/SEO]**). — [menswearr, "A Guide to Men's Suede Dress Shoes"](https://www.menswearr.com/en-us/blogs/fashion-guides/a-guide-to-mens-suede-dress-shoes) **[retailer/SEO]**

**R8 Darker trousers → darker shoes (currently Consensus)**
- PS's starting point for choosing shoes: they "should be darker than the trousers". To a reader who heard shoes should be lighter: they "should be darker than the trousers really". Also: "tan shoes look cheap with dark suits – the contrast is too great", with "some leeway" when tan shoes are worn casually. — [PS, "Five tips on shoes" (2011)](https://www.permanentstyle.com/2011/06/five-tips-on-shoes.html); [PS, "What shoes should I wear with brown trousers?" (2022)](https://www.permanentstyle.com/2022/05/what-shoes-should-i-wear-with-brown-trousers.html); [PS, "If you only had five shoes" (2019)](https://www.permanentstyle.com/2019/09/if-you-only-had-five-shoes-a-capsule-collection.html)
- PS also has an advanced exception: "Wearing shoes a shade lighter than trousers" (Oct 2025). The extract describes it as one shade lighter but in the same colour family, "a level beyond simply matching but harder to pull off". — [PS, "Wearing shoes a shade lighter than trousers" (Oct 2025)](https://www.permanentstyle.com/2025/10/wearing-shoes-a-shade-lighter-than-trousers.html); see also [PS, "The rules and how to break them 9: Tan shoes with pale trousers" (2018)](https://www.permanentstyle.com/2018/12/the-rules-and-how-to-break-them-8-tan-shoes-with-pale-trousers.html)
- Derek Guy: tan shoes with a navy suit "has never been considered traditional or in good taste". — [Derek Guy on X](https://x.com/dieworkwear/status/1914532278103167140)
- A retailer adds a summer exception: with cream, tan, light blue or linen, a mid-brown or tan shoe lighter than the cloth is correct (xsuit **[retailer/SEO]**). — [xsuit](https://xsuit.com/blogs/news/brown-vs-black-shoes-with-a-suit-the-rule-everyone-gets-wrong)

**R9 Black trousers → black shoes (currently One school)**
- GG lists "black and brown don't go together" among bad rules to ignore, as long as intensity and formality harmonise. Its footwear guide advises caution with brown shoes and black trousers, depending on the shade and the cloth. — [GG, "11 Bad Men's Style Rules To Ignore"](https://www.gentlemansgazette.com/11-bad-mens-style-rules-to-ignore/); [GG, "How To Wear Brown Shoes & Boots"](https://www.gentlemansgazette.com/how-to-wear-brown-shoes-boots-men/)
- The Gentleman's Journal: mixing black with brown is "difficult to pull off". — [The Gentleman's Journal](https://www.thegentlemansjournal.com/article/unwritten-rules-menswear/)
- Retailers split: a black suit takes black shoes, but dark brown works in smart-casual or daytime settings, and lighter browns look accidental (xsuit, Hockerty **[retailer/SEO]**). — [xsuit](https://xsuit.com/blogs/news/brown-vs-black-shoes-with-a-suit-the-rule-everyone-gets-wrong); [Hockerty](https://www.hockerty.com/en-us/blog/black-suit-brown-shoes)
- Derek Guy: black or charcoal trousers are "hard to wear in a classic tailored look". — [Derek Guy on X](https://x.com/dieworkwear/status/1776110754514845856)

**R10 Khaki/olive + black shoes (currently One school, strong)**
- No authority states this as a colour rule. The closest support is the formality and coded-language argument: black shoes signal city business, while khaki, olive and earth tones belong to casual or country dress. — [Derek Guy on X](https://x.com/dieworkwear/status/1950404523106959480); [PS, "The rules and how to break them no2"](https://www.permanentstyle.com/2008/09/the-rules-and-how-to-break-them-no2.html)

**R11 Navy flexibility and the oxblood bridge**
- Navy suit: Derek Guy says black, dark brown and mid-brown are all fine, tan is not. Brown with navy is traditional in Naples and the US. — [Derek Guy on X](https://x.com/dieworkwear/status/1914532278103167140); [Derek Guy on X (Naples/US)](https://x.com/dieworkwear/status/1759355497000599879)
- PS: "with a navy suit it is better to have a really dark brown or black most of the time". Dark brown suede works with high-twist navy trousers. — [PS, "Wearing shoes a shade lighter than trousers" (2025)](https://www.permanentstyle.com/2025/10/wearing-shoes-a-shade-lighter-than-trousers.html)
- No authority found for "oxblood as a bridge shoe". The only source remains Caprice Bespoke **[retailer/SEO]**.

**R12 Layer separation (currently Product heuristic)**
- Odd trousers must clearly differ from the jacket. Navy odd trousers are hard because they "too easily look like one half of a suit, where grey usually doesn't". Greys are the most versatile odd trousers ("mid-grey, light and charcoal probably, in that order"). — [PS, "Trouser colours to wear with odd jackets" (2014)](https://www.permanentstyle.com/2014/03/trouser-colours-to-wear-with-odd-jackets.html); [PS, "Filling the gaps: Six pairs of odd trousers" (2018)](https://www.permanentstyle.com/2018/04/filling-the-gaps-six-pairs-of-odd-trousers.html)
- Dark grey trousers go with navy, brown, green and other grey jackets "providing there is enough texture and pattern to clearly differentiate them". — [PS, "Trousers to wear with grey jackets" (2016)](https://www.permanentstyle.com/2016/05/trousers-to-wear-with-grey-jackets-reader-question.html)
- For a navy blazer, dark grey is "the lowest contrast that still looks tasteful", and tan or khaki adds sportier contrast (Bond Suits, an enthusiast site). — [Bond Suits](https://www.bondsuits.com/matching-trousers-jacket-james-bond-style/)

**R13 Accent on layer (Product heuristic)**
- No source found. Derek Guy's outerwear default (navy, brown, olive) and PS's coat capsule (navy, dark brown and dark green more flexible than grey) both keep large outer pieces neutral or earthy. That indirectly supports keeping accents off the layer. — [MR PORTER, Derek Guy (extract)](https://www.mrporter.com/en-us/journal/fashion/derek-guy-colour-25029222); [PS, "If you had five coats" (2021)](https://www.permanentstyle.com/2021/12/if-you-only-had-five-coats-a-capsule-collection.html)

**R14 High-low whitelist**: not researched further (it is a garment rule, not a colour rule).

### Inferences
Suggested relabels and changes, rule by rule:
- **R1**: keep "neutrals carry the outfit" as **Consensus** (Guy, PS), but cite them instead of RMRS and Sartorial Lab. Relabel the 60/30/10 sentence **Product heuristic (borrowed from interior design)**. Keep "at most one accent" as a **Product heuristic** (one-school support: High Latitude Style and MR PORTER's "let one colour predominate").
- **R2**: relabel to "**One school / heuristic**: some lightness separation between top and bottom is common; tonal is equally legitimate (Flusser, PS)". Do not treat Tonal as a fallback that needs special permission. Make High, Balanced and Tonal three peer strategies. The thresholds stay a product heuristic.
- **R3**: change the default description. The authoritative position (PS, Guy) is that warm/cool crossings among neutrals are normal and even desirable. Temperature-matching is a weakly sourced style option (TheVOU **[retailer/SEO]** only). Add the PS temperature-formality link as a new rule (see section 3).
- **R4**: relabel to "**Consensus that tonal is legitimate** (PS, Flusser via secondary); **One school** on whether beginners should avoid it (Effortless Gent)". Keep the ΔL ≥ 0.25 span requirement. PS's texture point matters more here: in a solids-only app the engine cannot show texture, so it needs a minimum lightness step between adjacent tonal pieces.
- **R5**: double denim moves towards "**accepted by a major authority (PS 2024, 2025)**, one school among popular sources". Keep the ΔL ≥ 0.20 rule as a product heuristic: the "two washes apart" idea is weakly sourced, but the same logic as R12 applies.
- **R6**: add **intensity (chroma) harmony** as the authoritative principle behind (a), (c) and (d): Derek Guy, plus GG independently. Numeric suggestion: among chromatic garments (C ≥ 0.02), `max(C) − min(C) ≤ 0.07` scores well and above 0.10 is penalised (product heuristic). The complementary-hue rule (a) stays a product heuristic.
- **R8**: confirmed **Consensus** among authorities (PS, Guy). Two refinements:
  1. A hard cap on lightness. Tan, cognac or any shoe with L ≥ ~0.50 under trousers with L < ~0.40 at formality ≥ 4 should be a near-veto. This is consensus: PS "too great a contrast", Guy "never traditional".
  2. The current slack (+0.10) blocks tobacco (0.46) with navy (0.29), but Guy says mid-brown with navy is fine and PS says dark brown is better. Consider allowing a mid-brown band (L ≤ trouser L + 0.20) at formality ≤ 4 as **one school**, scored lower than dark brown.
  
  Keep a **summer/pale exception** (one school: PS 2018 and 2025, xsuit **[retailer/SEO]**): when trouser L ≥ 0.75, a shoe up to one step lighter in the same hue family is allowed.
- **R9**: stays **One school**. Replace the blog sources with GG (permissive when intensity and formality match) against Gentleman's Journal and xsuit (strict for black suits).
- **R10**: relabel **Inference / One school**: it follows from black shoes being business-coded (Guy, PS), not from any colour clash. Express it as a formality mismatch (black smooth shoes need formality ≥ 4 trousers), not a hue rule. Downgrade from "strong" to medium unless a better source turns up.
- **R11**: "navy takes black and dark brown" is **Consensus** (PS, Guy). "Mid-brown with navy" is **One school** (Guy and the US/Naples tradition say yes; PS says dark brown is better). "Tan with a navy suit" is **avoid (Consensus among PS and Guy)**. The oxblood bridge is **Unsupported by authorities** (retailer only). Keep it at low weight or remove it from the strategy rationale.
- **R12**: the core is now **Consensus** (PS, Bond Suits, Nathan Tailors **[retailer/SEO]**): an odd jacket and odd trousers must clearly differ. The "near-match = suit-like read" band should pass only when both pieces are flagged as a matching suit (same cloth). For odd jacket + odd trousers, a near-match in the same hue family is penalised. Because the app shows solids only (no texture or pattern), require `ΔL ≥ 0.12` or a clear hue-family difference between an odd jacket and its trousers. Same-colour-family odd pieces (grey jacket + grey trousers, navy blazer + navy trousers) need a bigger step, about ΔL ≥ 0.20 (heuristic).
- **R13**: stays a **Product heuristic**, loosely supported.

### Gaps
- Exact wording and page numbers from Flusser, Roetzel, Boyer, Amies, Antongiavanni and O'Brien could not be retrieved. The book claims rest on secondary summaries.
- The full texts of the PS articles (double denim 2024, shoes a shade lighter 2025, contrasting view 2025) were blocked. Their detailed guidance (for example how many washes apart) is unverified.
- No authority found for the oxblood bridge (R11b) or for khaki/olive + black shoes as a colour clash (R10).

---

## 2. Value / lightness contrast and the complexion principle

### Takeaway
Flusser's contrast principle sets outfit contrast to match the wearer's hair/skin contrast. Since StyleVersed does not personalise, it should treat high, medium and low (tonal) contrast as three equally valid style choices the user can pick, never as better or worse. No authority supplies numeric thresholds.

### Cited Findings
- Flusser (secondary): echo the degree of contrast in your hair and skin, especially in garments near the face. High: dark suit, white or very light shirt. Medium: navy blazer + chambray shirt. Low: tonal, and "won't be flattered by a charcoal suit and white shirt". — [The Rake](https://therake.com/default/stories/skintone); [Real Men Real Style](https://www.realmenrealstyle.com/men-color-contrast/)
- OCR of *Dressing the Man* (unverified): the lapel "triangle is emphasized by contrasts between the darker jacket and lighter shirt". — [Scribd scan of Dressing the Man](https://www.scribd.com/doc/306634455/Dressing-the-Man-Alan-Flusser)
- PS published a long-running "Dressing for complexion and skin colour: should you care?" piece, which treats complexion matching as a contested secondary factor (title only seen; content not read). — [PS](https://www.permanentstyle.com/2016/01/dressing-for-complexion-and-skin-colour-should-you-care)
- PS: navy and grey are the standard suit colours because "no other colours can both look smart and flatter a man's skin tone at the same time". — [PS, "Suit Style 5: Selecting colour and pattern" (2018)](https://www.permanentstyle.com/2018/08/suit-style-5-selecting-colour-and-pattern.html)

### Inferences
- **Excluded (personalisation):** "match outfit contrast to your complexion contrast" (Flusser). Reason: StyleVersed has no wearer model. **Adaptation:** expose contrast level as a user-selected style (High, Balanced, Tonal), which is what R2's bands already do. Present them as equal peers, and optionally note "Flusser links this choice to your own colouring" in the explanation text.
- The colour-independent part of Flusser that survives is **the shirt reads lighter than the jacket in tailored outfits** (see section 3, N1). It holds across his high and medium contrast examples. In low contrast it narrows but rarely inverts.
- Suggested numeric bands (product heuristic, keep R2's): High ΔL ≥ 0.35, Balanced 0.15–0.35, Tonal < 0.15 with an internal step ≥ 0.08 between adjacent pieces so tonal does not collapse into one block (Selected Homme's warning; PS's texture caveat).

### Gaps
- No primary Flusser text on the exact contrast tiers. Whether Flusser applies contrast to trousers and shoes or only to the jacket/shirt/tie zone near the face is unconfirmed. The secondary sources suggest the face zone, which matters because StyleVersed has no tie.

---

## 3. Missing rules for a wider catalogue (dress shirts, dress trousers, suits, sport coats, overcoats, shoe types, suede)

### Takeaway
Ten well-sourced rules are missing. The most important are: the shirt is lighter than the jacket in tailoring; an odd jacket must not match its trousers; a business-formal template; tan/light shoes never with dark suits; charcoal and black call for black shoes (English school); suede is one formality step down; temperature tracks formality; intensity harmony; and grey as the universal odd trouser.

### Cited Findings
**N1 · Shirt lighter than jacket/suit (tailored, formality ≥ 4).** Consensus.
- Flusser (OCR, unverified): darker jacket with lighter shirt frames the lapel triangle. — [Scribd](https://www.scribd.com/doc/306634455/Dressing-the-Man-Alan-Flusser)
- GG business attire: the shirt is white or light blue (or a pastel), solids preferred. — [GG, "Business Attire Dress Code Explained"](https://www.gentlemansgazette.com/dress-code-business-attire/)
- Derek Guy: dress shirts are easiest in white or light blue. — [MR PORTER (extract)](https://www.mrporter.com/en-us/journal/fashion/derek-guy-colour-25029222)
- "Your shirt should almost always be lighter than your suit" (xsuit **[retailer/SEO]**). — [xsuit chart](https://xsuit.com/blogs/news/suit-color-combinations-a-complete-matching-chart)
- Numeric: `L(shirt) − L(jacket) ≥ 0.25` when the top is a dress shirt and the layer is a suit jacket or sport coat (heuristic). Dark shirts under tailoring become a one-school exception (Flusser's low-contrast tonal mode) that is never generated in Guided business mode.

**N2 · Business formal template.** Consensus.
- GG: dark suit (navy to charcoal, dark to light grey), white or light blue shirt, black leather dress shoes. — [GG, "Business Attire Dress Code Explained"](https://www.gentlemansgazette.com/dress-code-business-attire/); [GG, "The Dress Code Primer"](https://www.gentlemansgazette.com/the-dress-code-primer/)
- Derek Guy: "a dark worsted suit in a sober color like navy or grey… white dress shirt… leather dress shoes in black, dark brown, or mid-brown… This is the only correct answer". — [Derek Guy on X](https://x.com/dieworkwear/status/1824305040523399595)
- Derek Guy: one "serious" suit in navy, mid-grey or dark grey worsted. — [Derek Guy on X](https://x.com/dieworkwear/status/2105761171966161101)
- Numeric: at formality 5, suit L ≤ 0.45 and in the navy, charcoal or grey families (C ≤ 0.07); shirt from {white, light blue} (L ≥ 0.85, C ≤ 0.04); shoes black (preferred) or dark brown with L ≤ 0.35; smooth leather, no suede.
- Disagreement: GG names black; Guy allows black, dark brown and mid-brown. Label "black or dark brown" as Consensus and mid-brown as One school.

**N3 · Odd jacket ≠ trousers.** Consensus. See R12 findings ([PS 2014](https://www.permanentstyle.com/2014/03/trouser-colours-to-wear-with-odd-jackets.html), [PS 2016](https://www.permanentstyle.com/2016/05/trousers-to-wear-with-grey-jackets-reader-question.html), [Bond Suits](https://www.bondsuits.com/matching-trousers-jacket-james-bond-style/)). The classic: navy blazer + grey (light, mid or dark) or tan/khaki/stone trousers. Navy odd trousers are hard ([PS 2018](https://www.permanentstyle.com/2018/04/filling-the-gaps-six-pairs-of-odd-trousers.html)).

**N4 · Dark jacket over lighter trousers is easier.** One school.
- For: Derek Guy, "Dark top; light bottom. While not a hard rule… buy dark jackets and light pants… Stick to trousers in light grey, mid-gray, and tan, then jackets in brown and navy". — [Derek Guy on X](https://x.com/dieworkwear/status/1776110754514845856)
- Against / nuance: a PS writer: "I never understood the menswear 'rule' that you should wear a darker jacket and lighter trousers"; PS 2025 piece making the case for dark trousers with light tops. — [PS 2016](https://www.permanentstyle.com/2016/05/trousers-to-wear-with-grey-jackets-reader-question.html); [PS 2025](https://www.permanentstyle.com/2025/02/a-contrasting-view-mixing-dark-trousers-and-light-tops.html)
- Numeric: a small bonus when `L(jacket) < L(trousers)` with odd tailoring. No penalty for the reverse.

**N5 · Grey is the universal odd trouser; navy odd trousers are hard.** Consensus (PS; Styleforum thread; Bond Suits). — [PS 2018](https://www.permanentstyle.com/2018/04/filling-the-gaps-six-pairs-of-odd-trousers.html); [Styleforum, "The dreaded odd navy pants"](https://www.styleforum.net/threads/the-dreaded-odd-navy-pants-revisited.349873/page-5). Numeric: in the proposer, weight grey-family trousers up for any odd jacket other than a grey one.

**N6 · No tan or light shoes with dark suits.** Consensus (PS, Guy; see R8). Numeric: if trousers are tailored and L < 0.40, shoe L ≤ 0.40, or ≤ 0.48 for a mid-brown at formality ≤ 4 (one school).

**N7 · Charcoal (and black) → black shoes; brown with mid and light greys.**
- English school (PS): charcoal "demands black calf"; "if it isn't dark grey or black, then go brown". — [PS, "Wear charcoal with black" (2010)](https://www.permanentstyle.com/2010/09/wear-charcoal-with-black.html); [PS, "The rules and how to break them no2"](https://www.permanentstyle.com/2008/09/the-rules-and-how-to-break-them-no2.html)
- GG: dark to mid-brown shoes, including cherry tones, with mid and light grey suits; brown is accepted in town and evening. — [GG, "How to Wear Brown Shoes & Boots"](https://www.gentlemansgazette.com/how-to-wear-brown-shoes-boots-men/)
- Retailers: charcoal → black "to be safe" (Beckett Simonon **[retailer/SEO]**); brown with grey is modern (The Black Tux **[retailer/SEO]**). — [Beckett Simonon](https://beckettsimonon.com/blogs/news/alternatives-to-black-shoes); [The Black Tux](https://theblacktux.com/blogs/style/grey-suit-brown-shoes)
- Labels: brown with mid and light grey is **Consensus**. Black-only with charcoal is **One school (English)**. Numeric: grey trousers with L ≤ 0.40 → bonus for black and penalty for brown at formality ≥ 4 when the "English" style is on; otherwise dark brown is allowed and tagged.

**N8 · Suede is one formality step below smooth calf; dark suede is dressier than light suede.** Consensus among the sources found, which are mostly retailers. PS supports dark brown suede with navy. — [PS 2025](https://www.permanentstyle.com/2025/10/wearing-shoes-a-shade-lighter-than-trousers.html); [menswearr **[retailer/SEO]**](https://www.menswearr.com/en-us/blogs/fashion-guides/a-guide-to-mens-suede-dress-shoes). Numeric: suede = calf formality − 1. Tan or light suede is capped at formality 3. Suede also bridges the formality gap with navy separates (PS), so allow dark suede with navy odd trousers.

**N9 · Outfit temperature tracks formality.** PS position, uncontested in the sources found, so effectively consensus-by-default but single-author. Cooler (navy, grey, darker, paler) reads more formal; warmer (browns, mid-blues) reads more casual. Browns and greens in suits should be greyed and dark enough to look designed for work. — [PS 2018](https://www.permanentstyle.com/2018/04/wearing-warm-and-cold-colours.html); [PS, "Suit Style 5"](https://www.permanentstyle.com/2018/08/suit-style-5-selecting-colour-and-pattern.html). Numeric: extend `formalityBias` so warm hues (h 30–100) with C > 0.06 push −1, and cool or achromatic with L < 0.40 push +1. For brown or green suits at formality ≥ 4: C ≤ 0.06, L ≤ 0.40.

**N10 · Intensity (chroma) harmony.** Consensus between two independent authorities (Derek Guy, GG). See R6. Numeric: chroma spread among chromatic garments ≤ 0.07 is good and > 0.10 is penalised. Neutrals (C < 0.02) are ignored.

**N11 · Overcoat colours.** Navy, dark brown and dark green coats are more flexible than grey (PS). Outerwear in navy, brown or olive (Guy). — [PS, "If you had five coats" (2021)](https://www.permanentstyle.com/2021/12/if-you-only-had-five-coats-a-capsule-collection.html); [MR PORTER (extract)](https://www.mrporter.com/en-us/journal/fashion/derek-guy-colour-25029222). Numeric: the overcoat palette is limited to those families plus camel and charcoal (camel and charcoal are my inference from standard ranges, not sourced). Overcoats are exempt from R12's odd-jacket contrast, because a coat over a suit is a separate plane by convention (inference).

### Inferences
- N1, N2, N3, N6 and N10 are the strongest additions and map cleanly to garment type, formality and colour.
- N7 needs a new style toggle (English / Continental-US), like the existing temperature toggle. That is a cleaner home for the "no brown in town" debate than R9.
- Black suits and black tailored trousers: Guy calls black/charcoal trousers hard in classic tailoring. A black suit is outside the business-formal template (N2 lists navy and greys). Suggest keeping black suits out of Guided business outfits (inference, one school).

### Gaps
- No authoritative source found on sport coat colours beyond the PS and Guy defaults (navy, brown, olive, grey); none on boots (Chelsea, chukka) colour rules beyond suede formality; none on white or ecru dress trousers.
- Overcoat-over-suit colour relationships (darker or lighter than the suit) were not found in any source.

---

## 4. Colour count, accents, statement piece, saturation

### Takeaway
Authorities do not count colours. They argue through muted palettes and intensity harmony. "One statement piece", "max three colours" and 60/30/10 come from lifestyle and retail sources or interior design, so they belong in the product-heuristic tier.

### Cited Findings
- Intensity harmony beats hue rules (Guy; GG). — [MR PORTER (extract)](https://www.mrporter.com/en-us/journal/fashion/derek-guy-colour-25029222); [GG](https://www.gentlemansgazette.com/11-bad-mens-style-rules-to-ignore/)
- PS wardrobe principle: muted, tonal colours. — [PS 2020](https://www.permanentstyle.com/2020/12/the-cold-colour-capsule.html)
- "Let one colour predominate" rather than a 50/50 split (MR PORTER, extract). — [MR PORTER](https://www.mrporter.com/en-us/journal/fashion/how-to-wear-bold-colour-770058)
- "Three colours maximum" for black + navy outfits (Stitch Fix **[retailer/SEO]**). — [Stitch Fix](https://www.stitchfix.com/men/blog/ask-a-stylist/wear-navy-and-black-together/)
- 60/30/10 originates in interior decorating; no menswear authority found. — [Livingetc](https://www.livingetc.com/advice/is-the-60-30-10-rule-outdated); [TheVOU **[retailer/SEO]**](https://thevou.com/blog/golden-rule-of-colour-men/)

### Inferences
- Keep "≤ 1 accent" and "≤ 2 chromatic non-neutral garments" as product heuristics, justified by intensity harmony plus "let one colour predominate".
- Replace R6(d) "accent C > 0.14 on the largest garment" with N10's chroma-spread check. It is better sourced and also catches a saturated piece beside dull neutrals.

### Gaps
- No authoritative numeric limit on colour count was found.

---

## 5. Tonal, double denim, black + brown, navy + black, grey + brown, warm/cool

### Takeaway
Most "forbidden pairings" are rejected by the stronger sources. Black + brown is allowed if intensity and formality match (GG). Navy + black is fine as a cultural code (Guy). Grey + brown is accepted, except brown with charcoal in the English school (PS). Warm/cool crossings are positive (PS). Tonal and double denim are endorsed by PS.

### Cited Findings
- Navy + black: Guy rejects "never navy with black" as a blanket rule and cites the London business uniform (navy suit, black oxfords). — [Derek Guy on X](https://x.com/dieworkwear/status/1774922865235918942); [Derek Guy on X](https://x.com/dieworkwear/status/1950404523106959480)
- Navy + black in garments (not shoes): the key is clear separation, with the navy unmistakably blue and the shades not too close (Stitch Fix, Aquila **[retailer/SEO]**). MR PORTER has a "What's the rule on navy and black?" column (content not read). — [Stitch Fix](https://www.stitchfix.com/men/blog/ask-a-stylist/wear-navy-and-black-together/); [Aquila](https://www.aquila.com.au/style-guide/brown-navy-black-together); [MR PORTER](https://www.mrporter.com/en-no/journal/fashion/you-asked-whats-the-rule-on-navy-and-black-539166)
- Black + brown: allowed with matching intensity and formality (GG); hard (Gentleman's Journal); the real issue is sheen in leather (Hoerner **[retailer/SEO]**). — [GG](https://www.gentlemansgazette.com/11-bad-mens-style-rules-to-ignore/); [Gentleman's Journal](https://www.thegentlemansjournal.com/article/unwritten-rules-menswear/); [Hoerner & Co.](https://www.hoernerco.com/guides/brown-and-black-together)
- Grey + brown: see N7.
- Warm/cool: see R3.
- Tonal and double denim: see R4 and R5.

### Inferences
- **Navy + black garments:** One school. Numeric: allow when both are present and `ΔL ≥ 0.10` *or* navy C ≥ 0.05 (clearly blue). With library navy (0.29, 0.06) and black (0.18, 0.004), ΔL is 0.11, so it passes. Ink (0.22, 0.035) with black fails. That matches the "shades too close" warning (heuristic).
- **Black + brown garments:** One school. Numeric: allow when the chroma difference is ≤ 0.07 and the formality ranges overlap. Otherwise give a soft penalty.

### Gaps
- No primary PS or Flusser text on navy + black garments. Sheen and material are outside the colour model.

---

## 6. Seasonality and fabric weight

### Takeaway
Seasonality is expressible only if the app adds a season or time-of-day context. The sourced items are: light grey suits for daytime (Guy); pale summer trousers can take lighter tan shoes (PS 2018 and 2025 exception, xsuit); and light-on-light denim in summer (PS).

### Cited Findings
- Derek Guy: light grey suits only for morning or afternoon; darker colours look better at night. — [Derek Guy on X](https://x.com/dieworkwear/status/1852885518197129673)
- Summer exception for tan shoes with pale trousers. — [PS 2018](https://www.permanentstyle.com/2018/12/the-rules-and-how-to-break-them-8-tan-shoes-with-pale-trousers.html); [xsuit **[retailer/SEO]**](https://xsuit.com/blogs/news/brown-vs-black-shoes-with-a-suit-the-rule-everyone-gets-wrong)
- Light-blue double denim for summer. — [PS 2025](https://www.permanentstyle.com/2025/05/my-favourite-way-to-wear-a-denim-jacket.html)

### Inferences
- Without a season input, keep the pale-trouser shoe exception gated on trouser L ≥ 0.75 alone (R8 refinement). Record "light colours in summer, dark at night" as **excluded until a context input exists**.

### Gaps
- No authoritative source mapping fabric weight to colour numerically.

---

## 7. Excluded rules (record in styling-rules.md)

### Takeaway
Exclude complexion-based contrast (Flusser), skin-tone flattery, time of day, sheen and texture, and pattern-based differentiation, because StyleVersed models only garment type, formality and solid colour.

### Cited Findings
- Complexion contrast (Flusser, secondary). — [The Rake](https://therake.com/default/stories/skintone)
- Skin-tone flattery as a reason for navy and grey suits. — [PS, "Suit Style 5"](https://www.permanentstyle.com/2018/08/suit-style-5-selecting-colour-and-pattern.html)
- Time of day (light grey only by day). — [Derek Guy on X](https://x.com/dieworkwear/status/1852885518197129673)
- Leather sheen. — [Hoerner & Co. **[retailer/SEO]**](https://www.hoernerco.com/guides/brown-and-black-together)
- Texture or pattern to separate same-colour odd pieces. — [PS 2016](https://www.permanentstyle.com/2016/05/trousers-to-wear-with-grey-jackets-reader-question.html)

### Inferences
- Each exclusion has a colour-only proxy: complexion becomes a user-chosen contrast level; texture becomes a larger ΔL requirement; sheen becomes suede/calf as a material flag (already proposed in N8).

### Gaps
- None beyond those noted above.
