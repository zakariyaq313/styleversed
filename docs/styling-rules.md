# Styling rules (the engine's source of truth)

Rewritten 2026-12-08 from `docs/reports/Menswear catalogue and pairing rules.md`, with owner decisions D1–D16 (see `docs/decisions.md`).

Menswear colour "rules" are **conventions, not science**. The strongest sources explain them mainly through **formality codes** (black shoes read business, brown reads country, warm colours read relaxed) and **intensity harmony** (pieces of similar saturation sit well together), with hue relationships a distant third. Every rule below carries a label:

- **Consensus:** two or more independent reputable sources agree.
- **One school:** a named source or camp holds it and others dispute it. The engine exposes it as a style option, a tag or a score, never as truth.
- **Heuristic:** a number or threshold *we* chose to turn a convention into code. It is ours, not a source's.

**Rules for agents**
- Don't add, remove or reword a rule unless it is backed by a source in the Sources list.
- Thresholds may be tuned, but only together with the golden fixtures and ranking tests at the end of this file.
- Sources marked *(excerpt)* were read only as search-engine extracts, because the site blocked automated reads. Their wording is unverified until someone reads the page in a browser. Don't quote them in UI copy until then.

## Terms

| Term | Meaning |
|---|---|
| L, C, h | OKLCH lightness (0–1), chroma and hue of a library colour |
| ΔL | Absolute difference in L |
| ΔE | `deltaEOK`, the distance in OKLab |
| Chromatic | C ≥ 0.02. Anything less is achromatic (white, the greys, black). |
| Hue family | Chromatic colours whose hues are within 25° of each other. All achromatic colours form one family. |
| Clothing | The filled top, bottom and layer slots. A suit fills two slots and counts twice. Footwear is not clothing. |
| Dark tailoring | `wool-trousers` or `suit` in a colour with L < 0.40 |
| Brown shoe | Footwear in tan, snuff, saddle, tobacco, chocolate or espresso |
| Dark brown | Chocolate or espresso |
| Gate | The find and whole-outfit paths never suggest an outfit that fails it. The check path reports it, with a fix. |
| Score | Adds to or subtracts from the outfit's score (weights below) |

Every threshold was re-tuned on 2026-12-08 against the then 48-colour library. Mid Blue and Red (added 2026-12-10, D23–D24) are accents and change no threshold's checked pairs. The values each threshold was checked against are noted with it.

---

## R1 · Neutral anchoring: Consensus core, heuristic counts
Neutrals carry an outfit; colour goes on fewer, smaller pieces. Menswear neutrals include navy, grey, brown, khaki and olive as well as black and white. Let one colour predominate.
Sources: Real Men Real Style; Derek Guy (MR PORTER *(excerpt)*); Permanent Style 2018 *(excerpt)*; MR PORTER bold colour *(excerpt)*.
**Engine:**
- **Gate:** at most one `accent` among clothing.
- **Gate:** at least *n − 1* of the *n* clothing slots are `neutral`. Pastels (`soft-accent`: pale pink, lavender) count as neither a neutral nor the accent (D1), so "pale pink shirt + grey trousers" passes.
- **Score:** an accent on the largest-area slot (the bottom, or the layer when present) is penalised unless it is a dark accent (`DARK_ACCENTS`).
- *Re-tuned:* the old count was "at least 2 neutrals", which failed every accent shirt worn with neutral trousers, including the owner's coral-shirt example.
- The 60/30/10 proportion was removed (D14). It comes from interior decorating (Livingetc), not menswear.

## R2 · Lightness contrast: One school; High, Balanced and Soft are peers
Pairing a light piece with a dark one reads crisp; low contrast reads soft. Sources treat this as taste (and, for Flusser, complexion), not quality.
Sources: Effortless Gent; Flusser, *Dressing the Man* pp. 20–33 (an outfit's contrast should follow the wearer's own skin and hair; neither level is better in itself); Permanent Style 2025 *(excerpt)*.
**Engine (heuristic):** classify the top against the bottom by ΔL:
- `ΔL ≥ 0.30` → **High contrast**
- `0.15 ≤ ΔL < 0.30` → **Balanced**
- `ΔL < 0.15` → **Soft**. A Soft outfit is named *Tonal* only when R4 holds.
- **Score:** a Soft pair with `ΔE < 0.08` is penalised, because the pieces blur into one block. Checked against: ecru/stone 0.052 and navy/indigo 0.049 are penalised; pale pink/light grey 0.091 and coral/sand 0.127 pass.
- *Re-tuned:* the old rule allowed `ΔL < 0.15` only as Tonal, which rejected coral shirt + sand trousers (ΔL 0.079, but clearly different colours).

## R3 · Temperature: formality signal by default; matching is opt-in
Permanent Style treats outfit temperature as a formality signal, not a clash. Navy with brown shoes is accepted by Derek Guy and many others. "Match undertones" rests on one retailer blog.
Sources: Permanent Style 2018 *(excerpt)*; Derek Guy on X; The VOU (match undertones; retailer).
**Engine:**
- Default: no temperature rule. Temperature feeds R7 through N9.
- **Option, Temperature-matched** (off by default; labelled *weakly sourced*): penalise two chromatic accents of opposite temperature, and any warm/cool crossing where neither side is neutral.

## R4 · Tonal dressing: Consensus that it is legitimate; one school on beginners
Permanent Style publishes tonal outfit studies, and Flusser prescribes tonal dressing for low-contrast colouring. Some guides call it advanced. Solid colours can't show the texture tonal outfits rely on, so a clear lightness step matters more.
Sources: Permanent Style *(excerpt)*; Flusser pp. 21, 28 (a softer, monotoned palette for muted colouring) and p. 259 (three separates in one colour family is the most fashion-forward of his three ways to combine them); Effortless Gent; Selected Homme (warns of flat blocks).
**Engine (heuristic):** an outfit is **Tonal** when all its clothing sits in one hue family (all-achromatic counts as one, *Tonal Grey*) and spans `ΔL ≥ 0.25` from lightest to darkest. Tonal is an equal peer of the other strategies (D9). Within one strategy, ties prefer non-tonal.

## R5 · Denim: Consensus as a neutral; double denim is endorsed by one strong school
Denim behaves like a neutral. Permanent Style has a dedicated double-denim guide and wears light-on-light denim; others say avoid it.
Sources: Sartorial Lab; FashionBeans; Permanent Style 2024 and 2025 *(excerpt)*; Ape to Gentleman (against, with stonewash).
**Engine:**
- Role `denim` counts as neutral for R1.
- **Gate:** two different clothing pieces in denim colours need `ΔL ≥ 0.15` between them; the outfit is tagged **Double denim**. Checked against: light wash/mid wash 0.192 and mid wash/indigo 0.164 pass; mid wash/dark wash 0.108 fails.
- *Re-tuned* from 0.20, which failed mid wash over indigo, one library step apart.

## R6 · Hue and intensity: Consensus on muting; the list is heuristic
Colour-wheel schemes work in menswear only when muted (navy + brown, grey + burgundy).
Sources: Westwood Hart; Real Men Real Style.
**Engine:**
- **Gate:** three chromatic accents (b).
- **Gate:** two accents (c). This is the same as R1's gate.
- **Score:** two chromatic clothing garments of complementary hue (Δh 150–210°) at similar area (a), when at least one of them is not a neutral. Muted pairs that happen to sit opposite (light blue with khaki, navy with brown) are exactly what the sources endorse, so they pass.
- The old clause (d), "accent with C > 0.14 on the largest garment", is replaced by N10.

