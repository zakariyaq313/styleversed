# How the engine works

The engine decides which outfits to suggest, and why. It has no AI model and no randomness: the same request always gives the same answer, and every point it makes comes from a named rule.

Here is one real request, for someone who has a white shirt and is dressing for the office:

![A white shirt for the office. It makes about 627,000 combinations with every jacket, trousers and pair of shoes. 198,596 of them pass the 18 gates and are ranked by points. The six shown look different from each other, and ranked 1st, 20th, 24th, 1,087th, 1,247th and 1,325th.](images/engine-request.webp)

1. **Combine** the shirt with every jacket, pair of trousers and pair of shoes.
2. **Remove** the outfits that break a hard rule.
3. **Rank** the rest by points.
4. **Pick six** that look different from each other.

All of this takes less than a tenth of a second on a desktop. The rest of this page goes through the steps in order. The code is in [`src/engine/`](../src/engine/), and every rule and its sources are in [styling-rules.md](styling-rules.md).

## What it knows

- **50 colours.** Each has a role (neutral, earth tone or accent) and an exact value, so the engine can measure how light or strong it is.
- **29 garments** in four slots: jacket, top, trousers and shoes. A suit fills two of them. Each garment has a formality range from 1 (lounge) to 5 (business formal).
- **12 events,** each with the formality it calls for.

Each garment has two lists of colours: the ones shops sell it in, which you can pick, and the ones style sources recommend, which the engine suggests. You can pick a black suit, because you may own one, but the engine never suggests it.

## Judging one outfit

This is the outfit that came first above, and how it got there:

![The first outfit: a navy structured blazer, white casual shirt, khaki chinos and tobacco Derbies. It passes all 18 gates. Its points are 8 for two classic pairings, 8 for garments that suit the office, 3 for office colours, 1 for having no statement colour, 1 for colours of similar strength, 0.5 for a dark jacket over lighter trousers, 0.5 for khaki, and minus 0.25 for being a little dressier than needed. The total is 21.75, first of 198,596.](images/engine-points.webp)

**Gates are the hard rules.** There are 18, and an outfit that fails one is never suggested. They cover pieces that are too formal or too casual for the event or for each other, too many accent colours, and specific clashes, such as brown shoes with a black suit.

**Score terms are the soft rules.** There are 44, and each one adds or takes off points. The largest bonus goes to nine **classic pairings** that most sources agree on, such as a navy jacket with grey trousers, or dark jeans with white sneakers.

**Your answers change the points too:**

- **The event** favours some garments and colours over others. An interview and a wedding are equally formal, but they call for different clothes.
- **The look, the colour approach and the weather** favour what suits them.
- **"No jacket" and colours to avoid** work differently. They remove outfits and leave the order of the rest alone. The weather also removes a few garments, such as shorts in the cold.

Every rule is labelled by how strong its evidence is: **consensus** (most sources agree), **one school** (a respected group, but not everyone) or **heuristic** (a number chosen to turn a convention into code). The app shows all of this on its "How outfits are judged" screen.

## Ranking every outfit, fast

One chosen piece leaves between 396,000 and 630,000 valid outfits when the event is broad. Checking them one at a time took seconds. The engine now ranks them in 70–100 ms on a desktop by never doing the same work twice:

- **Rules about one piece** run once per piece, not once per outfit.
- **Rules about two pieces** run once per pair, and the answer goes in a table. There are 7,743 pairs of trousers and shoes, so half a million outfits need only 7,743 checks. If a pair breaks a hard rule, every outfit containing it is skipped.
- **Rules about three pieces** are rewritten as facts about their pairs. "All three are in one colour family" is the same as "no two are in different families". A few thousand answers then cover every outfit.
- **Every other rule** declares which inputs it reads. Outfits with the same inputs share one answer.
- **Sorting is lazy.** Outfits are grouped by score, and a group is only put in order when someone looks at it.

Outfits with equal scores are separated by a fixed order: darker shoes first, for example, and common colours before rare ones.

