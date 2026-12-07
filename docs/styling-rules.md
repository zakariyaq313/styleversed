# Styling rules (the engine's source of truth)

Menswear colour "rules" are **conventions, not science**. Every rule below carries a label:

- **Consensus**: most reputable sources agree.
- **One school**: a real position, but sources disagree. The engine exposes it as a style choice or a tag, never as truth.
- **Product heuristic**: a number or threshold *we* chose to turn a convention into code. It is ours, not a source's; tune it with golden tests.

**Rule for agents:** do not add, remove or reword a styling rule unless it is backed by a source added to the Sources list. Thresholds may be tuned, but only with golden tests (see CLAUDE.md → Testing).

All ΔL values are OKLCH lightness differences (0–1 scale). "Chromatic" means C ≥ 0.02.

---

## R1 · Neutral anchoring: Consensus
Neutrals carry an outfit; colour goes on fewer, smaller pieces. Menswear neutrals include navy, grey, brown, khaki and olive as well as black and white, and the boldest colour should be the smallest piece. A common proportion guide is roughly 60/30/10.
Sources: Real Men Real Style; Sartorial Lab.
**Engine:** at least 2 of the visible clothing garments (top, bottom, layer if present) have role `neutral`. At most 1 garment has role `accent`. The accent may not sit on the largest-area slot (bottom, or layer when present) unless it is a dark accent (`DARK_ACCENTS`).

## R2 · Lightness contrast: Consensus that contrast is the default; thresholds are a Product heuristic
Pair a light piece with a mid or dark one (light top, dark bottom, or the reverse). High contrast (navy with beige, charcoal with cream) reads crisp; low contrast (navy with charcoal, beige with olive) reads soft.
Sources: Effortless Gent; Selected Homme; Stedford.
**Engine:** classify top vs bottom by ΔL:
- `ΔL ≥ 0.35` → **High Contrast**
- `0.15 ≤ ΔL < 0.35` → **Balanced**
- `ΔL < 0.15` → **Tonal**, allowed only when R4's conditions hold.

## R3 · Warm vs cool: One school (sources disagree)
One view says to keep undertones all warm or all cool. Another says a warm/cool contrast (grey suit with brown shoes, navy with brown) is what makes an outfit interesting.
Sources: The VOU (match undertones); Mille885 and Real Men Real Style (navy + brown is a safe pairing).
**Engine (default):** allow one warm/cool crossing when one side has temperature `neutral` or role `neutral`. Penalise two **chromatic accents** of opposite temperature. Offer a *Temperature-matched* style toggle that forbids crossings, for the stricter school.

## R4 · Tonal / monochrome stacking: One school (sources disagree)
Some advise beginners to avoid tonal outfits as an advanced concept. Others recommend a light, medium and dark version of one colour ("quiet luxury").
Sources: Effortless Gent (advanced, avoid early); Sartorial Lab and Linen Trail (endorse). Selected Homme warns tonal looks can collapse into one flat block.
**Engine:** tonal is a named strategy (*Tonal Earth*, *Tonal Navy*). Its lightest and darkest garments must span `ΔL ≥ 0.25`, and chromatic garments must stay within a 25° hue spread.

## R5 · Denim as a neutral: Consensus; double denim is One school
Denim behaves like a neutral and pairs with neutrals, navy and khaki. Double denim is contested: some say dark shades work well together, others say avoid it.
Sources: Sartorial Lab; FashionBeans (for); Ape to Gentleman (against, with stonewash).
**Engine:** role `denim` counts as neutral for R1. Denim-on-denim is allowed only with `ΔL ≥ 0.20` between the pieces, and is tagged **Double Denim**.

## R6 · Colour-wheel pairings to avoid: Consensus on muting; the list is a Product heuristic
Standard colour wheels show oversaturated hues, not the muted tones real menswear uses. Complementary schemes work in menswear when muted (navy + brown, grey + burgundy). Black can look cheap against bright colours (one school).
Sources: Westwood Hart; Real Men Real Style; Sartorial Lab (black + brights).
**Engine (avoid in Guided Mode):**
- (a) two chromatic garments of complementary hue (Δh 150–210°) at similar area;
- (b) three chromatic garments;
- (c) two accents;
- (d) an accent with C > 0.14 on the largest garment (no v1 library colour exceeds 0.13; keep the check for custom colours).

Soft penalty: black with an accent of C > 0.10.

## R7 · Formality compatibility: Product heuristic
Every pair of garments must have overlapping formality ranges, or ranges within 1 step. Outfit formality is the median of the chosen points, nudged by colour `formalityBias` (black and indigo rinse push up; light wash and pastels push down). Shoe colour sets formality, from black at the top through dark brown, burgundy, mid-brown and tan, down to suede and white trainers (wdrobe guide; one source).

## R8 · Darker trousers → darker shoes: Consensus
The darker the trousers, the darker the shoes: chocolate or mahogany with navy or raw denim; tan or caramel with beige and khaki. Tan shoes don't suit anything darker than mid grey.
Sources: Ape to Gentleman; Caprice Bespoke.
**Engine:** require `L(shoe) ≤ L(trouser) + 0.10`, except white or ecru sneakers (casual exception).

## R9 · Black trousers → black shoes: One school (sources disagree)
Strict view: no brown with black tailored trousers. Looser view: dark brown works in casual outfits.
Sources: Ape to Gentleman (strict); Sartoro and Julius Marlow (allow dark brown casually).
**Engine:** at formality ≥ 4, black bottoms take black or oxblood shoes only. At ≤ 3, dark brown (espresso, tobacco) is allowed and tagged.