## R7 · Formality: Consensus on the order; heuristic numbers
Shoe formality runs black > dark brown > cordovan > … > tan, and calf > suede > canvas. The order of garments (suit > sport coat > odd jacket; Oxford > Derby > loafer > sneaker) is consensus. Navy suits take black Oxfords because that was the uniform of London businessmen.
Sources: Bespoke Unit; Art of Manliness; Put This On; Gentleman's Gazette; Derek Guy on X.
**Engine:**
- Each garment's range comes from `garments.ts`. A colour outside `peakColors` tops out at `max − 1`.
- Flusser confirms the orders the ranges encode: the Oxford above the open-laced Derby, "a step down in dressiness" (p. 195); the wing-tip slightly below the plain cap-toe (p. 194); the monk strap between a slip-on and a lace-up (p. 198). Odd trousers run grey worsted, then tan ("a slight drop in relative dressiness"), then corduroy and olive chinos, then jeans (p. 114). Dark trousers dress a blazer up (p. 110). Shirt colours run white, blue, pink, yellow or gold, tan, green (p. 137).
- **Gate (`formality-gap`):** every pair of pieces must have overlapping ranges, or ranges one level apart. Two or more levels apart is blocked. *Owner decision 2026-12-09:* one level of give, so an ecru tee with indigo jeans and espresso loafers is allowed.
- Outfit formality = the median of each piece's level nearest the occasion's target (with no target, nearest the median of the pieces' midpoints). Gates, and the level conditions of score terms ("at level 5"), read this *base* level. The occasion score term reads it *nudged* by half the mean `formalityBias` (±0.5 at most), clamped to 1–5.
- **Score (shoe colour):** the consensus order black > dark brown > cordovan > … > tan also holds for colour. At base level 4 and above, the lightest browns (tan, snuff, saddle) lose a point. Flusser p. 190 quotes *Apparel Arts* (1936): with a dark blue suit, dark brown is "correct and satisfactory" and "light tan shoes are not considered appropriate".
- The event's occasion (below) gates and scores against it.

## R8 · Darker trousers → darker shoes: Consensus
Shoes "should be darker than the trousers really". Choose brown shoes darker than the suit. Tan or caramel with beige and khaki.
Sources: Permanent Style 2011 *(excerpt)*; Gentleman's Gazette; Ape to Gentleman.
**Engine (score; the hard case is N6):**
- Penalise `L(shoe) − L(bottom) > 0.13`, growing with the excess. Sneakers in white, ecru or light grey are exempt (casual exception).
- Checked against: navy/chocolate 0.107 and navy/oxblood 0.128 pass; charcoal/saddle 0.135 is penalised.
- *Re-tuned* from 0.10, which failed navy + chocolate, a canon pairing.
- **One school** (Permanent Style 2025 *(excerpt)*): with pale trousers, shoes a shade lighter than the trousers are fine. That is already covered, since nothing in the library is lighter than cream.

## R9 · Black trousers and black suits
- **Consensus:** no brown shoes with a black suit or black tailored trousers. (Gentleman's Gazette; Ape to Gentleman.) **Gate.**
- **One school:** dark brown with black *casual* trousers or jeans. (Gentleman's Gazette allows it; Gentleman's Journal doesn't.) Allowed and tagged.
- Oxblood with black is soft-penalised ("too severe", Ape to Gentleman; D4).

## R10 · Khaki, stone and olive with black shoes: a formality mismatch (one school, medium weight)
No authority calls it a colour clash. Black shoes read business; khaki, stone and olive read country or casual. Ape to Gentleman calls black with beige chinos "too much of a contrast"; Gentleman's Gazette bans black shoes from smart casual as "too formal". Flusser (p. 274) keeps dress-down leather "in the warmer, earthier brown family": black with chinos "would not be the debonair dresser's choice", though with flat-front khakis it reads "more modernist". So it stays a penalty, not a gate.
**Engine:** score penalty (medium) for black smooth leather with a bottom in khaki, stone, sand, olive or moss.

## R11 · Navy is the most flexible colour: Consensus, with one-school edges
- **Consensus:** navy takes black and dark brown. (Permanent Style; Derek Guy; Sartoro; Julius Marlow; Flusser p. 190: black is "de rigueur" with dark suits, "dark brown offers equal refinement, if not superior style".)
- **One school:** mid brown (tobacco) with navy.
- **One school:** oxblood with navy and with indigo denim (Ape to Gentleman: "excellent, go-to"; Gentleman's Gazette "cordovan"). Small bonus with navy; with indigo jeans it is canon. It is soft-penalised with light grey (Ape to Gentleman; Bespoke Unit disagrees).
- **Avoid:** tan with a navy suit; it "has never been considered traditional or in good taste" (Derek Guy). Enforced by N6.
- The "oxblood bridge" and the *Navy Bridge* strategy are dropped (D4): no authority supports them.
- **Navy at level 5 (D16):** black ≈ dark brown, broken by the shoe-school option; oxblood next; saddle last.
- **Navy below level 5:** dark brown first, then oxblood, then black (ranking test 5). Navy with black counts as canon only at level 5 or under the English school.

## R12 · Layer separation: Consensus core
Navy odd trousers "too easily look like one half of a suit"; "make it obvious that top and bottom are separated".
Sources: Permanent Style 2014 *(excerpt)*; Gentleman's Gazette (Spezzato).
**Engine (score):**
- The layer reads as its own plane: `ΔL(layer, top) ≥ 0.12`. Otherwise the outfit is penalised, unless it is Tonal (R4).
- The odd-jacket and trouser relationship is N3. With the suit now a single garment, no "suit-like near match" ever passes for odd pieces.

## R13 · Accent on the layer: Heuristic
Outerwear defaults are neutral (navy, brown, olive; Permanent Style's coat capsule *(excerpt)*), and a layer is visually large.
**Engine (score):** an accent may sit on the layer only if top and bottom are neutral or soft-accent.

## R14 · Garment vetoes and the high-low whitelist: Heuristic, with sourced entries
Garment-combination vetoes live in `src/data/garments.ts` (`VETOES`), each with its own label:
- tailored jacket + athletic piece (consensus: Gentleman's Gazette)
- dress shoe + sweatpants
- suit + canvas sneaker (consensus: Gentleman's Gazette, The Rake)
- suit + leather sneaker (one school; D10)
- Oxford + jeans (one school)
- Oxford + shorts
- Derby + shorts (one school: Real Men Real Style, "dress shoes are considered too formal to pair with shorts"; loafers are endorsed with shorts by it and Art of Manliness; owner decision 2026-12-13)
- tailored jacket (structured or soft blazer) + shorts (one school: Art of Manliness, "Never wear shorts anywhere a jacket or blazer is expected", and Dappered; Bruce Pask in InsideHook disagrees for linen, seersucker and madras jackets, which the catalogue doesn't have; owner decision 2026-12-13). Notes: `docs/research_notes/Shorts with tailoring/notes.md`.
- overcoat over full athleisure
- the three-way spread

They are gates. The **high-low** whitelist (unstructured blazer + jeans or chinos + leather sneaker) gets the canon bonus.

---

## N1 · Shirt lighter than jacket in tailoring: Consensus
Sources: Gentleman's Gazette (business attire); Derek Guy. Flusser isn't cited: his examples put lighter shirts under darker suits (pp. 26–29), but he presents shirt–jacket contrast as a matter of the wearer's colouring, not as a rule.
**Engine (score, formality ≥ 4):** `L(top) − L(layer) ≥ 0.20` when the layer is tailored. Checked against: light blue/camel 0.232 passes; sky blue/mid grey 0.189 and pale pink/light grey 0.082 are penalised. *Re-tuned* from 0.25, which failed light blue under camel. Two limits (2026-12-20, D59): it judges shirts, not sweaters, since the sources are about shirts; and a white shirt always passes, because no shirt is lighter and white is the standard shirt under a light suit *(Suitsupply; Proper Cloth)*.

## N2 · The business-formal template: Consensus (black or dark brown shoes); one school (mid brown)
At level 5: a navy, charcoal or mid-grey suit, a white or light-blue shirt, and black or dark-brown smooth shoes. Derek Guy: "This is the only correct answer".
Sources: Gentleman's Gazette (dress code primer); Derek Guy on X; Flusser p. 93 (navy and grey, "from midnight to slate blue, from dark charcoal to light gray", as the business basics; navy "more ceremonial than charcoal").
**Engine:** at level 5, outfits matching the template get the canon bonus. Pale pink and cream shirts are allowed (`peakColors`) but don't get the bonus.

## N3 · An odd jacket must not match its trousers: Consensus
Sources: Permanent Style 2014 and 2016 *(excerpt)*; Gentleman's Gazette (Spezzato); Bond Suits; Flusser p. 114 ("marrying the pants color to an exact match found in the jacket" leads to "the less sophisticated" choice).
**Engine (score):**
- A non-suit tailored layer and the bottom need `ΔL ≥ 0.12` or different hue families.
- In the same hue family they need `ΔL ≥ 0.20`.
- Checked against: navy jacket/charcoal trousers pass (different families); camel/khaki (0.096, same family) is penalised.

## N4 · A dark jacket over lighter trousers is easier: One school
Derek Guy is for it; Permanent Style 2025 *(excerpt)* argues the reverse works too. Flusser speaks to formality, not to whether it works: darker trousers make a jacket look dressier (pp. 110, 260). That belongs to N9, so N4 is unchanged.
**Engine:** a small bonus when `L(layer) < L(bottom)`. No penalty for the reverse.

## N5 · Grey is the universal odd trouser: Consensus, with a conflict
Permanent Style ranks mid grey, light grey and charcoal first *(excerpt)*; an older Permanent Style ranking put cream first. Flusser sides with grey: the medium-grey trouser is "the blue blazer of odd dress slacks", the companion for any sport coat, with tan as the first alternative (pp. 113–114).
**Engine:** a versatility bonus for grey trousers under a non-grey odd jacket. Cream and khaki each get half of it: cream after the older Permanent Style ranking, khaki as Flusser's tan (owner decision 2026-12-10). Shorts and joggers don't count as trousers (owner decision 2026-12-13).

## N6 · No tan or light shoes with dark tailoring: Consensus
"Tan shoes look cheap with dark suits" (Permanent Style); "tan should be avoided at all costs" with a navy suit (MR PORTER *(excerpt)*); Derek Guy; Flusser p. 190 (light tan "not considered appropriate" with a dark blue suit, after *Apparel Arts*).
**Engine (gate):** with dark tailoring (L < 0.40), a dress shoe needs `L ≤ 0.42`. When the outfit's base level is 4 or below, mid brown up to `L ≤ 0.48` is allowed as one school. Sneakers are left to the vetoes and D10 scores.
- Checked against: navy + chocolate (0.395) and navy + oxblood (0.416) pass; tobacco (0.468) passes only at ≤ 4; saddle (0.522) and tan (0.592) always fail.

## N7 · Charcoal and black take black shoes: One school (English); brown with mid and light grey is consensus
Permanent Style: charcoal "demands black calf" *(excerpt)*. Gentleman's Gazette accepts dark brown "with reddish or burgundy undertones" with charcoal.
Flusser treats dark brown as black's equal with navy and charcoal suits: the smart set's "partiality for walnut-toned lace-ups over black" with them (p. 97), and "dark brown offers equal refinement, if not superior style" (p. 190). That supports brown with charcoal. With navy he also calls black "de rigueur", so he doesn't back penalising navy with black at level 5; the order there stays the shoe-school option's.
**Engine:** the **shoe-school option** (D2):
- **Continental** (default):
  - charcoal: black ≈ dark brown;
  - navy at level 5: dark brown first.
- **English:**
  - charcoal and navy, at any level: black first, brown penalised.
- Either way, mid and light grey take brown first (consensus).

## N8 · Suede sits below smooth calf: Consensus (mostly retailer, plus Bespoke Unit)
Suede is "inherently more casual" (Bespoke Unit). A dark suede chukka suits business casual.
**Engine:** encoded in data. The suede garments top out at 4, and only dark suede (L < 0.50) reaches 4 (`peakColors`). Light suede caps at 3.

## N9 · Outfit temperature tracks formality: single author (Permanent Style *(excerpt)*), uncontested
Warm and chromatic colours read relaxed; dark, cool colours read formal. Flusser confirms the dark half: darker trousers dress a jacket up (pp. 110, 260), and tan trousers sit a step below grey (p. 114).
**Engine:** encoded in `formalityBias` (+1 for dark, low-chroma suiting colours; −1 for colours sources place in casual garments). Used by R7.

## N10 · Intensity harmony: Consensus (Derek Guy and Gentleman's Gazette, independently)
"When everything has a similar intensity, the colours feel right with each other, even if they contrast." Black and brown work when they "harmonize in terms of intensity and formality".
**Engine (score):** the chroma spread among chromatic clothing garments: ≤ 0.07 earns a bonus; > 0.10 is penalised. It needs two chromatic garments; with one, there is no spread to judge.

---

## Gates beyond `VETOES`
Implemented in `src/engine/gates.ts`; each `VETOES` entry is the gate `veto:<id>`.
| id | Fires on | Label |
|---|---|---|
| `brown-with-black-tailoring` | black suit or black wool trousers + brown shoe | Consensus (R9) |
| `light-shoe-dark-tailoring` | N6 | Consensus |
| `two-accents` | R1, R6c | Heuristic |
| `three-accents` | three accent or soft-accent clothing slots (R6b) | Heuristic |
| `double-denim-gap` | R5 | Heuristic |
| `formality-gap` | R7: two pieces two or more levels apart | Heuristic |
| `outside-event` | R7: a piece whose range doesn't reach the occasion's window | Heuristic |
| `too-few-neutrals` | R1 | Heuristic |

## Contested pairings (D10)
- **Suit + leather sneaker:** never suggested (veto); the check path names both schools.
- **Structured sport coat + sneaker:** score penalty. Gentleman's Gazette allows dress sneakers only with an unstructured jacket.
- **Pique polo under a blazer:** score penalty. Gentleman's Gazette bans it; Men's Wearhouse allows a knit polo.
- **Black shoes at smart casual (level 3):** soft penalty (Gentleman's Gazette, one school).

## Style options
| Option | Values | Default | Affects |
|---|---|---|---|
| Shoe school | Continental, English | Continental | N7, R11 navy at level 5 |
| Temperature-matched | off, on | off | R3 (labelled *weakly sourced*) |

---

## Occasion
Each event the user picks maps to an occasion, and each occasion to a formality level. The middle of the scale is genuinely fuzzy: Wikipedia calls smart casual "ambiguously defined", and Emily Post calls business casual "pretty ambiguous" *(excerpt)*. So each occasion accepts a window.

| Occasion | Target | Accepts | Notes |
|---|---|---|---|
| Lounge | 1 | 1–2 | No dress shoes (veto) |
| Casual | 2 | 1–3 | White sneakers rank high; loafers allowed at the top edge |
| Smart casual | 3 | 2–4 | Jeans allowed but rank below chinos; black leather shoes soft-penalised |
| Business casual | 4 | 3–5 | No tees, sneakers or shorts; dark jeans only as a low-ranked fringe; a full suit ranks below separates (YouGov: 59% say a suit and tie isn't smart casual) |
| Business formal | 5 | 4–5 | Suit in navy, charcoal or mid grey; white or light-blue shirt first; black or dark-brown smooth shoes; no saddle with charcoal |
| Any | — | 1–5 | No occasion term; the outfit is ranked on everything else |

**Events** (from the approved design; product mapping, not sourced):

| Group | Event | Occasion |
|---|---|---|
| Work | Everyday office | Business casual |
| Work | Client meeting | Business formal |
| Work | Job interview | Business formal |
| Work | Relaxed workplace | Smart casual |
| Social | Wedding guest | Business formal |
| Social | Evening party | Business casual |
| Social | Dinner out | Smart casual |
| Social | Meeting friends | Smart casual |
| Everyday | Family gathering | Casual |
| Everyday | Weekend out | Casual |
| Everyday | Travel day | Casual |
| Everyday | At home | Lounge |
| Or | No particular event | Any |

- **A wedding accepts 3–5** (D42), though its target stays 5: linen trousers and a blazer with separate trousers become possible, and a suit still leads.
- **Gate (`outside-event`):** every piece's range reaches into the window. Step 3 flags pieces that don't.
- **Score:** distance from the target (weight below).
- YouGov's smart-casual polling: chinos 95%, button-up shirt 92%, loafers 90%, jeans 74%, plain tee 53%, trainers 51%, suit and tie 38%. It informs the Smart casual notes.
- Cocktail, black tie and white tie are above 5 and out of scope.

---

## Events
Two events at the same formality can want different clothes: an interview and a wedding, or dinner and a weekend out. So each event leans towards some garments and away from others (D41). The occasion's levels stay as gates; the leans only rank, apart from ✗.

**Heuristic throughout.** The table is the synthesis in `docs/reports/Menswear events weather and looks.md`, whose sources are named per event below. Surveys fix the two ends: 3% of US workers wear a suit to work (Gallup 2023) and 8% of British men do (YouGov 2023), while 87% of Americans take their shoes off at home (YouGov 2018). The rest is advice, so ranking tests hold the effect in place, not the numbers.

| Garment | office | client | interview | creative | wedding | party | dinner | friends | family | weekend | travel | home |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none (no jacket) | + | − | − | ++ | ✗ | ○ | ++ | ++ | + | ++ | − | ++ |
| suit | − | ++ | ++ | ✗ | ++ | ○ | − | ✗ | ✗w | ✗w | ✗w | ✗w |
| sport-coat | + | ++ | + | − | ○ | ++ | ○ | − | − | − | − | ✗w |
| unstructured-blazer | + | ++ | ○ | ○ | ○ | ++ | ++ | ○ | ○ | − | ○ | ✗w |
| chore-jacket | ○ | ✗w | ✗w | ++ | ✗ | − | ○ | + | + | + | + | − |
| denim-jacket | ✗w | ✗w | ✗w | + | ✗w | ✗w | ○ | + | ○ | + | + | ✗ |
| bomber | ✗w | ✗w | ✗w | ○ | ✗w | ✗w | ○ | + | ○ | + | ++ | ✗ |
| overcoat | W | W | W | W | W | W | W | W | W | W | W | ✗w |
| crew-tee | ✗w | ✗w | ✗w | ++ | ✗w | ✗w | − | ++ | ○ | ++ | ++ | ++ |
| sweatshirt | ✗w | ✗w | ✗w | ○ | ✗w | ✗w | − | ○ | − | ++ | + | ++ |
| polo | + | ✗w | ✗w | + | − | − | ○ | + | + | + | + | ○ |
| ocbd | ++ | + | ○ | + | − | + | ++ | + | ++ | ○ | ○ | ○ |
| dress-shirt | + | ++ | ++ | − | ++ | ○ | ○ | − | − | ✗ | − | ✗w |
| crew-knit | ++ | + | − | ++ | − | ++ | ++ | + | ++ | ○ | + | ○ |
| sweatpants | ✗w | ✗w | ✗w | ✗w | ✗w | ✗w | ✗w | ✗w | − | ○ | ○ | ++ |
| shorts | ✗w | ✗w | ✗w | − | ✗w | ✗w | − | ○ | ○ | + | − | + |
| jeans | ○ | ✗w | ✗w | ++ | ✗ | − | + | ++ | ○ | ++ | + | ○ |
| chinos | ++ | + | ○ | ++ | ○ | + | ++ | + | ++ | + | + | ○ |
| linen-trousers | ○ | ✗w | ✗w | ○ | ○ | − | ○ | ○ | ○ | ○ | − | − |
| wool-trousers | ++ | ++ | ++ | − | ○ | ++ | ○ | − | ○ | − | − | ✗w |
| oxford | ○ | ++ | ++ | ✗ | ++ | + | − | − | ✗w | ✗w | ✗w | ✗w |
| derby | + | ++ | + | ○ | + | + | + | ○ | ○ | − | − | ✗w |
| penny-loafer | + | + | ○ | ○ | + | ++ | ++ | ○ | + | ○ | + | ✗w |
| chelsea-boot | + | ○ | − | + | − | ++ | + | ++ | + | ○ | + | ✗w |
| suede-loafer | + | ○ | − | + | ○ | ++ | ++ | ○ | + | + | + | ○ |
| suede-chelsea | ○ | ○ | − | + | − | ○ | + | ++ | + | + | + | ✗ |
| chukka | + | ○ | − | + | − | ○ | + | + | + | + | ○ | ✗ |
| leather-sneaker | + | ✗w | ✗w | ++ | ✗ | − | ○ | ++ | + | ++ | ++ | ○ |
| canvas-sneaker | ✗w | ✗w | ✗w | ++ | ✗w | ✗w | − | + | − | + | ○ | ○ |
| running-sneaker | ✗w | ✗w | ✗w | − | ✗w | ✗w | ✗ | ✗ | − | + | + | ○ |

- **++** leads, **+** leans in, **○** neutral, **−** leans out. **✗** is never suggested there; one the visitor owns is scored and Check mentions it. **✗w** is already outside the event's formality window. **W** follows the weather ("Weather", below) and is neutral otherwise.
- **A suit counts twice,** since it fills the jacket and the trousers; otherwise separates would always collect one lean more.
- **A classic pair counts only where its garments belong:** the event leans towards each of them (+ or ++). Neutral isn't enough (D58): a soft blazer is neutral among friends, and would still bring the navy-blazer pairs to the top. The same goes for the jacket in N4 and N5.
- **A mild lean only ranks.** It is never the evidence for a pick, and Check never holds it against an outfit; only ✗ is mentioned.
- **No jacket** is never suggested at a wedding, unless the visitor asks for it.
- "No particular event" has no leans.

**Colours per event** (heuristic, from the same report's colour table). What an event leans towards depends on the piece, so each row says which: *clothing* is everything but the shoes; *layers* are all jackets and coats; *jackets* are the tailored ones, suits included.

| Event | Mark | Pieces | Colours |
|---|---|---|---|
| office | + | clothing | navy, charcoal, mid-grey, light-grey, optic-white, light-blue, chambray, ecru, cream, stone, khaki, olive, tobacco, chocolate, camel |
| office | + | sweaters | burgundy, forest |
| office | − | layers | red, coral |
| office | − | bottoms | red, coral |
| office | − | suits | stone, sand |
| client | + | clothing | navy, charcoal, mid-grey, optic-white, light-blue, chocolate, tobacco, olive, forest, burgundy, camel |
| interview | + | clothing | navy, charcoal, mid-grey, light-grey, optic-white, light-blue, sky-blue |
| interview | + | shoes | black, espresso, chocolate |
| interview | − | clothing | red, coral, salmon, mustard, lavender, teal, cornflower, pale-pink |
| interview | − | suits | stone, sand |
| creative | + | clothing | navy, olive, khaki, stone, ecru, light-wash, mid-wash, dark-wash, indigo-rinse, washed-black, light-grey, mid-grey, charcoal, chocolate, tobacco, rust, terracotta |
| creative | + | tops | optic-white, black, mustard |
| wedding | ✗ | jackets | optic-white, cream, ecru |
| wedding | − | bottoms | red, coral, salmon |
| wedding, day | ++ | jackets | light-grey, mid-blue, cornflower, stone, sand, tan, khaki |
| wedding, day | + | bottoms | light-grey, mid-blue, cornflower, stone, sand, tan, khaki |
| wedding, day | + | tops | optic-white, light-blue, sky-blue, pale-pink, lavender |
| wedding, day | + | shoes | tan, saddle, snuff, tobacco, chocolate, espresso |
| wedding, evening | ++ | jackets | navy, charcoal, slate, chocolate |
| wedding, evening | + | bottoms | navy, charcoal, slate, chocolate |
| wedding, evening | + | tops | burgundy, forest |
| wedding, evening | + | shoes | black |
| party | + | clothing | navy, charcoal, black, chocolate, burgundy, oxblood, forest, aubergine, petrol, teal |
| party | + | shoes | oxblood |
| party | − | formal shirts | optic-white, light-blue |
| dinner | + | clothing | navy, charcoal, chocolate, burgundy, forest |
| dinner | + | sweaters | camel, cream |
| dinner | + | shoes | oxblood |
| friends | + | clothing | black, washed-black, charcoal, navy, dark-wash, indigo-rinse, mid-grey, olive, rust, ecru |
| family, cold | + | clothing | navy, charcoal, mid-grey, chocolate, tobacco, saddle, camel, olive, forest, burgundy, oxblood, rust, terracotta, mustard, ochre |
| family, hot | + | clothing | light-blue, sky-blue, cream, ecru, stone, sand, khaki, sage, pale-pink, chambray |
| weekend | + | clothing | optic-white, light-grey, mid-grey, black, navy, cream, ecru, stone, sand, khaki, olive, sage, mid-blue, light-wash, mid-wash, dark-wash, indigo-rinse, washed-black, sky-blue, dusty-pink |
| weekend | + | tops | red, coral |
| travel | + | layers | navy, charcoal, black, dark-wash, indigo-rinse, washed-black, olive, forest, chocolate, espresso |
| travel | + | bottoms | navy, charcoal, black, dark-wash, indigo-rinse, washed-black, olive, forest, chocolate, espresso |
| travel | + | tops | mid-grey, optic-white, cream |
| travel | + | sweaters | burgundy, light-grey, charcoal, olive, forest |
| travel | − | bottoms | stone, cream, sand, ecru, light-wash, sage, dusty-pink, salmon, coral, red |
| home | + | clothing | light-grey, mid-grey, charcoal, navy, black, cream, ecru, olive, sage, stone, sand |

**Accents** (the report's colour budget). The gate of one accent per outfit stays everywhere; this says how welcome that one is in the clothing. *Dark* means R1's dark accents: burgundy, oxblood, forest, petrol and aubergine. Where an accent leads, a dark one counts most: the report's party palette is "dark, rich".

| Accent | Events |
|---|---|
| unwelcome | interview |
| only a dark one | client, travel |
| welcome | office, wedding, dinner, family, weekend, home |
| encouraged | creative, friends |
| leads | party |

**Tailored jackets among the first six** (replaces D40's "two with, two without" where an event is chosen; a suit, a structured or a soft blazer counts):

| Event | At least | At most |
|---|---|---|
| office | 2 | 3 |
| client | 4 | 6 |
| interview | 5 | 6 |
| creative | 0 | 1 |
| wedding | 5 | 6 |
| party | 4 | 5 |
| dinner | 2 | 3 |
| friends | 0 | 1 |
| family | 0 | 1 |
| weekend | 0 | 1 |
| travel | 0 | 1 |
| home | 0 | 0 |

**What each event rests on:**
- *Office, client, interview, relaxed workplace:* Gallup, YouGov, TARGETjobs, Robert Half, Derek Guy, Men's Wearhouse, Mizzen+Main.
- *Wedding, evening party:* Gentleman's Gazette, Suitsupply, Proper Cloth, Ape to Gentleman.
- *Dinner, meeting friends, family:* Men's Wearhouse, The Essential Man, VinePair, Effortless Gent.
- *Weekend, travel, home:* Harry Rosen, Ape to Gentleman, SmarterTravel, Drake's, Circana, YouGov.

**How the colours score (D59):**
- A colour counts like a garment's lean, on top of it, and a suit's colour counts twice. Where two rows meet on one piece, the stricter wins.
- **Going without a jacket** gets the point a jacket in the event's colours would earn, or every event would drift towards jackets.
- **Not sure when the wedding is** leaves both palettes out, so the safe suits lead (navy, charcoal, mid grey).
- **White, cream and ecru jackets at a wedding** are never suggested, whatever the time, and Check names them. The sources agree on this one (Gentleman's Gazette, Suitsupply): white is left to the couple.
- **Left out,** because they need more than one piece: black or white from head to toe.

Implemented in `src/data/eventLeans.ts` and `src/data/eventColours.ts` (the tables) and `src/engine/events.ts`.

---

## Looks and colour approach
Two optional answers on the How screen (D46). They only rank: nothing is removed, and the event wins a conflict, so a relaxed look at a job interview still gets a suit.

**Heuristic throughout.** The looks recur across Stitch Fix, Harry Rosen and Ape to Gentleman; their garments and palettes are the synthesis in `docs/reports/Menswear events weather and looks.md`. No source defines them in solid colours. The colour approaches are techniques that cut across every look (The VOU; Men's Wearhouse; Man of Many).

| Look | What | Garments or colours |
|---|---|---|
| classic | wears | suit, sport-coat, dress-shirt, ocbd, crew-knit, wool-trousers, chinos, oxford, derby, penny-loafer |
| classic | avoids | sweatpants, shorts, canvas-sneaker, running-sneaker, bomber |
| classic | wears when cold | overcoat |
| classic | colours | navy, light-grey, mid-grey, charcoal, optic-white, light-blue, tobacco, chocolate, espresso, dark-wash, indigo-rinse |
| classic | avoids colours | — |
| smart-casual | wears | sport-coat, unstructured-blazer, ocbd, crew-knit, jeans, chinos, penny-loafer, suede-loafer, chukka, suede-chelsea, leather-sneaker |
| smart-casual | avoids | running-sneaker |
| smart-casual | colours | — |
| smart-casual | avoids colours | — |
| rugged | wears | chore-jacket, denim-jacket, crew-tee, sweatshirt, ocbd, jeans, chinos, chukka, chelsea-boot, suede-chelsea |
| rugged | avoids | suit, dress-shirt, oxford, running-sneaker |
| rugged | colours | olive, khaki, stone, tan, tobacco, chocolate, espresso, rust, cream, indigo-rinse, dark-wash, mid-wash |
| rugged | avoids colours | red, coral, salmon, dusty-pink, teal, cornflower, mid-blue |
| minimal | wears | crew-tee, crew-knit, wool-trousers, chinos, jeans, leather-sneaker, chelsea-boot |
| minimal | avoids | polo, canvas-sneaker, running-sneaker |
| minimal | wears when cold | overcoat |
| minimal | colours | black, washed-black, optic-white, light-grey, mid-grey, charcoal, navy, dark-wash, indigo-rinse |
| minimal | avoids colours | red, coral, salmon, dusty-pink, teal, cornflower, mid-blue, mustard, ochre, rust, brick, terracotta |
| relaxed | wears | bomber, denim-jacket, crew-tee, sweatshirt, polo, sweatpants, shorts, jeans, leather-sneaker, canvas-sneaker, running-sneaker |
| relaxed | avoids | suit, sport-coat, unstructured-blazer, overcoat, wool-trousers, oxford, derby, penny-loafer, chelsea-boot, suede-loafer, suede-chelsea, chukka |
| relaxed | colours | — |
| relaxed | avoids colours | — |
| earthy | colours | cream, ecru, stone, sand, khaki, camel, tan, snuff, taupe, saddle, tobacco, chocolate, espresso, olive, moss |

- **A look's garments count in any slot, its colours on the clothing only.** A suit counts twice, as it does for an event.
- **The event wins.** Where it expects a tailored jacket (a client, an interview, a wedding, a party), it settles the jacket and trousers and keeps its own classic pairs. There the look only adds its shirt and shoes, where the event leans towards them, and its palette. Earthy and Pop count only on colours the event leans towards.
- **Elsewhere a classic pair counts only where the look wears both garments,** on top of the event's own condition (D58). A rugged look has none: the pairs are about dress trousers, dress shoes and white sneakers, and their bonus put grey jeans and stone chinos before blue denim.
- **Smart-casual and Relaxed have no palette:** the first is "a neutral base", the second takes any colour.
- **Widened by hand:** dark denim counts as navy for Classic and Minimal; khaki and stone count as tan for Rugged.
- **The overcoat** belongs to Classic and Minimal only when it's cold ("Weather", below), or it would be worn in summer. Relaxed avoids it.
- **Neutrals:** every piece of clothing that isn't a neutral (R1) costs points, pastels included.
- **Earthy:** every piece in an earthy colour earns points, shoes too. *Earthy* is "camel, olive, cream and chocolate" in the report, widened to the colours beside them.
- **A pop of colour:** the one accent R1 allows earns points on any clothing but a tailored jacket, which would be more than a pop.
- **Going without a jacket** earns what a jacket in the asked-for colours would, as with events (D59), unless the event expects a tailored jacket.
- **Tailored jackets among the first six:** where an event only welcomes some (at least 2 or 3), a look that wears none may show none.

Implemented in `src/data/looks.ts` (the tables), `src/engine/looks.ts` and `src/engine/score.ts`.

---

## Weather
One optional answer on the How screen: Any, Hot, Mild, Cold or Rainy (D46). It asks about today, not the calendar season.

**Mostly heuristic.** The fabric and layering authorities agree at the extremes: linen for heat (Gentleman's Gazette, Moss, Men's Wearhouse), sweaters and overcoats for cold (Real Men Real Style, Harry Rosen), and leather soles do poorly in rain (Put This On, Shoegazing). They say little about casual clothes, so the rest is the synthesis in `docs/reports/Menswear events weather and looks.md`. No authority publishes temperature bands: Hot is 24 °C and up, Mild 16–23 °C, Cold under 16 °C (D46), shown nowhere.

| Garment | Hot | Mild | Cold | Rainy |
|---|---|---|---|---|
| none | + | ○ | − | − |
| suit | − | ○ | ○ | ○ |
| sport-coat | − | ○ | ○ | ○ |
| unstructured-blazer | ○ | ○ | − | − |
| chore-jacket | − | ○ | − | − |
| denim-jacket | −− | ○ | − | − |
| bomber | −− | ○ | − | ○ |
| overcoat | ✗ | − | + | ○ |
| crew-tee | ○ | ○ | − | ○ |
| sweatshirt | − | ○ | + | ○ |
| polo | + | ○ | − | ○ |
| ocbd | ○ | ○ | ○ | ○ |
| dress-shirt | ○ | ○ | ○ | ○ |
| crew-knit | −− | ○ | + | ○ |
| sweatpants | − | ○ | ○ | − |
| shorts | + | − | ✗ | − |
| jeans | − | ○ | ○ | − |
| chinos | ○ | ○ | ○ | ○ |
| linen-trousers | + | ○ | ✗ | − |
| wool-trousers | − | ○ | ○ | ○ |
| oxford | ○ | ○ | ○ | − |
| derby | ○ | ○ | ○ | − |
| penny-loafer | ○ | ○ | − | − |
| chelsea-boot | − | ○ | + | ○ |
| suede-loafer | + | ○ | − | − |
| suede-chelsea | − | ○ | ○ | − |
| chukka | − | ○ | ○ | − |
| leather-sneaker | ○ | ○ | − | ○ |
| canvas-sneaker | + | ○ | − | − |
| running-sneaker | ○ | ○ | − | − |

- **+** is made for it, **○** fine, **−** leans out a little, **−−** a lot. **✗** is never suggested; one the visitor owns is scored, and Check mentions it. Only three garments are (D42).
- **Where the marks come from:** the report's table. Its Cool and Cold are one answer here, so Cold takes the colder mark; chinos stay fine, as they are down to 8 °C. A **+** is a garment the report lists for that season (linen trousers for summer, a sweater for winter) where it also suits the weather. Going without a jacket is one on a hot day (ours).
- **Suede in the rain** is contested. Crockett & Jones treat theirs to shed water, and Permanent Style names dark suede on rubber soles a rain shoe; Clarks says water stains are "generally irreparable". So it costs little, and the note says the sources disagree.

**Colours by season** (Gentleman's Gazette, Ape to Gentleman; strengths from the report). A hot day stands for summer and a cold one for winter. Colours the report calls weak or year-round are left out.

| Weather | Strength | Colours |
|---|---|---|
| hot | strong | pale-pink, lavender, salmon, sage |
| hot | moderate | sky-blue, cornflower, coral |
| cold | strong | burgundy, oxblood, rust, forest, moss |
| cold | moderate | olive, brick, terracotta, mustard, ochre, chocolate, espresso, tobacco, snuff, saddle |

- **A colour of the season** earns points on the clothing, and one of the other season costs the same.
- **Mild and Rainy** stand for no season.
- **The family gathering** has a palette for each season, and **a wedding** takes its daytime colours on a hot day and its evening ones on a cold day, unless the visitor says when it is ("Colours per event", above).

**Where the weather gives way:**
- **Where the event expects a tailored jacket** (a client, an interview, a wedding, a party), only the shirt and shoes follow the weather. It never loosens an interview's or a wedding's jacket.
- **On a travel day** a layer stays welcome in any heat: cabins are cold.
- **At home** only the top and trousers count, and rain doesn't.

**Elsewhere:**
- **A classic pair counts only where the weather doesn't lean away from its garments.** Otherwise white sneakers with jeans would lead in the cold. On a hot day no pair counts through its jacket, and once the weather is given, grey jeans don't stand in for grey trousers: they led nearly every casual outfit in the cold.
- **The first six** need no jacket on a hot day, and may all have one when it's cold.
- **The overcoat** ranks up when it's cold, as the one layer the figure can wear, and joins the Classic and Minimal looks then.

Implemented in `src/data/weather.ts` (the tables), `src/engine/weather.ts` and `src/engine/score.ts`.

---

## Ranking (D12)
Deterministic. The same input always gives the same order.
1. **Gates.** Drop anything that fails a gate above or a `VETOES` entry.
2. **Weighted score.** Add up the score terms. The canon bonus outweighs any single stylistic rule.
3. **Tie-break.** Fixed and visible, never a hash:
   1. non-tonal before tonal (D9);
   2. darker shoe first;
   3. common colours before rare;
   4. library order of slot garments, then colours, in `SLOTS` order.

### Canon (bonus per pair present)
Sources say "navy and grey are the kings of colour", "navy blazer and grey trousers is the classic separates outfit", and a shirt wardrobe should "revolve around basic whites and light blues". *(Permanent Style 2013 and 2016 (excerpt); Put This On.)*

| Canon pair | Basis |
|---|---|
| Navy tailored layer + grey trousers (light, mid or charcoal) | Permanent Style |
| White or light-blue shirt (dress shirt or OCBD) + navy or grey tailoring | Put This On; Gentleman's Gazette |
| Navy bottom or suit + dark-brown shoe; black counts at level 5 or under the English school | Permanent Style; Derek Guy |
| Mid- or light-grey bottom or suit + mid or dark brown shoe (tobacco, chocolate, espresso) | Permanent Style 2009 *(excerpt)* |
| Charcoal bottom or suit + black shoe | Permanent Style 2010 *(excerpt)* |
| Khaki, stone or sand trousers + tan, saddle or tobacco shoe | Ape to Gentleman |
| Indigo or dark-wash jeans + dark-brown or oxblood loafer, or a white leather sneaker | Ape to Gentleman |
| The N2 business-formal template at level 5 | Gentleman's Gazette; Derek Guy |
| Whitelisted high-low | R14 |

"Shoe" in a canon pair means a dress shoe (leather or suede, not a sneaker); "loafer" means a slip-on. "Trousers" excludes shorts and joggers (owner decision 2026-12-13). Implemented in `src/engine/score.ts` (`CANON`).

### The stamp (D85)
A canon pair is about two or three pieces, so holding one doesn't make the whole outfit a classic. The stamp by the figure's shoulder changes no score and no rank.
- **Classic:** every piece of clothing (jacket, top, trousers) is part of a canon pair the outfit holds. Shoes aren't clothing here: they already have to pass the gates.
- **Effortless:** one of the two casual classics below, with nothing over it, at an event that leans towards its clothes.

| Casual classic | Basis |
|---|---|
| A white, ecru or cream T-shirt + blue jeans (any blue wash) | Gentleman's Gazette: "The most classic outfit here would be a white T-shirt and jeans". It names white only; ecru and cream are the owner's call, so the entry is *Heuristic* |
| A white or light-blue OCBD + khaki, stone or sand chinos + brown loafers (tan to espresso) | Art of Manliness ("Ivy League Classic": OCBD, khakis, loafers); Real Men Real Style; Opumo |

Implemented in `src/engine/stamp.ts`.

### Weights (tuned 2026-12-09; events 2026-12-20)
Implemented in `src/engine/score.ts` (`WEIGHTS`). Tuned against the golden fixtures and ranking tests below; change one only together with those tests. A good fixture must score above **−1.5**, a score-based bad one below it. That threshold sits in the gap between the weakest good fixture (G7, +0.17) and the strongest bad one (B3, −3.5).

| Term | Weight |
|---|---|
| Canon pair | +4 each, capped at +8 |
| Rare colour | −0.5 per piece (the old "versatility +1 per common slot" measured the same fact and was folded in) |
| Pick-only colour (D17: sold, but the sources advise against it; never suggested), or a colour outside the garment's lists that the user owns (D31; also counts as rare) | −2 per piece |
| Restraint (no accent in the clothing; pastels allowed) | +1 |
| N10 intensity harmony | +1 / −2 |
| Occasion distance (nudged level) | −2 per step from target |
| R1 accent on largest slot | −3 |
| R2 Soft blur | −2 |
| R3 (Temperature-matched only) | −2 |
| R6a complementary | −2 |
| R7 light-brown shoe at level ≥ 4 | −1 |
| R8 lighter shoe | −1 per 0.05 of excess |
| R9 oxblood with black | −1 |
| R10 black shoe with country colours | −3 |
| R11 oxblood with light grey / with navy | −1 / +1 |
| R12 layer separation, N1 shirt lighter | −2 each |
| N3 odd jacket matching its trousers | −4 (consensus; outweighs the canon a navy-on-navy outfit would otherwise collect) |
| R13 accent layer | −2 |
| N4 dark over light | +0.5 |
| N5 grey odd trouser | +1 (cream or khaki +0.5) |
| N7 English: brown with charcoal or navy | −2 |
| N7 Continental: black with navy at level 5 | −0.5 |
| Contested pairing (D10) | −2 (black shoes at smart casual −1) |
| Suit at level 4 | −1 |
| Event: a garment that leads / leans in / leans out (D41; a suit counts twice, going without a jacket once) | +3 / +1 / −2 |
| Event: a garment, or going without a jacket, that is never right there | −4 |
| Event: a colour that leads / leans in / leans out on that garment (D59; a suit counts twice) | +3 / +1 / −2 |
| Event: an accent in the clothing: unwelcome / encouraged / leads (a light or bright one +1) | −2 / +1 / +2 |
| Event: a white, cream or ecru jacket at a wedding | −4 |
| Look: a garment it wears / avoids (D60; a suit counts twice) | +2 / −2 |
| Look: a colour in its palette / one it avoids, on the clothing | +1 / −2 |
| Neutrals: clothing that isn't a neutral | −4 |
| Earthy: a piece in an earthy colour, shoes included | +3 |
| A pop of colour: the accent, unless it is a tailored jacket | +3 |
| Weather: a garment made for it, or no jacket when hot (D61; a suit counts twice) | +2 |
| Weather: leans out a little / a lot; no jacket when cold or rainy | −1 / −4 |
| Weather: wrong for it, when the visitor owns it | −4 |
| Weather: a colour of the season, strong / moderate (the other season costs the same) | +1 / +0.5 |

---

## Strategies (names for ranked outfits, and diversity groups)
| id | Name shown | Condition |
|---|---|---|
| `business-classic` | Business Classic | N2 template |
| `high-low` | Smart Casual High-Low | R14 whitelist |
| `denim-anchor` | Denim Anchor | denim bottom with a neutral top |
| `colour-pop` | Colour Pop | exactly one accent among the clothing, everything else neutral |
| `high-contrast` | High Contrast | R2 High |
| `balanced` | Balanced Neutrals | R2 Balanced |
| `soft-contrast` | Soft Contrast | R2 Soft, not Tonal |
| `tonal` | Tonal Grey / Tonal Navy / Tonal Earth | R2 Soft and R4: Grey when all clothing is achromatic, Navy when every chromatic piece is blue, else Earth |

An outfit takes the first matching strategy in this order: the specific names first, then the top against the bottom (decision 2026-12-10, session 8; the earlier order put the bands first, which left High-Low, Denim Anchor and Colour Pop unreachable). An outfit may also carry a stamp ("The stamp", above).

**Explanations.** One sentence per outfit from its strategy's template, naming each piece by library colour and plain garment name, plus, separately, the note of its best positive scoring term (the evidence; decision 2026-12-10, session 8). Examples of the tone (the templates in `src/engine/explain.ts` are the spec):
- *Business Classic:* "A charcoal suit with a light-blue shirt and black Oxfords: the city uniform, with the shirt well lighter than the jacket."
- *Colour Pop:* "The coral shirt is the only colour; sand wool trousers and chocolate derbies keep everything around it quiet."
- *Tonal Earth:* "Stone, camel and tobacco step down in lightness, so the look reads as one warm family without going flat."
- *Denim Anchor:* "Indigo jeans work like a neutral; espresso loafers are darker than the denim, as they should be."

---

## Golden fixtures
**Good** (must pass every gate and score above the threshold):
1. Navy unstructured blazer + white OCBD + mid-wash jeans + white leather sneakers
2. Ecru tee + indigo-rinse jeans + espresso penny loafers
3. Light-blue OCBD + khaki chinos + saddle penny loafers
4. Charcoal crewneck + stone chinos + oxblood penny loafers
5. Navy suit + white dress shirt + black Oxfords (level 5)
6. Charcoal suit + light-blue dress shirt + black Oxfords (level 5)
7. Coral dress shirt + sand wool trousers + chocolate Derbies (level 4: the owner's example)
8. Pale-pink dress shirt + mid-grey wool trousers + espresso Derbies (D1)
9. Mid-wash denim jacket + white tee + indigo jeans + white canvas sneakers (double denim)
10. Burgundy formal shirt + light-grey wool trousers + black Oxfords (level 4: the owner's outfit, D18)

**Bad** (must fail a gate or score below the threshold):
1. Khaki chinos + black penny loafers (R10)
2. Burgundy chinos + rust tee (two accents)
3. Stone chinos + black loafers + black chore jacket (R10, R12)
4. Mustard tee + forest chinos + oxblood loafers (two accents)
5. Sport coat over sweatpants (veto)
6. Navy suit + white dress shirt + saddle Oxfords (N6)
7. Black suit + white dress shirt + espresso Oxfords (black-suit gates)
8. Mid-wash denim jacket + mid-wash jeans (R5)
9. Navy suit + canvas sneakers (veto)

## Ranking tests ("A must rank above B")
Inference assembled from sourced pieces. Default options (Continental, Temperature-matched off) unless stated.

| # | Fixed input | Required order |
|---|---|---|
| 1 | Coral dress shirt, level 4, choose bottom | navy wool > mid-grey wool > stone chinos and olive chinos (either order) |
| 2 | White OCBD, level 4, choose bottom | mid-grey ≈ navy wool > stone chinos > olive chinos > burgundy chinos |
| 3 | Mid-grey wool trousers, level 4, choose shoes | espresso Derby > oxblood Derby ≈ black Derby > saddle loafer |
| 4 | Charcoal wool trousers, level 5, choose shoes | black > espresso > oxblood > saddle (saddle gated) |
| 5 | Navy wool trousers, level 4, choose shoes | espresso > oxblood > black > saddle (saddle gated); English: black > espresso |
| 6 | Khaki chinos, level 3, choose shoes | saddle or tobacco loafer > espresso loafer > white sneaker > black loafer |
| 7 | Indigo jeans, level 3, choose shoes | espresso or oxblood loafer ≈ white leather sneaker > saddle loafer > black loafer |
| 8 | Navy sport coat + white OCBD, level 4, choose bottom | mid-grey > charcoal > stone > navy |
| 9 | Light-blue OCBD + espresso loafers, choose bottom | navy chinos > burgundy chinos |
| 10 | Level 4 | OCBD + wool trousers + Derby > OCBD + jeans + loafer |
| 11 | Burgundy formal shirt + light-grey wool trousers, level 4, choose shoes | espresso ≈ chocolate Oxford > black Oxford (D18) |

"≈" means within 0.5 points; the test asserts that both rank above the next item. Pieces the table leaves open are fixed to the plainest choice (a white shirt, espresso Derbies); see `src/engine/rank.test.ts`.

**Per event.** From the events report (its E numbers). Whole outfits, nothing chosen, default preferences; see `src/engine/events.test.ts`.

| # | Event | What must hold |
|---|---|---|
| E1 | Meeting friends | the top pick has no tailored jacket |
| E2 | Weekend out | the top pick has no tailored jacket and no formal shirt |
| E3 | Relaxed workplace | the top pick has no tailored jacket; no suit among the six |
| E4 | Job interview | the top pick is a navy or charcoal suit, a white or light-blue formal shirt, and Oxfords or Derbies in black or dark brown |
| E5 | Client meeting | the top pick has a tailored jacket |
| E6 | Evening party, under a navy structured blazer | a sweater with formal trousers and loafers ranks above a white formal shirt with mid-grey formal trousers and black Oxfords |
| E7 | Wedding guest | no white, cream or ecru jacket among the six |
| E8 | Travel day | the top pick has a layer, and none of the six has stone, cream, sand, ecru or light-wash trousers |
| E9 | At home | the top pick is joggers or shorts, without a jacket |
| E10 | Dinner out | the top pick's top is a casual shirt or a sweater |
| E11 | Family gathering | the top pick has a collar or a sweater, and leather or suede shoes |
| E12 | Everyday office | the six hold a navy blazer and an outfit without a jacket |

Ours, for the colours (D59):

| # | Event | What must hold |
|---|---|---|
| W1 | Wedding, by day | the top pick is a suit lighter than charcoal, not navy, with brown shoes |
| W2 | Wedding, by evening | the top pick is a navy or charcoal suit with black shoes |
| W3 | Wedding, not sure | the top pick is a navy, charcoal or mid-grey suit |
| W4 | Wedding, any time | Check finds nothing wrong with the top pick |
| W5 | Wedding | a suit in any colour is never offered in cream |
| P1 | Evening party | the top pick carries a dark accent, and none of the six has a white or light-blue formal shirt |

*Corrected 2026-12-09:* test 1 used to put stone above olive, and test 8 had charcoal ≈ stone. Neither had a sourced basis. N10 (consensus) prefers olive's intensity next to coral. The canon and N5 put grey trousers clearly above stone under a navy jacket.

---

## Excluded conventions (recorded so nobody re-adds them as rules)
| Convention | Why it's out | Colour-only stand-in |
|---|---|---|
| Complexion-matched contrast (Flusser pp. 20–33) | v1 doesn't personalise | The user picks the contrast they like from the alternatives |
| Skin-tone flattery | Same | — |
| Time of day (light grey suits by day; Derek Guy) | No context input | — |
| Leather sheen, texture and pattern | Solid colours only | Larger ΔL requirements |
| "No brown in town" | Dated by consensus (Gentleman's Gazette: gone by the 1950s; Flusser calls it "the old British saw" and rates the dark brown suit "every bit as dressy as the navy", pp. 96–97), though still alive in parts of the City (Telegraph 2019 *(excerpt)*) | The English shoe school |
| 60/30/10 | Interior decorating (D14) | R1 counts |

---

## Sources
**Read in full**
- Gentleman's Gazette (publisher with a shop):
  - https://www.gentlemansgazette.com/spezzato-how-divide-suit/
  - https://www.gentlemansgazette.com/business-casual-men-attire/
  - https://www.gentlemansgazette.com/dress-code-business-attire/
  - https://www.gentlemansgazette.com/the-dress-code-primer/
  - https://www.gentlemansgazette.com/how-to-wear-brown-shoes-boots-men/
  - https://www.gentlemansgazette.com/smart-casual-dress-code/
  - https://www.gentlemansgazette.com/11-bad-mens-style-rules-to-ignore/
  - https://www.gentlemansgazette.com/must-have-dress-shirts/
  - https://www.gentlemansgazette.com/dress-sneakers-for-men/
  - https://www.gentlemansgazette.com/polo-shirt-guide/
  - https://www.gentlemansgazette.com/overshirt-shacket-guide/
- Put This On:
  - https://putthison.com/?p=23878
  - https://putthison.com/?p=850
  - https://putthison.com/?p=54726
- Ape to Gentleman:
  - https://www.apetogentleman.com/trousers-shoes-matching/
  - https://www.apetogentleman.com/what-to-wear-denim-jeans-colours/
- Art of Manliness:
  - https://www.artofmanliness.com/style/shoes/the-mens-dress-shoe-hierarchy/
  - https://www.artofmanliness.com/style/clothing/mans-guide-overcoats/
- Bespoke Unit: https://bespokeunit.com/shoes/formality
- Crockett & Jones (shoemaker):
  - https://eu.crockettandjones.com/blogs/the-article/summer-colour-dark-brown-suede
  - https://www.crockettandjones.com/pages/material-guide
- Drake's: https://www.drakes.com/editorial/the-right-pair-of-trousers
- The Armoury: https://thearmoury.com/journal/building-a-basic-trouser-wardrobe
- The Rake: https://therake.com/stories/how-to-wear-sneakers-with-tailoring/therakemagazine
- Proper Cloth: https://propercloth.com/business-shirt-guide
- The Modest Man: https://www.themodestman.com/dress-shirt-colors/
- Wikipedia, Smart casual: https://en.wikipedia.org/wiki/Smart_casual
- YouGov: https://yougov.com/en-gb/articles/47780-what-counts-as-smart-casual-for-mens-and-womens-attire
- Real Men Real Style: https://www.realmenrealstyle.com/color-wheel-menswear/
- Livingetc (60/30/10 origin): https://www.livingetc.com/advice/is-the-60-30-10-rule-outdated
- Derek Guy on X (primary, informal):
  - https://x.com/dieworkwear/status/1824305040523399595
  - https://x.com/dieworkwear/status/1776110754514845856
  - https://x.com/dieworkwear/status/1914532278103167140
  - https://x.com/dieworkwear/status/1950404523106959480

**Excerpt only (blocked; verify in a browser before quoting)**
- Permanent Style:
  - https://www.permanentstyle.com/2018/04/wearing-warm-and-cold-colours.html
  - https://www.permanentstyle.com/2024/11/how-to-do-double-denim-and-mixing-rough-and-smooth.html
  - https://www.permanentstyle.com/2025/02/a-contrasting-view-mixing-dark-trousers-and-light-tops.html
  - https://www.permanentstyle.com/2025/10/wearing-shoes-a-shade-lighter-than-trousers.html
  - https://www.permanentstyle.com/2011/06/five-tips-on-shoes.html
  - https://www.permanentstyle.com/2014/03/trouser-colours-to-wear-with-odd-jackets.html
  - https://www.permanentstyle.com/2018/04/filling-the-gaps-six-pairs-of-odd-trousers.html
  - https://www.permanentstyle.com/2009/07/how-to-wear-brown-shoes.html
  - https://www.permanentstyle.com/2010/09/wear-charcoal-with-black.html
  - https://www.permanentstyle.com/2013/11/green-is-the-third-colour.html
  - https://www.permanentstyle.com/2016/05/trousers-to-wear-with-grey-jackets-reader-question.html
  - https://www.permanentstyle.com/2021/12/if-you-only-had-five-coats-a-capsule-collection.html
  - https://www.permanentstyle.com/2023/09/if-you-only-had-five-shirts-a-capsule-collection
- MR PORTER:
  - https://www.mrporter.com/en-us/journal/fashion/derek-guy-colour-25029222
  - https://www.mrporter.com/en-us/journal/fashion/how-to-wear-bold-colour-770058
  - https://www.mrporter.com/journal/fashion/what-colour-shoes-should-you-wear-with-your-suit-673710
- Emily Post: https://emilypost.com/advice/business-casual-attire-guide
- Telegraph via PressReader: https://pressreader.com/uk/the-daily-telegraph/20190410/282260961841624

**Retailer and style-blog sources** (weaker; kept where nothing better exists)
- Effortless Gent: https://effortlessgent.com/clothing-color-combos/
- Sartorial Lab: https://www.sartorialab.co.uk/styling-advice-for-men/a-guide-for-men-on-how-to-put-colours-together-in-an-outfit
- Selected Homme: https://www.selectedhomme.in/blogs/styling/how-to-style-neutral-colours-like-a-pro
- The VOU: https://thevou.com/blog/tonal-dressing-style-guide-men/
- FashionBeans: https://www.fashionbeans.com/article/what-to-wear-with-denim/
- Westwood Hart: https://westwoodhart.com/blogs/westwood-hart/mens-fashion-color-combinations-guide-pairing-colours
- Sartoro: https://sartoro.co/blogs/sartorial/how-to-match-shoes-with-pants
- Julius Marlow: https://juliusmarlow.com.au/blogs/news/colour-coordination-for-mens-formal-shoes
- Men's Wearhouse: https://www.menswearhouse.com/o/knit-polos-to-wear-under-a-blazer
- Suitsupply: https://suitsupply.com/en-us/men/trousers

**Books**
- Alan Flusser, *Dressing the Man: Mastering the Art of Permanent Fashion* (HarperCollins, 2002). Read directly: The Power of Color, The Suit, Odd Jackets, Trousers and Waistcoats, The Dress Shirt, Foot Decorum, Business Casual. Page numbers are the book's own. Notes: `docs/research_notes/Flusser, Dressing the Man/notes.md`.

The other books named in the research (Roetzel, Boyer, Amies, Antongiavanni) have not been read.
