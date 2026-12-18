# UX patterns for recommendation and configuration tools (input to the StyleVersed redesign)

Researched 17 Dec 2026. Each finding is tagged:
**[Evidence]** = a study, experiment, A/B test or measured data;
**[Practitioner]** = expert guidance or opinion (NN/g articles without stated data, design write-ups);
**[Company claim]** = figures a company or vendor publishes about itself (not independently checked).

Scope note: several pages could not be fetched (Coolors help centre returned 403; Baymard's product-finding reports are paywalled; Huemint and Khroma docs were not reached within the tool budget). Those gaps are listed under each question.

---

## 1. When does a wizard beat results-first, and what does the evidence say about asking questions before showing value?

### Takeaway
Wizards suit novices, rare tasks and steps that don't depend on each other; they are a poor fit for anything repeated, exploratory or where steps interact (choosing one garment changes what goes with the others). The best data available (Duolingo's A/B tests) shows that letting people get value before asking for input raised daily active users. NN/g's advice is to avoid up-front onboarding unless you truly need the user's input to produce anything.

### Cited Findings
**Wizards (staged disclosure)**
- [Practitioner] NN/g defines a wizard as "a step-by-step process that allows users to input information in a prescribed order" (Raluca Budiu, 25 Jun 2017). Pros: simpler pages, fewer errors, branching hides steps that don't apply. Cons: "higher interaction cost", hard to compare or move information across steps, not easily interruptible, "limited user control and creativity, which suits novices but frustrates experts." — [NN/g, Wizards: Definition and Design Recommendations](https://www.nngroup.com/articles/wizards/)
- [Practitioner] When to use: "Use wizards for novice users or infrequent processes (e.g., configuration or setup)." When not to: repeated tasks; experts; and "If users need to complete steps in an arbitrary order, the task probably isn't suited to a wizard." On repeat use: "consider offering them another faster alternative." — [NN/g, Wizards](https://www.nngroup.com/articles/wizards/)
- [Practitioner] NN/g wizard recommendations if you keep one: show the step list and the current step; use descriptive button labels ("Generic labels such as Next and Previous have weak information scent"); allow save and resume; make each step self-contained; **reuse earlier choices as defaults**, "starting with sensible initial defaults." — [NN/g, Wizards](https://www.nngroup.com/articles/wizards/)
- [Practitioner] Nielsen: "Wizards are the classic example of staged disclosure." Staged disclosure suits tasks that "can be divided into distinct steps that have little interaction"; it becomes a problem when steps depend on each other and users must keep going back and forth. — [NN/g, Progressive Disclosure (Jakob Nielsen, 3 Dec 2006)](https://www.nngroup.com/articles/progressive-disclosure/)
- [Practitioner] Software-design reference material quotes the long-standing critique that experts rarely use wizards and "beginners soon desire to discard these embarrassing reminders of their ignorance" (quote's original author not identified in the result). — [Wikipedia, Wizard (software)](https://en.wikipedia.org/wiki/Wizard_(software))

**Onboarding and asking before value**
- [Practitioner + Evidence] NN/g: "we recommend professionals avoid creating app onboarding whenever possible." It cites NN/g's own research on deck-of-cards tutorials, which "showed that tutorials didn't improve task performance" (no sample size given in the article). Even skippable onboarding costs a tap. — [NN/g, Mobile-App Onboarding (Alita Kendrick, 21 Jun 2020)](https://www.nngroup.com/articles/mobile-app-onboarding/)
- [Practitioner] NN/g says up-front questions are justified only when "You need user information to get started" or the functionality "is highly tailored to the user's context and preferences." If you ask, keep it short and explain why; otherwise collect data later, "once the user can better understand why it's necessary." Content personalisation can belong in onboarding; visual customisation does not. — [NN/g, Mobile-App Onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/)
- [Practitioner] NN/g notes "people usually stick with defaults", which makes the quality of the default the most important design choice. — [NN/g, Mobile-App Onboarding](https://www.nngroup.com/articles/mobile-app-onboarding/)
- [Evidence, company-reported A/B test] Duolingo moved its sign-up wall back so people could do a lesson before registering. The first delayed sign-up test is credited with about a **20% lift in daily active users**; later changes that tuned "hard" and "soft" walls (for example, replacing "Discard my progress" with a softer "Later") added a further **8.2% DAU increase**. — [First Round Review, The Tenets of A/B Testing from Duolingo's Master Growth Hacker (interview with Gina Gotthilf)](https://review.firstround.com/the-tenets-of-a-b-testing-from-duolingos-master-growth-hacker); secondary summary: [Taplytics](https://taplytics.com/blog/duolingo-ab-test-onboarding)
- [Practitioner] Appcues GoodUX describes Duolingo's flow as postponing registration and putting a short exercise before any commitment. — [Appcues GoodUX, Duolingo user onboarding](https://goodux.appcues.com/blog/duolingo-user-onboarding)
- [Company claim] Quiz-tool vendor RevenueHunt says product-quiz completion rates above 70% are "normal" and above 85% means a well-designed quiz. Vendor marketing, not independent research. — [RevenueHunt, guided selling quiz](https://revenuehunt.com/how-to-use-guided-selling-via-product-recommendation-quiz-to-increase-your-revenue/)
- [Practitioner, anecdotal] Shopify merchant discussion titled "most of them die at question 3" reflects a common practitioner view that quiz drop-off clusters early. Forum opinion, not data. — [Shopify Community thread](https://community.shopify.com/t/the-more-product-finder-quizzes-i-see-the-more-convinced-i-am-that-most-of-them-die-at-question-3/646767)
- [Evidence, scope only] Baymard's 2024 product-finding study logged 1,000+ medium-to-severe product-finding usability issues; the detailed guidelines (including any on product-finder quizzes) are behind Baymard Premium. — [Baymard, Product Finding 2024 launch](https://baymard.com/blog/product-finding-2024-launch)

### Inferences
- StyleVersed's current wizard fails NN/g's own test for wizards: outfit choices are interdependent (picking a navy blazer changes which trousers and shoes fit), users will come back repeatedly, and the questions are not *required* to produce a result, because the engine can rank outfits without any input.
- Stitch Fix-style quizzes are justified because the company must ship physical clothes and needs sizes and preferences before it can deliver anything. StyleVersed has no such dependency; it can show a good outfit with zero input. The "need information to get started" exception does not apply.
- The strongest available signal (Duolingo) points the same way: let people do the core activity first, and ask for input once they understand why. For StyleVersed, "occasion" can be a filter on a visible result rather than a gate in front of it.
- If any question stays up front, make it one tap, show the outfit change immediately, and remember it as the default for next time (NN/g recommendation 8).

### Gaps
- No public Baymard data specifically on product-finder quizzes vs browse; the reports are paywalled.
- No independent, published A/B data on Stitch Fix's, Warby Parker's or meal-kit quiz completion or conversion. Claims about those quizzes would need direct sources.
- No controlled study directly comparing "wizard first" against "results first" for a recommender was found; the conclusion rests on NN/g guidance plus Duolingo's (company-reported) tests.

---

## 2. Which interaction model suits a tool that can instantly produce a good default, where users arrive to either build an outfit or check one they own?

### Takeaway
A results-first generator with an inline editor fits best: open on a strong outfit, let users lock pieces and shuffle the rest (the "build" job), and give a single, obvious way to enter the pieces they own and get a verdict (the "check" job). Wizards, chat and swipe each solve a problem StyleVersed doesn't have: missing input, a hard-to-explain domain, or the need to collect preference data at scale.

### Cited Findings
- [Practitioner] Progressive disclosure: show a few important options first and put specialised ones on a second level; "the very fact that something appears on the initial display tells users that it's important." More than two levels "typically have low usability." — [NN/g, Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/)
- [Practitioner, citing research] Nielsen: worries that a limited first screen narrows users' understanding are "groundless"; "people understand a system better when you help them prioritize features." — [NN/g, Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/)
- [Practitioner, from a 46-app usability study] One hotel site put every booking stage on one screen; that worked well for comparing options but caused errors at payment. Nielsen suggests one screen for exploration and a separate step for commitment. — [NN/g, Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/)
- [Evidence, company-reported] Stitch Fix's Style Shuffle (a swipe/like-dislike game launched March 2018) reached about 200 million ratings by mid-2018 and over 10 billion interactions by August 2022. It feeds the "Latent Style" model. Its purpose is to collect preference data for a business that ships clothes. — [Stitch Fix newsroom, 10 billion interactions (Aug 2022)](https://newsroom.stitchfix.com/blog/10-billion-interactions-and-counting-on-style-shuffle-the-data-powering-your-personalized-shopping-experience/); [Xconomy interview with CTO (2018)](https://legacy.xconomy.com/2018/06/25/stitch-fix-cto-polinsky-says-its-style-shuffle-app-makes-data-fun/2); [Quartz, how Style Shuffle learns](https://qz.com/quartzy/1603872/how-stitch-fixs-style-shuffle-learns-your-style)
- [Evidence, press-reported] Fast Company (2019): more than 75% of Stitch Fix's 2.9 million customers had used Style Shuffle, giving over a billion ratings. — [Fast Company, Most Innovative Companies 2019](https://www.fastcompany.com/90298900/stitch-fix-most-innovative-companies-2019)
- [Company claim / vendor survey] On configurators with live preview: a Threekit survey (via BigCommerce) says 66% of shoppers felt 3D configurators increased purchase confidence and 44% added to cart after using one; a 3D Cloud furniture study (via DesignRush) reports 80% agreement that 3D models raised confidence. All vendor-sourced. — [BigCommerce, 3D visualization](https://bigcommerce.com/blog/3d-visualization); [DesignRush, 3D product configurators](https://www.designrush.com/trends/3d-product-configurators)
- [Practitioner] Vendor commentary says users value smooth, instant response over photo-realism, and that a preview that doesn't match reality damages trust. — [DesignRush, 3D product configurators](https://www.designrush.com/trends/3d-product-configurators)

**Comparison of interaction models (synthesis of the sources above; see Inferences for reasoning)**

| Model | Best when | Cost to user | Fit for StyleVersed |
|---|---|---|---|
| Wizard / quiz first | Output impossible without input; novice, one-off task; independent steps ([NN/g](https://www.nngroup.com/articles/wizards/)) | Many taps before any value; hard to compare | Poor: engine needs no input, steps interact, repeat use |
| Results-first (good default, adjust) | Good default can be computed instantly; "people usually stick with defaults" ([NN/g](https://www.nngroup.com/articles/mobile-app-onboarding/)) | Near zero to first value | Strong: matches the <100 ms engine |
| Configurator / live preview | User wants control over a known product; instant visual feedback | Many decisions if no default | Strong as the *editor* layer, seeded by a default |
| Conversational / one question per screen | Domain needs explanation; open-ended needs | Slow; same drawbacks as wizard | Weak: adds latency to a deterministic engine |
| Swipe / like-dislike | Collecting preference data at scale ([Stitch Fix](https://newsroom.stitchfix.com/blog/10-billion-interactions-and-counting-on-style-shuffle-the-data-powering-your-personalized-shopping-experience/)) | Low per item, but no result on its own | Optional add-on at most; engine is rule-based, not learned |
| Generator with shuffle + lock | Large combinatorial space, cheap to regenerate, users explore ([Coolors](https://coolors-help.zendesk.com/hc/en-us/articles/360010581980)) | Very low; play-like | Strong: closest match for "build an outfit" |

### Inferences
- **Two jobs, one screen.** "Build an outfit" maps to the generator: land on a complete outfit, press a shuffle control, lock pieces you like. "Check mine" maps to the configurator: tap a slot, pick the piece you own, see the verdict update live. Both are views of the same outfit plus an editor, so a separate path-choice step is not needed. A visible "Check my outfit" entry point (for example, a mode toggle or a "Set my pieces" action) keeps the second job discoverable.
- Nielsen's hotel-booking example supports keeping exploration on one screen (outfit, alternatives, editor) and pushing anything that feels like commitment (saving, sharing) to a separate step.
- Swipe is a data-collection device for learned models. StyleVersed's engine is rule-based, so swipes would add little unless they feed visible preferences (for example, "fewer loafers").
- Conversational UI and Duolingo-style single questions keep the wizard's main cost (no value until done), so they don't fix "feels like a form."

### Gaps
- Google Flights, Spotify home, Airbnb search, Notion templates, Nike By You, car configurators and Apple's product configurators were named as examples, but no sourced write-ups on their design rationale or metrics were retrieved here. Claims about them would need separate sourcing.
- No independent (non-vendor) study on live preview vs static configurators was found.
- No sourced evidence was found on chat-stylist products (completion, satisfaction) for comparison.

---

## 3. How do the best generators make exploring feel playful, and what would "lock this piece, shuffle the rest" mean for outfits?

### Takeaway
Coolors' loop is: you get a full result immediately, one key (spacebar) makes a new one, one click locks the parts you like, and you repeat. Each try takes about a second, nothing is lost, and the user is steering rather than filling in a form. For outfits, the same loop is: outfit shown on arrival, one key or button reshuffles all unlocked slots, a lock on each piece, and undo.

### Cited Findings
- [Practitioner, Coolors' own help centre] The first thing to do in the generator is press the spacebar; each press gives a new palette. You lock a colour by clicking the lock icon on its column, then repeat spacebar presses until the palette is finished. Columns can be dragged to reorder. — [Coolors Help Center (search-result excerpt; page returned 403 to direct fetch)](https://coolors-help.zendesk.com/hc/en-us/articles/360010581980)
- [Practitioner] Coolors lets you click a HEX value to type in your own starting colour (that is, seed the generator with something you already have). — [Coolors for Chrome, Chrome Web Store listing](https://chrome.google.com/webstore/detail/coolors-for-chrome/paebljbhhfgngkcldmbcogmkgegjgmbg/reviews)
- [Practitioner] Press coverage from launch (2014) described Coolors as letting anyone generate harmonious palettes quickly with no setup. — [Gigazine, Coolors launch](https://www.gigazine.net/gsc_news/en/20141023-coolors-palettes-generator); [MakeUseOf, how to use Coolors](https://www.makeuseof.com/how-to-use-coolors-palette-inspiration/)
- Caution: keyboard-shortcut lists that turned up (R to reroll, number keys to toggle locks, S to save) belong to a *different* open-source palette app, not Coolors. — [Mintlify "Color Palette" docs](https://www.mintlify.com/karan-gera/color-palette/reference/keyboard-shortcuts)

### Inferences
- **Why it feels playful (design reading, not measured):** (a) no empty state, since there is always a complete result; (b) each action is cheap and reversible; (c) lock turns randomness into steering, so the user gradually narrows towards something they like; (d) a single key keeps hands off menus.
- **"Lock this piece, shuffle the rest" for StyleVersed:**
  - Each slot (jacket, top, bottom, shoes) gets a lock toggle on the figure and in the editor. The engine already has this concept: `Pin` in the domain model (CLAUDE.md §6) is a lock that today is derived from step 3, with no UI toggle.
  - Shuffle (spacebar on desktop, large button on mobile) moves to the next outfit in the ranked, diversified list that keeps every locked piece and differs visibly in the unlocked slots. This keeps the project's "deterministic, never random" decision (CLAUDE.md §1): "shuffle" is a step down a ranked list, not a dice roll, and the same locks always give the same sequence. The ranking and variety rules (`rank.ts`, `diversify.ts`, `swaps.ts`) already exist.
  - "Check mine" is simply "lock everything I own": lock all your pieces and the verdict and reason appear; lock some and shuffle to fill the gaps. That joins the two jobs into one mechanic.
  - Seeding (Coolors' "type a HEX") equals "set this slot to a piece I own", then lock it.
  - Undo/history (back through recent shuffles) protects against losing an outfit you liked; Coolors-style tools treat this as expected, but its presence in Coolors was not verified here.
  - Determinism: shuffle should still be explainable. Each new outfit shows its reason, so shuffle reads as "show me another good one", not as random.
- Stepping through the ranked list (rather than a random draw) keeps quality high and stays explainable; randomness would surface weak outfits, erode trust in the engine and break the project's determinism decision. Coolors' generator is random; StyleVersed only needs to borrow the *feel* (one key, instant, lockable), not the randomness.

### Gaps
- Full Coolors documentation (shortcut list, undo/history, adjust panel, "explore" feed) could not be fetched (403). Undo/redo and URL-encoded palettes are widely known features but are not cited here.
- Huemint (AI palettes with live brand/website mock-ups, locking) and Khroma (train on colours you like, then generate) were not documented within the tool budget; no sourced claims are made about them.
- No user study was found that measures why generator UIs feel engaging; the "why it feels playful" points are design reasoning.

---

## 4. How should explanations be presented (short reason first, details on demand; badges vs sentences)?

### Takeaway
Research supports explanations as a driver of trust and perceived quality, but notes that the goals of explanations can conflict and that effects on trust vary. The practical shape is a one-line, specific reason always visible next to the outfit, with the full rule breakdown one level down (progressive disclosure, no more than two levels).

### Cited Findings
- [Evidence, review framework] Tintarev & Masthoff list seven aims explanations can serve: **transparency, scrutability, trust, effectiveness, persuasiveness, efficiency, satisfaction**, and note these aims "can be incompatible", so designers must prioritise. — [Tintarev & Masthoff, "Evaluating the effectiveness of explanations for recommender systems", UMUAI 2012 (catalogue record)](https://katalog.hcu-hamburg.de/vufind/Search2Record/SPR018283640); original survey: [Tintarev & Masthoff, "A Survey of Explanations in Recommender Systems", ICDE Workshops 2007 (BibSonomy record)](https://www.bibsonomy.org/bibtex/271a1bb1671cf985f890fb963b1f75a4c/aho); chapter: [Tintarev & Masthoff, "Beyond Explaining Single Item Recommendations"](https://cris.maastrichtuniversity.nl/en/publications/beyond-explaining-single-item-recommendations/)
- [Evidence, user study] Kunkel, Donkers, Michael, Barbu & Ziegler (CHI 2019) compared human-written (personal) explanations with system-generated, item-similarity explanations for movie recommendations across two rounds; **explanation quality significantly influenced perceived recommendation quality and trust in the recommendation source.** — [Kunkel et al., "Let Me Explain", CHI 2019 (publisher page)](https://interactivesystems.info/publications/let-me-explain-impact-of-personal-and-impersonal-explanations-on-trust-in-recommender-systems-2019); [DOI record](https://api.crossref.org/works/10.1145%2F3290605.3300717)
- [Evidence, user study] Guesmi et al. (RecSys 2021) examined how level of detail and focus of an explanation affect users' perception across the seven aims. — [Guesmi et al., RecSys 2021 preprint](https://www.uni-due.de/imperia/md/content/soco/guesmi_recsys21_preprint.pdf)
- [Evidence, systematic review] A 2020 systematic review and taxonomy of explanations in decision-support and recommender systems refines the aims (for example, splits satisfaction into ease of use, enjoyment and usefulness). — [Nunes & Jannach-style taxonomy, arXiv 2006.08672](https://arxiv.org/pdf/2006.08672)
- [Evidence, study] A study of "why" and "how" explanations in a literature recommender concluded it is important to distinguish objective transparency from *perceived* transparency; users' sense of understanding does not automatically follow from exposing more detail. — [Justification vs. Transparency, arXiv 2305.17034](https://ar5iv.labs.arxiv.org/html/2305.17034)
- [Evidence, mixed findings; attribution from search summary] A review of empirical XAI user studies reports explanations generally improve *subjective understanding*, while effects on trust and usability are inconsistent. — [Towards Human-centered Design of XAI: A Survey of Empirical Studies, arXiv 2410.21183](https://arxiv.org/pdf/2410.21183) (the "97 studies" figure came from a search summary and should be checked against the paper)
- [Evidence, argument paper] Explanations that only argue *for* a recommendation, with no reasons against, may undermine trust; balanced pros/cons are proposed. — [Why should I not follow you? Reasons For and Reasons Against, arXiv 2009.01953](https://arxiv.org/pdf/2009.01953)
- [Practitioner] Progressive disclosure: keep the first level to what most users need; more than two levels "typically have low usability." — [NN/g, Progressive Disclosure](https://www.nngroup.com/articles/progressive-disclosure/)

### Inferences
- **Layering:** Level 1 is one specific sentence always visible under the outfit ("Navy and grey keep it calm; brown shoes warm it up"). Level 2, on tap, is the rule list with pass/fail marks. No third level.
- **Badges vs sentences:** badges (for example "Smart casual", "Tonal") scan quickly and suit the six alternatives in a grid; the main outfit gets a sentence, since Kunkel et al. tie trust to explanation *quality*, which a short tag can't carry. This is an inference; no study comparing badges against sentences was found.
- **Scrutability is StyleVersed's edge.** Because rules are deterministic, the "check mine" job can show *which* rule a combination breaks and offer a one-tap fix ("Swap to black shoes"), which serves the scrutability and effectiveness aims directly.
- **Balance:** for "check mine", show what works *and* what doesn't (reasons for and against) rather than only praise, in line with arXiv 2009.01953.
- Personal-sounding wording matters: Kunkel et al. found human-written explanations rated higher in quality; StyleVersed's plain-English reasons should read like a knowledgeable friend, not a rule dump.

### Gaps
- Netflix and Spotify "Because you watched / listened to…" patterns were named but no first-party design write-up or test data was retrieved.
- Kunkel et al.'s exact effect sizes and whether personal beat impersonal on trust overall were not retrieved (full text paywalled at ACM); only the abstract-level finding is cited.
- No direct evidence comparing badge-style explanations with sentence-style explanations.
- No NN/g article on recommendation explanations was found in this session.

---

## 5. What makes an output shareable?

### Takeaway
Outputs spread when they say something about the sharer (identity), are visually distinct and ready-made for the platform (story-sized cards, emoji grids), and hide anything private or spoiling while still showing enough to compare. Sharing works best when it is one tap from inside the product.

### Cited Findings
- [Practitioner/press] Spotify turned personal listening data into "striking visuals"; from 2019 Wrapped used a format modelled on social-media stories, which made each card ready to post. — [Fast Company, Spotify Wrapped 2026: inside the design](https://fastcompany.com/91650768/spotify-wrapped-2026-inside-the-design); [Spotify Newsroom, 2025 Wrapped user experience](https://newsroom.spotify.com/2025-wrapped-user-experience/); [Wikipedia, Spotify Wrapped](https://www.wikipedia.com/wiki/Spotify_Wrapped)
- [Practitioner, academic commentary] Clemson marketing faculty link Wrapped's appeal to two needs: **individuality and belonging**. Fortune's analysis frames it around uniqueness and belonging psychology. — [Clemson News, The marketing genius of Spotify Wrapped](https://news.clemson.edu/the-marketing-genius-of-spotify-wrapped/); [Fortune, Why Spotify Wrapped is marketing genius (3 Dec 2025)](https://fortune.com/2025/12/03/why-spotify-wrapped-marketing-genius-individuality-uniqueness-belonging-psychology/)
- [Practitioner/press] Each posted Wrapped card acts as free advertising for Spotify and brings in new users. — [Deseret News, why Spotify Wrapped (5 Dec 2025)](https://www.deseret.com/entertainment/2025/12/05/why-spotify-wrapped-holiday/)
- [Practitioner/press] Wordle's share feature was added after players began posting coloured-square grids themselves; the grid shows performance without spoiling the answer, and everyone solves the same puzzle each day, so results are comparable. — [Smithsonian, Here's why Wordle went viral](https://www.smithsonianmag.com/smart-news/heres-why-the-word-game-wordle-went-viral-180979439/); [Vice, why everyone is tweeting Wordle scores](https://www.vice.com/en/article/pkpkg7/why-is-everyone-tweeting-their-wordle-scores); [Webflow, How Wordle won the internet](https://webflow.com/blog/wordle-design)
- [Practitioner] Coolors palettes are shareable artefacts by default (each palette is a distinct, compact visual of a few swatches); the specific URL-sharing mechanics were not verified because the help pages returned 403. — [MakeUseOf, how to use Coolors](https://www.makeuseof.com/how-to-use-coolors-palette-inspiration/)

### Inferences
- Shareable traits for StyleVersed: (1) a compact, recognisable card (outfit figure + colour swatches + the one-line reason) sized for stories and chats; (2) a URL that reopens the exact outfit (deterministic engine makes this cheap: encode piece IDs in the URL, like a palette URL); (3) an identity hook ("my Friday outfit", "rated 9/10 for smart casual"); (4) no private data needed.
- Wordle's lesson is comparability: a small score or verdict for "check mine" (for example, a rating with rules passed) gives people something to compare and argue about, as long as it stays honest.
- The share step belongs after exploration (Nielsen's "commit on a separate step"), as a single button, not a gate.

### Gaps
- No quantitative data (share rates, referral conversion) for Wrapped, Wordle or Coolors was found; the reasons given are commentary, not measured causes.
- No academic study on shareability of generated design outputs (palettes, outfits) was retrieved.