## R10 · Khaki/olive with black shoes: One school (strong)
Black is the strongest "avoid" with tan, khaki and earth tones.
Source: Sartoro.
**Engine:** heavy penalty in Guided Mode; allowed in Custom Mode with a note.

## R11 · Navy flexibility and the oxblood bridge
- **Navy is the most flexible** (Consensus): it takes dark brown, cognac, oxblood and black. Sources: Sartoro; Julius Marlow; Mille885.
- **Oxblood as a bridge shoe** (One school): underused, works with navy, charcoal and greys. Source: Caprice Bespoke.

**Engine:** small positive score for these pairings; powers the *Navy Bridge* strategy.

## R12 · Outer layer separation: Product heuristic (informed by Stedford's three-zone idea)
- The layer must read as a separate plane: `ΔL(layer, top) ≥ 0.12`, or tag the outfit Tonal if the hue families match.
- The layer and bottom should either contrast (`ΔL ≥ 0.15`) or near-match (`ΔL < 0.05` and `Δh < 15°`, a suit-like read).
- Penalise the "almost matching" band (`0.05–0.15` in the same hue family).

## R13 · Accent on the layer: Product heuristic (loosely from R1)
An accent colour may sit on the layer only if top and bottom are both neutral, because a layer is visually large.

## R14 · Vetoes and the high-low whitelist: Product heuristic
Hard vetoes and the explicit **high-low** whitelist (blazer + jeans + leather sneaker; one school, widely shown) live in `src/data/garments.ts`. Guided Mode never produces a vetoed outfit. Custom Mode allows it with an informational note.

---

## Strategies (what Guided Mode generates)
| id | Name shown | Core conditions |
|---|---|---|
| `high-contrast-anchor` | High-Contrast Neutral Anchor | R1, R2 High Contrast |
| `balanced-neutral` | Balanced Neutral | R1, R2 Balanced |
| `tonal` | Tonal Earth / Tonal Navy / Tonal Grey (named by family) | R4 |
| `navy-bridge` | Navy Bridge | navy present + R11 shoe |
| `high-low` | Smart Casual High-Low | R14 whitelist |
| `denim-anchor` | Denim Anchor | R5 denim bottom, neutral top |

**Explanations:** one italic sentence per outfit, built from a template plus the top 1–2 scoring rules, always naming colours by library name. For example:
- *High-Contrast Neutral Anchor:* "Light ecru over dark indigo; the espresso loafers keep darker trousers with darker shoes."
- *Tonal Earth:* "Stone, camel and tobacco step down in lightness, so the look reads as one warm family without going flat."
- *Navy Bridge:* "Navy sits happily with both cool greys and warm browns, so the cognac loafers add warmth without a clash."

## Golden fixtures (seed list; extend over time)
Good (must score above threshold): navy blazer + white OCBD + mid-wash jeans + white sneakers · ecru tee + indigo-rinse jeans + espresso loafers · oxford-blue OCBD + khaki chinos + cognac loafers · charcoal knit + stone chinos + oxblood loafers.
Bad (must be vetoed or score below threshold): khaki chinos + black loafers (R10) · burgundy chinos + rust tee (R6c) · stone chinos + black loafers + chore jacket in black (R10, R12) · mustard tee + forest chinos + oxblood loafers (R6b, R6c) · blazer over athletic shorts (veto; stretch garment).

---

## Sources
- Real Men Real Style: https://www.realmenrealstyle.com/color-wheel-menswear/
- Sartorial Lab: https://www.sartorialab.co.uk/styling-advice-for-men/a-guide-for-men-on-how-to-put-colours-together-in-an-outfit
- Effortless Gent: https://effortlessgent.com/clothing-color-combos/
- Selected Homme: https://www.selectedhomme.in/blogs/styling/how-to-style-neutral-colours-like-a-pro
- Stedford: https://stedford.com/blogs/style-guides/the-neutral-color-guide-for-men-how-to-build-an-old-money-palette
- The VOU: https://thevou.com/blog/tonal-dressing-style-guide-men/
- Mille885: https://mille885.com/en/blogs/blog-seo/che-scarpe-abbinare-allabito-guida-per-colore
- Linen Trail: https://linentrail.com/blogs/the-pure-linen-journal/colour-combination-for-men
- FashionBeans: https://www.fashionbeans.com/article/what-to-wear-with-denim/
- Ape to Gentleman (denim): https://www.apetogentleman.com/what-to-wear-denim-jeans-colours/
- Ape to Gentleman (trousers & shoes): https://www.apetogentleman.com/trousers-shoes-matching/
- Westwood Hart: https://westwoodhart.com/blogs/westwood-hart/mens-fashion-color-combinations-guide-pairing-colours
- wdrobe: https://wdrobe.app/blog/mens-outfit-color-combinations
- Caprice Bespoke: https://capricebespoke.com/blogs/mens-style-guides-italian-elegance/matching-shoes-to-your-suit
- Sartoro: https://sartoro.co/blogs/sartorial/how-to-match-shoes-with-pants
- Julius Marlow: https://juliusmarlow.com.au/blogs/news/colour-coordination-for-mens-formal-shoes

Most of these are retailer or style-blog content, several with commercial interests. That is why every rule carries a label.