A test compares this fast version with the simple one, outfit by outfit, and they must match exactly. Another changes the inputs a rule says it doesn't read, and checks that its answer stays the same.

The ranking runs in a Web Worker, a background thread, so the page never freezes. If you change an answer while it's working, the old result is thrown away.

## When you haven't chosen a piece

**Suggest an outfit** starts with nothing chosen. That would mean ranking about 76 million outfits, which is too slow. So the engine starts from good foundations: each classic pairing that suits the event, plus the garments people mostly wear there. It ranks the outfits around each one and merges the lists into one ranking.

## Choosing the six

The next five scores would mostly be the same outfit in slightly different shades. So the engine goes down the ranking and takes an outfit only if it looks different from the ones already chosen: another jacket colour, another trouser colour, or a jacket where the others have none.

The mix also follows the event. An interview shows mostly suits and blazers. The office welcomes outfits with and without a jacket, so it shows both, which is why the example goes down to 1,325th place. Everything it skips can still be reached by changing a piece.

## The rest of the app uses the same rules

Suggesting an outfit and checking one go through the same rules. These are real results from the engine, for the office:

![Two rows, Suggest and Check, that both pass through the same two columns: the gates, 18 hard rules, and the score terms, 44 soft rules. Suggest starts with many outfits. At the gates some break a rule and are out. The rest get points, and six outfits come out, best first. Check starts with one outfit, yours: a navy blazer, white shirt, khaki chinos and black shoes. It breaks no hard rule, but loses 3 points for black shoes with khaki. It comes out with a verdict and the smallest fix, brown shoes.](images/engine-flow.webp)

- **Suggest** starts with many outfits. The gates remove some, and the points put the rest in order.
- **Check** starts with one, yours. There is nothing to remove or rank, so what the rules say about it becomes the verdict. In this example, the fix turns it into the outfit that Suggest puts first.

The other features use the same rules:

- **Changing a piece** ranks the options for that piece and keeps everything else as it is.
- **Check my outfit** says whether the outfit works. If it doesn't, the biggest problem comes first, then the smallest change that would fix it. Each fix is checked again before it's offered.
- **Nothing fits** appears when no outfit works with your pieces. It names the fewest pieces that explain why, and the events that would suit them.
- **The explanation** comes from the same points. An outfit gets a name, such as Balanced Neutrals, a one-sentence reason, and a list of what counts in its favour.

## How it's tested

- **Known outfits** from the style sources must pass, and known mistakes must fail for the right reason.
- **Known preferences** must hold, such as "with mid-grey wool trousers, espresso Derbies rank above black ones". Any change to the points has to keep these true.
- **Random requests** check what must always be true: no suggestion breaks a hard rule, avoided colours never appear, and every fix works.
- **Speed** has its own test, which fails if ranking gets much slower.

## Where judgement comes in

The engine has no special cases for particular outfits. The judgement is in the rules, and it's written down. The points and limits are chosen, not taken from a source, so they're marked as heuristic and held in place by the tests. Where sources disagree, [decisions.md](decisions.md) records which side was taken and why. Two of those choices are left to the visitor: which tradition of shoe colours to follow, and whether warm and cool colours should match.

## Code map

| File | What it does |
|---|---|
| `resolve.ts` | Turns garment and colour ids into full pieces |
| `rules.ts`, `gates.ts`, `score.ts` | The shape of a rule, the gates, the score terms and the classic pairings |
| `events.ts`, `looks.ts`, `weather.ts`, `prefs.ts` | How your answers change the ranking |
| `enumerate.ts`, `rank.ts` | Ranks every outfit around your pieces |
| `whole.ts` | Suggest an outfit, with nothing chosen |
| `diversify.ts` | Chooses the six |
| `swaps.ts` | The options for one piece |
| `strategies.ts`, `explain.ts` | Names and reasons |
| `stamp.ts` | Which outfits are stamped "Classic." or "Effortless." |
| `check.ts`, `odds.ts`, `stuck.ts` | Check my outfit, and Nothing fits |
| `service.ts`, `worker.ts`, `client.ts` | The worker, and the page's side of it |
