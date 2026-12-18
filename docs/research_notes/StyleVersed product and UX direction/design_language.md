# Design language: blending playful and calm-minimal for StyleVersed

Researched 17 Dec 2026. Labels used below:
- **[Team]**: the company's own people or channels (blog, newsroom, style guide, named staff quoted in press).
- **[Commentator]**: design press, reviewers, brand-analysis blogs.
- **[Third-party/weak]**: single unverified secondary source; verify before relying on it.

Several primary pages could not be read this session: Apple HIG (JS-rendered, returned no body), Quartz's Kenya Hara piece and Fast Company's Muji piece (both HTTP 403), muji.com's Hara archive (timed out). Their gaps are listed under each question.

## Q1. What are the documented principles behind each product?

### Takeaway
The team-stated principles have a lot in common. Playful brands (Duolingo, Spotify Wrapped, Airbnb) put personality into characters, motion and a few big moments, and keep the working interface usable ("Fun, alive, and simple"; "enhance that, not get in the way of it"). Calm brands (Muji, Aesop) see restraint as making room for the user: "emptiness", "does not scream", "intimacy". Neither group treats restraint as coldness or play as decoration for its own sake.

### Cited Findings

**Duolingo**
- Typography: the bespoke display face **Feather Bold** was made by Johnson Banks with the Fontsmith foundry as part of a brand refresh. [Commentator] [Creative Bloq](https://www.creativebloq.com/news/feather-bold). The foundry's own case study says Johnson Banks did the refresh together with Duolingo's in-house design and marketing teams. [Team-adjacent: foundry] [Monotype](https://www.monotype.com/es/node/6287)
- The letterforms take cues from Duo the owl's feather-shaped curves and eyebrow flick. [Commentator] [DesignRush](https://www.designrush.com/best-designs/logo/duolingo-logo); [Monotype resource](https://cms-prod.monotype.com/resources/duolingo-custom-font-inspired-their-owl-mascot-duo). One source credits type designer Krista Radoeva (Fontsmith, under Phil Garnham) and dates it to 2019. [Third-party/weak] [Design Your Way](https://www.designyourway.net/blog/duolingo-font/)
- Type pairing: Feather Bold for headlines, **DIN Next Rounded** for body and UI text. [Commentator] [Canny Creative](https://www.canny-creative.com/brand-breakdown/brand/duolingo/)
- Agency framing of the refresh is "Everyone can Duolingo". [Team-adjacent: agency] [Johnson Banks](https://www.johnsonbanks.co.uk/templates/work/duolingo)
- Motion and characters: Duolingo built **Rive** state machines so its "World Characters" lip-sync to speech. They wanted characters to be "lively, engaging study buddies for our learners!" Mouth shapes had to stay "faithful to our Duolingo aesthetic", and each character "needed their own set of shapes for each viseme that followed their unique personalities." Checking that "the viseme designs looked believable when animated" was "the most critical part of the design process." Idle behaviour (nods, blinks, eyebrow moves) keeps characters alive, and they react to right and wrong answers. — [Team] Jasmine Vahidsafa & Kevin Lenzo, [Duolingo blog: World character visemes](https://blog.duolingo.com/world-character-visemes)
- Rive let a small set of assets produce many combinations. It was "what allowed this project to be feasible on a grand scale." [Team] same source. Duolingo's associate creative director of animation, Alex Chopjian: "In Rive the gap between design and finished product is way smaller." [Team, quoted by vendor] [Rive blog](https://rive.app/blog/creative-technologists-duolingo-s-solution-to-the-designer-to-developer-handoff); see also [Rive: Lily video call](https://rive.app/blog/duolingo-s-ai-powered-video-call-brings-lily-to-life)
- Duolingo's design hub also has "Elevating craft: How we refreshed our core tabs" (Leah Lee) and a widget post (Osman Mansur), which I did not read in full. [Team] [Duolingo design hub](https://blog.duolingo.com/hub/design/); [core tabs](https://blog.duolingo.com/core-tabs-redesign/)

**Spotify Wrapped**
- Wrapped 2023 was "all about being raw, playful and honest". "We want you to feel something when you interact with Wrapped." "One of our main considerations is to make sure it maintains its integrity and beauty as it scales from big to small." — [Team] Rasmus Wangelin, Global Head of Brand Design, in [The Brand Identity](https://the-brandidentity.com/interview/raw-playful-and-laced-with-a-chaotic-energy-we-dive-into-the-making-of-spotify-wrapped-2023). The 2023 look had a "Word Art-esque feel" and saturated colour. Users got a character label such as "Vampire" or "Hypnotist". [Commentator] same source.
- Wrapped 2022 used a "generous colour palette": 48 combinations of shapes and colours, "distinct yet clearly related", with each monogram built on a 16×16 grid. "All the shapes have their own motion language as well." "It needs to work everywhere, but it also needs to work in every size." "There's no hiding behind Wrapped. You're gonna have to own it." — [Team] Wangelin, in [It's Nice That 2022](https://www.itsnicethat.com/features/spotify-wrapped-campaign-identity-2022-graphic-design-301122). The global toolkit runs to about 250 pages. [Team] same.
- Story format, official: each story follows a data rule (Minutes Listened, Top Genres, Top Songs, Top Artists, Listening Age, Clubs, and so on). Some stories appear only above a threshold, for example Listening Archive needs more than 20 days of significant listening. Each story is meant to be "accurate", "fair" and "reflective" while keeping "a sense of mystery and magic". Motion example: the "Top 5 Artist Sprint", where artists race across the screen to show month-by-month shifts. Share targets: Facebook, X, LinkedIn, email, copy link. — [Team] [Spotify Newsroom: How your Wrapped is made (2025)](https://newsroom.spotify.com/2025-12-03/how-your-wrapped-is-made/)
- Engineering: animations "add life to the Wrapped campaign, expressing its unique personality through brand and data visualizations." Lottie (Airbnb's JSON format) gives "visual parity across all platforms". Native animations map user data to visuals, such as genre listening frequency to colour intensity. — [Team] [Spotify Engineering 2024](https://engineering.atspotify.com/2024/1/exploring-the-animation-landscape-of-2023-wrapped)
- Fast Company describes Wrapped 2026 as styled like a receipt for listening data, with a new "Sound Status". [Commentator] [Fast Company](https://fastcompany.com/91650768/spotify-wrapped-2026-inside-the-design)
- Critique of later editions exists, for example "What's happened to Spotify Wrapped". [Commentator] [UX Collective](https://uxdesign.cc/whats-happened-to-spotify-wrapped-cdfc32bf56a7)

**Airbnb (2025 relaunch)**
- The icons are "a universal language, and they're playful", with "loads of fun details" users can "geek out" on. An in-house team did the UI, 3D work and illustration. The aim was to "enhance [the existing experience], not get in the way of it" and stay "Fun, alive, and simple." The interface is described as "a smooth animated interface with subtle intensities", with softer, more rounded edges. — [Team] Teo Connor, VP of Design, in [It's Nice That](https://www.itsnicethat.com/articles/airbnb-app-redesign-140525)
- Bloomberg frames the relaunch (and Apple's) as a move away from flat icons toward dimensional, tactile ones. [Commentator] [Bloomberg](https://www.bloomberg.com/news/articles/2025-06-13/apple-airbnb-ditch-flat-app-icons-for-new-3d-ui-design); see also [Hospitality Net](https://www.hospitalitynet.org/opinion/4127228.html) and ["texture era" newsletter](https://onethingnewsletter.substack.com/p/airbnbs-relaunch-and-the-texture). The icons are described as softly rounded pictographs, "like custom emoji". [Commentator] same newsletter.

**Aesop**
- Stores are "a calm retreat". "To offer some intimacy is very important." Customers "feel like they are entering their own home." — [Team] Marianne Lardilleux, director of global retail design. "An Aesop environment does not scream out to passers-by." "Not one aspect of the brand is without intention." — [Team-adjacent] Cyril Marsollier & Wallo Villacorta, designers of the NoMad store. Staff receive Peter Zumthor's *Atmospheres* before projects. Each store responds to its site. The calm is broken by deliberate moments of drama, such as an 18th-century painting in Rome: "sanctuary and stimulation" side by side. — [Wallpaper*](https://www.wallpaper.com/fashion-beauty/aesop-store-design)
- Materials: natural wood, stone, concrete, metal, brass taps, lime plaster. [Commentator] [Wallpaper*](https://www.wallpaper.com/fashion-beauty/aesop-store-design); [Azure](https://www.azuremagazine.com/article/7-aesop-stores-that-elevate-the-urban-apothecary/)
- Packaging: amber bottles, cream labels, black type. The logotype is said to be Optima, with Helvetica Neue for label text, described as "composed, literate and deliberately unglamorous". [Third-party/weak] [Made Good Designs](https://madegooddesigns.com/aesop-brand-guidelines/)
- The name nods to the fabulist and gently mocks the cosmetics industry's tall tales. The brand put money into editorial writing and cultural associations, not celebrity endorsement. [Commentator] [Wikipedia](https://www.wikipedia.org/wiki/Aesop_(brand)); [Brandvm](https://www.brandvm.com/post/aesop-marketing-strategy); see also [Indesignlive: "intellectualising retail"](https://www.indesignlive.com/singapore/articles/aesop-intellectualising-retail)

**Muji / Kenya Hara**
- "We should separate the concepts of emptiness and simplicity." "MUJI's products are empty, not simplistic." "MUJI's products are designed to allow a fantastic freedom for the user." "MUJI is not just a product brand. MUJI is a way of thinking to create a counter concept of everything." "This is empty. The usage of this table can be changed, depending on the context." — [Team] Kenya Hara, art director, in [Design Anthology](https://design-anthology.com/story/kenya-hara-conversation)
- "Emptiness is a creative receptacle", which Hara distinguishes from minimalism. [Commentator reporting Hara] [Quartz](https://qz.com/quartzy/1140182/mujis-design-philosophy-is-emptiness-not-minimalism-says-kenya-hara). Emptiness "is neither literal nor negative. It's a feeling. Calm, quiet, content." [Commentator] [BusinessWorld](https://www.bworldonline.com/?p=197066)
- Hara's essay on Muji's site: the simple form "gives users the freedom to develop their own way of handling an object." [Team, via search snippet; page timed out] [Muji: Hara archive](https://www.muji.com/my/flagship/huaihai755/archive/hara.html). Emptiness sits alongside *su* ("plain", "unadorned"). Hara joined Muji's advisory board in 2001. [Commentator] [Wallpaper*](https://www.wallpaper.com/design-interiors/who-is-kenya-hara); [Muji EU: The art of simple design](https://uk.muji.eu/pages/muji-stories/the-art-of-simple-design.html); [Metropolis](https://metropolismag.com/projects/kenya-hara-breaks-down-muji-unique-appeal/)
- Hara's book *Designing Design* (2007) is available as a course PDF. [Primary text] [CUNY OpenLab PDF](https://openlab.citytech.cuny.edu/comd3504-hd61-spring2022/files/2021/11/Hara_DesigningDesign_2007.pdf)

**Apple**: see Gaps. No primary Apple source could be read this session.

### Inferences
- The common pattern is **personality in a few places, quiet everywhere else**. Airbnb's VP says the playful layer must "enhance... not get in the way". Aesop's designers allow single "moments of drama" inside calm rooms. Spotify packs all its loudness into one yearly event built on a strict grid.
- Duolingo's play depends on **characters that react to the user's state** (right or wrong, speaking or idle), not on random decoration. The equivalent for StyleVersed is motion and voice that respond to the verdict.
- Hara's "emptiness" fits StyleVersed's hero well: the UI is a receptacle and the user's outfit fills it.

### Gaps
- **Apple**: the HIG Motion page returned no body (JS-rendered). I could not verify SF Pro type details, product-page scroll storytelling or HIG motion wording. From background knowledge, unverified: HIG says to use motion purposefully, not gratuitously, and to honour Reduce Motion. Treat these as unverified.
- **Airbnb Cereal** (custom typeface, about 2018, Airbnb Design with Dalton Maag) and the 2022 "Categories" redesign: not verified this session (background knowledge only).
- **Duolingo 2023 refresh specifics** (colour system, shape language, the "streak" and celebration screens): not found in the team sources I reached. The design hub posts were not read in full.
- **Spotify typography**: the 2022 and 2023 pieces name no typefaces. A custom "Spotify Mix" typeface (about 2024) is from background knowledge, unverified.
- **Muji's "this will do" vs "this is what I want"** (often attributed to Muji/Hara): not found in any source fetched. Muji's name meaning "no-brand quality goods" is also background knowledge, unverified here.
- Aesop's own design studio statements on typography were not found. The type details are single-source.

## Q2. How do playful brands stay usable and not childish? How do calm brands avoid feeling cold?

### Takeaway
Playful brands stay grown-up by keeping a strict system (a grid, a type pairing, a toolkit) and by putting clarity ahead of jokes. Calm brands stay warm through tactility, intimacy and craft (natural materials, considered words, small details), and through a deliberate moment of contrast.

### Cited Findings
- Mailchimp's "but not" list: fun but not childish, clever but not silly, powerful but not complicated. "Adding the 'not' part is really important." [Team, 2013-era talk by Kate Kiefer Lee] [SlideShare](https://fr2.slideshare.net/katekiefer/kkl-c-sforum); [Goodreads seminar report](https://www.goodreads.com/author_blog_posts/3875264-report-from-voice-and-tone-seminar-by-kate-kiefer-lee?tab=author)
- "It's always more important to be clear than entertaining." "Don't go out of your way to make a joke—forced humor can be worse than none at all." "If you're unsure, keep a straight face." "We prefer winking to shouting." — [Team] [Mailchimp Voice and Tone](https://styleguide.mailchimp.com/voice-and-tone/)
- Spotify holds a loud campaign together with a 16×16 grid, 48 related colour and shape combinations, and a 250-page toolkit. [Team] [It's Nice That](https://www.itsnicethat.com/features/spotify-wrapped-campaign-identity-2022-graphic-design-301122). Editing needs balance, because cutting elements can lose what makes the design work. [Team, paraphrased] [The Brand Identity](https://the-brandidentity.com/interview/raw-playful-and-laced-with-a-chaotic-energy-we-dive-into-the-making-of-spotify-wrapped-2023)
- Duolingo pairs an expressive display face (Feather Bold) with a calm rounded workhorse (DIN Next Rounded) for UI. [Commentator] [Canny Creative](https://www.canny-creative.com/brand-breakdown/brand/duolingo/)
- Headspace chose a custom Aperçu because it "can shift between playful and clinical tones". It added photography to look more professional while keeping its playful personality. It improved contrast and colour pairings for accessibility. The article notes the tension that a playful persona may seem out of place for serious issues. [Commentator, citing team] [It's Nice That](https://itsnicethat.com/articles/italic-studio-headspace-graphic-design-project-250424); [PRINT](https://www.printmag.com/branding-identity-design/headspaces-refreshed-identity-offerings-signal-new-era-of-empowered-well-being/)
- Aesop's warmth comes from intimacy ("entering their own home"), natural materials and single dramatic objects. [Team] [Wallpaper*](https://www.wallpaper.com/fashion-beauty/aesop-store-design)
- Hara on emptiness: "a feeling. Calm, quiet, content", "neither literal nor negative". [Commentator] [BusinessWorld](https://www.bworldonline.com/?p=197066). "The world at that time considered detail a means of decoration." He sets detail-as-function against this. [Team] [Design Anthology](https://design-anthology.com/story/kenya-hara-conversation)
- Airbnb softens a clean white layout with curved edges, tactile 3D icons and "subtle intensities" of motion. [Team] [It's Nice That](https://www.itsnicethat.com/articles/airbnb-app-redesign-140525)

### Inferences
- **Anti-childish rules for StyleVersed:** keep one display moment per screen, use a sober body face, never let a joke stand in for the reason behind a verdict, and keep characters and illustrations off the outfit itself.
- **Anti-cold rules:** use warm off-whites and paper or fabric texture instead of pure #FFF and grey, write in a human voice (the "reasons" copy), put craft into micro-details such as how a swatch settles, and allow one "drama object" per page (Aesop's painting is a fair analogue for a shareable verdict card).
- Headspace shows that playful brands mature by **adding a sober register** (photography, a wider emotional palette), not by removing play.

### Gaps
- No source measured "childishness" with users. The evidence is designers' stated intent only.

## Q3. Which products successfully blend both, and what do they do?

### Takeaway
Headspace is the best-documented blend: a calm subject, a playful system, one flexible typeface and breath-paced motion. Things 3 is the reviewers' standard for "calm UI with delightful motion". Airbnb 2025 is a calm white layout with playful 3D icons. For Nothing, Arc, Linear, Teenage Engineering and Oura I found little primary material this session.

### Cited Findings
- **Headspace (2024)**: signature orange plus a wider palette "to reflect a fuller range of emotions", set against the "dreary sea of blues and greys" in mental health. Illustrated faces show emotions "beyond a smile". "Breath-driven and abstract animations" "help simplify complex ideas". The brand aims to be "kind, warm and welcoming". — [Commentator citing team] [It's Nice That](https://itsnicethat.com/articles/italic-studio-headspace-graphic-design-project-250424). The design system lives in Figma variables as a single source of truth. [Team/vendor] [Figma blog](https://www.figma.com/blog/building-a-design-system-that-breathes-with-headspace/). Apple feature: [Behind the Design: Headspace](https://developer.apple.com/news/?id=fkfnhq8u) (not read). Brand guidelines: [Standards.site](https://standards.site/examples/headspace)
- **Things 3 (Cultured Code)**: reviewers praise "lovely, unfolding animations [that] keep your place" and the "Magic Plus" button, which adds "a sense of delight to task creation". [Commentator] [MacStories](https://www.macstories.net/reviews/things-3-beauty-and-delight-in-a-task-manager/). Two Apple Design Awards (Cultured Code's own claim) [Team] [culturedcode.com](https://culturedcode.com/), and Mac App of the Year 2026 [Commentator] [SlashGear](https://www.slashgear.com/2338985/apple-2026-mac-app-of-year-award-winner/).
- **Airbnb 2025**: calm, clean white layout, bold type, playful 3D icons with hidden details, soft motion. [Team] [It's Nice That](https://www.itsnicethat.com/articles/airbnb-app-redesign-140525)
- **Nothing**: design director Adam Bates says the language comes from processes, materials and technology, not a fixed rulebook. [Team] [Dezeen 2024](https://www.dezeen.com/2024/02/20/nothing-tech-smartphone-design-adam-bates-interview/). Pei says Phone (3) turns the phone's internal logic into something visual and emotional, and that bringing the hardware language into software (Nothing OS) was "really important". [Team, via press] [Business Today](https://www.businesstoday.in/amp/technology/news/story/we-didnt-build-this-for-everyone-carl-pei-responds-to-nothing-phone-3-backlash-484799-2025-07-16); [Wallpaper* Phone (1)](https://wallpaper.com/technology/nothing-phone-1-what-to-expect)

### Inferences
- What the blends share: **a neutral, quiet base, one saturated signature colour or object, and motion tied to meaning** (breath, a task folding in, a data race). StyleVersed's natural "signature" is the user's outfit colours themselves. The chrome should stay neutral so the garments supply the saturation, as Spotify's genre-to-colour-intensity mapping does with data.
- The Nothing idea "make the internals visible and emotional" maps onto showing the colour reasoning (the palette, the wheel relationship) as a visual artefact instead of hiding it.

### Gaps
- **Arc browser, Linear launch pages, Teenage Engineering, Oura**: no sources fetched (budget). Nothing's Ndot dot-matrix typeface: no source found.

## Q4. Implications for a fashion/colour tool: where to spend the playful budget, where to stay quiet

### Takeaway
Keep the outfit, the colour swatches and the reading text calm, neutral and still. Spend play on a few event moments (reveal, shuffle, verdict, share card), and make every animated moment encode meaning and have a reduced-motion version.

### Cited Findings
- Wrapped puts all its play into a story sequence where each card holds one data idea, and motion encodes data (Artist Sprint; genre frequency to colour intensity). [Team] [Spotify Newsroom](https://newsroom.spotify.com/2025-12-03/how-your-wrapped-is-made/); [Spotify Engineering](https://engineering.atspotify.com/2024/1/exploring-the-animation-landscape-of-2023-wrapped)
- Spotify aims for stories that are "accurate", "fair" and "reflective" with "a sense of mystery and magic". [Team] [Spotify Newsroom](https://newsroom.spotify.com/2025-12-03/how-your-wrapped-is-made/)
- Duolingo's characters react to right and wrong answers, which is feedback, not ornament. [Team] [Duolingo blog](https://blog.duolingo.com/world-character-visemes)
- Muji/Hara: the empty form gives "freedom for the user". [Team] [Design Anthology](https://design-anthology.com/story/kenya-hara-conversation)
- **Accessibility constraints**: WCAG SC 2.3.3 Animation from Interactions is **Level AAA**. It requires that "Motion animation triggered by interaction can be disabled, unless the animation is essential". Sufficient techniques: C39 (CSS `prefers-reduced-motion`), SCR40 (the same query in JS), or a user preference. SC 2.2.2 Pause, Stop, Hide covers animation that starts "automatically". — [Standard] [W3C Understanding 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html). (2.2.2 is Level A and 2.3.1 Three Flashes is Level A. That is background knowledge; the fetched page did not state either level.)
- Spotify's engineering write-up does not mention reduced motion or accessibility. [Team] [Spotify Engineering](https://engineering.atspotify.com/2024/1/exploring-the-animation-landscape-of-2023-wrapped)

### Inferences (proposed StyleVersed rules)
- **Quiet zones (calm budget):** the figure and garments, swatches and hex or colour names, the plain-English reasons text, and forms and filters. Use a neutral warm-white or stone canvas, so no UI chrome competes in hue with garment colours (a colour tool needs a near-achromatic UI). Use one sober text face at a generous reading size. No motion on the figure except a soft crossfade when garments change.
- **Playful budget (spend on 4 moments):**
  1. **Reveal**: a suggested outfit assembles piece by piece (Things-style unfolding). Under reduced motion, a simple fade.
  2. **Shuffle**: a tactile "deal" of garments, like Spotify 2023's solitaire cards or Airbnb's tactile icons. The motion is short and user-triggered.
  3. **Verdict**: an expressive word in the display face plus one reason line, with the tone matched to the result (warm for a good match, gentle for a clash). It works like Duolingo's right/wrong reactions, with no mascot needed.
  4. **Share card**: a Wrapped-style poster built from the user's own palette, on a strict grid, sized for stories. This is the "drama object" (Aesop) and the memorable, shareable piece.
- Everything playful must **encode meaning** (palette relationships, contrast, harmony type), as Spotify maps data to colour intensity, so it never becomes decoration.
- **Reduced motion:** honour `prefers-reduced-motion` globally and offer an in-app toggle. This meets AAA 2.3.3 even though the target is AA, which is cheap insurance. Never autoplay loops longer than 5 s without a pause control (2.2.2). Avoid flashes.
- **Contrast:** brand colour must never carry meaning alone. Verdict states need text plus an icon, not colour only. This matters most because the app is about colour (WCAG 1.4.1 Use of Color, 1.4.3 contrast; background knowledge).

### Gaps
- I found no published case study of a fashion or colour app balancing these registers.
- Whether playful moments improve retention or sharing for a tool like this is not evidenced here. Spotify's success is a campaign, not a utility.

## Q5. Tone of voice: how Duolingo, Mailchimp, Aesop and Muji write

### Takeaway
Mailchimp gives the most usable framework: a fixed voice, a tone that shifts with the reader's state, and clarity over jokes. Aesop and Muji show the calm end: intentional, literate, understated, never shouting. Duolingo's documented voice material is mostly about character personality, not copy rules.

### Cited Findings
- **Mailchimp**: voice is "plainspoken" ("value clarity above all"), "genuine" ("familiar, warm, and accessible"), "translators" ("demystify ... and actually educate") and has "dry humor" ("We prefer winking to shouting"). "The voice doesn't change much from day to day, but the tone changes all the time." Consider the reader's state of mind (relieved, confused) and adjust. "We always bring our customers in on the joke." Use active voice, plain English and positive language. Don't write in the mascot's voice. — [Team] [Mailchimp Voice and Tone](https://styleguide.mailchimp.com/voice-and-tone/); [TL;DR](https://styleguide.mailchimp.com/tldr/). For product announcements or birthday messages "you can show a little more personality and have fun with your copy". [Team] [Mailchimp: voice and tone for email](https://mailchimp.com/resources/voice-and-tone-for-email/)
- **Aesop**: "does not scream out to passers-by", "Not one aspect of the brand is without intention" [Team-adjacent] [Wallpaper*](https://www.wallpaper.com/fashion-beauty/aesop-store-design). Its register is literary and editorial, not standard beauty-ad copy, and the name gently mocks the industry's tall tales. [Commentator] [Wikipedia](https://www.wikipedia.org/wiki/Aesop_(brand)); [Brandvm](https://www.brandvm.com/post/aesop-marketing-strategy)
- **Muji**: plain and unadorned (*su*). The product leaves room for the user, and the user's lifestyle decides its use. [Commentator] [Muji EU](https://uk.muji.eu/pages/muji-stories/the-art-of-simple-design.html); [Design Anthology](https://design-anthology.com/story/kenya-hara-conversation)
- **Duolingo**: characters with distinct personalities, "lively, engaging study buddies". [Team] [Duolingo blog](https://blog.duolingo.com/world-character-visemes)
- **Spotify Wrapped**: "accurate", "fair", "reflective", "mystery and magic". Users get playful identity labels ("Vampire", "Hypnotist"). [Team] [Spotify Newsroom](https://newsroom.spotify.com/2025-12-03/how-your-wrapped-is-made/); [Commentator] [The Brand Identity](https://the-brandidentity.com/interview/raw-playful-and-laced-with-a-chaotic-energy-we-dive-into-the-making-of-spotify-wrapped-2023)

### Inferences (draft StyleVersed voice; illustrative lines, not sourced)
- Use a Mailchimp-style "but not" list: **warm but not gushing, witty but not jokey, confident but not bossy, plain but not clinical.**
- Reasons text (quiet register, Muji and Aesop): "Navy and tan sit opposite each other, so the jacket and chinos each stand out without fighting."
- Verdict (playful register, Wrapped and Duolingo): good match: "That works. Clean contrast, nothing shouting." Clash: "Close. The two greens are near enough to look like a mistake. Try the grey trousers."
- Share card identity labels in the Wrapped style ("The Quiet Contrast", "Earth-Tone Regular") are a playful moment fed by real colour data.
- Rules: no joke in error or accessibility text, no mascot voice, active voice, and give the reason in one sentence before any flourish.

### Gaps
- No primary Duolingo or Aesop copy style guide was found. Aesop's writing guidance is inferred from press.
- I found no verifiable Muji label copy examples this session.
