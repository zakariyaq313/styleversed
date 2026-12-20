import { describe, expect, it } from 'vitest';
import type { ColorId } from '../data/colors';
import { GATES } from '../engine/gates';
import { SCORE_TERMS } from '../engine/score';
import { createService, type Shown } from '../engine/service';
import { resolve } from '../engine/resolve';
import { INITIAL_ANSWERS, type Answers, type PieceSlot } from './answers';
import {
  altCards,
  announcement,
  applyFix,
  askOf,
  backLabel,
  checkIds,
  checkRows,
  checkView,
  contextOf,
  fixCards,
  editorRows,
  emptyText,
  eventOptions,
  eyebrow,
  forText,
  ownColors,
  pendingLine,
  roughNote,
  shownText,
  stageAnnouncement,
  stageReason,
  swapAnnouncement,
  swapOptions,
  swapTitle,
  tagLine,
} from './results';

const find = (pieces: Answers['pieces'], event = 'dinner'): Answers => ({
  ...INITIAL_ANSWERS,
  step: 'results',
  path: 'find',
  event,
  pieces,
});

const whiteOxford: Answers['pieces'] = {
  top: { garmentId: 'ocbd', color: { kind: 'library', id: 'optic-white' } },
};

/** The first of a list that the test knows isn't empty. */
function first<T>(items: readonly T[]): T {
  const [item] = items;
  if (item === undefined) throw new Error('empty');
  return item;
}

function picksFor(answers: Answers): Shown[] {
  const ask = askOf(answers);
  if (!ask) throw new Error('no ask');
  const reply = createService().handle({ id: 1, kind: 'results', ask });
  if (reply.kind !== 'results') throw new Error(reply.kind);
  return reply.picks;
}

describe('askOf', () => {
  it('turns the find answers into a ranking request at the event’s occasion', () => {
    expect(askOf(find(whiteOxford))).toEqual({
      path: 'find',
      chosen: { top: { garmentId: 'ocbd', colorId: 'optic-white' } },
      ctx: { occasion: 'smart-casual', event: 'dinner' },
    });
  });

  it('leaves the colour free for “Any colour”, and judges your own colour as its pairing', () => {
    const ask = askOf(
      find({
        top: { garmentId: 'ocbd', color: null },
        footwear: {
          garmentId: 'penny-loafer',
          color: { kind: 'custom', oklch: [0.4, 0.08, 40], pairedAs: 'chocolate' },
        },
      }),
    );
    expect(ask).toMatchObject({
      chosen: {
        top: { garmentId: 'ocbd' },
        footwear: { garmentId: 'penny-loafer', colorId: 'chocolate' },
      },
    });
    expect(ask?.path === 'find' && ask.chosen.top).toEqual({ garmentId: 'ocbd' });
  });

  it('passes the style options on only when they differ from the defaults', () => {
    const english = { shoeSchool: 'english', temperatureMatched: false } as const;
    expect(askOf({ ...find(whiteOxford), style: english })?.ctx).toEqual({
      occasion: 'smart-casual',
      event: 'dinner',
      options: english,
    });
  });

  it('asks for whole outfits by the event alone', () => {
    expect(askOf({ ...find({}, 'client'), path: 'whole' })).toEqual({
      path: 'whole',
      ctx: { occasion: 'business-formal', event: 'client' },
    });
  });

  it('has nothing to ask before the event is chosen, or on the check path', () => {
    expect(askOf({ ...find(whiteOxford), event: null })).toBeNull();
    expect(askOf({ ...find(whiteOxford), path: 'check' })).toBeNull();
    expect(askOf(find({}))).toBeNull();
  });
});

describe('ownColors', () => {
  it('shows your own colour on your piece, and on both halves of your suit', () => {
    const deep = [0.3, 0.1, 20] as const;
    expect(
      ownColors(
        find({
          layer: {
            garmentId: 'suit',
            color: { kind: 'custom', oklch: deep, pairedAs: 'burgundy' },
          },
        }),
      ),
    ).toEqual({ layer: deep, bottom: deep });
    expect(ownColors(find(whiteOxford))).toEqual({});
  });
});

describe('the stage line and tags', () => {
  it('reads like the design: best match first, then its number, out of every outfit', () => {
    expect(eyebrow(0, 214)).toBe('BEST MATCH · 01 OF 214');
    expect(eyebrow(11, 412_345)).toBe('NO. 12 OF 412,345');
  });

  it('after a swap, names the outfit it came from instead of claiming its rank', () => {
    expect(eyebrow(2, 214, true)).toBe('YOUR SWAP · FROM NO. 03');
    expect(backLabel(2)).toBe('Back to No. 03');
  });

  it('says what is being ranked while a change is on its way', () => {
    expect(pendingLine('wedding')).toBe('RANKING FOR WEDDING GUEST…');
    expect(pendingLine('none')).toBe('RANKING…');
    expect(pendingLine(null)).toBe('RANKING…');
  });

  it('writes the contrast band and the formality level as one line of text', () => {
    expect(tagLine({ contrast: 'high', level: 3, classic: true })).toBe(
      'High contrast · Formality 3 of 5',
    );
    expect(tagLine({ contrast: 'balanced', level: 4, classic: false })).toBe(
      'Balanced contrast · Formality 4 of 5',
    );
  });
});

describe('alternative cards', () => {
  const answers = find(whiteOxford);
  const picks = picksFor(answers);
  const best = first(picks);
  const cards = altCards(picks, answers, best.ids, 0);
  const at = (ids: Shown['ids'], rank: number): Shown => ({
    ...best,
    ids,
    rank,
    key: String(rank),
  });
  const stage: Shown['ids'] = {
    layer: ['sport-coat', 'navy'],
    top: ['ocbd', 'optic-white'],
    bottom: ['chinos', 'khaki'],
    footwear: ['derby', 'tobacco'],
  };

  it('numbers each card by its rank and strategy, and marks the one on stage', () => {
    expect(cards).toHaveLength(6);
    expect(cards[0]?.onStage).toBe(true);
    expect(cards[0]?.sub).toBe(`01 · ${best.strategy.name}`);
    const second = String((picks[1]?.rank ?? 0) + 1).padStart(2, '0');
    expect(cards[1]?.sub).toMatch(new RegExp(`^${second} · `));
    expect(cards[1]?.onStage).toBe(false);
  });

  it('names the card on stage by every suggested piece, outside in, never yours', () => {
    const named = altCards([at(stage, 0)], answers, stage, 0)[0];
    expect(named?.name).toBe('Navy structured blazer, khaki chinos, tobacco open formal lace-ups');
    expect(named?.same).toBeNull();
    for (const card of cards) expect(card.name).not.toMatch(/casual shirt/i);
  });

  it('leads with what differs from the stage and puts what it shares on a “Same …” line', () => {
    const other = at({ ...stage, footwear: ['penny-loafer', 'chocolate'] }, 7);
    const card = altCards([at(stage, 0), other], answers, stage, 0)[1];
    expect(card?.name).toBe('Chocolate leather loafers');
    expect(card?.same).toBe('Same navy structured blazer and khaki chinos');
  });

  it('says “No jacket” when the stage has one and the card doesn’t', () => {
    const bare = at({ ...stage, layer: null }, 3);
    const card = altCards([at(stage, 0), bare], answers, stage, 0)[1];
    expect(card?.name).toBe('No jacket');
    expect(card?.same).toBe('Same khaki chinos and tobacco open formal lace-ups');
  });

  it('compares with the stage after a swap, when no card is on stage', () => {
    const swapped = { ...stage, bottom: ['chinos', 'navy'] } as Shown['ids'];
    const card = altCards([at(stage, 0)], answers, swapped, null)[0];
    expect(card?.onStage).toBe(false);
    expect(card?.name).toBe('Khaki chinos');
  });

  it('says so when nothing is suggested', () => {
    const all = find({
      top: { garmentId: 'ocbd', color: { kind: 'library', id: 'optic-white' } },
      bottom: { garmentId: 'chinos', color: { kind: 'library', id: 'navy' } },
      footwear: { garmentId: 'penny-loafer', color: { kind: 'library', id: 'chocolate' } },
    });
    const top = first(picksFor(all));
    const bare = { ...top, ids: { ...top.ids, layer: null } };
    expect(altCards([bare], all, bare.ids, null)[0]?.name).toBe('Your pieces as they are');
  });
});

describe('editor rows', () => {
  it('lists jacket, top, bottom and shoes, outside in, as yours or suggested', () => {
    const answers = find(whiteOxford);
    const rows = editorRows(resolve(first(picksFor(answers)).ids), answers);
    expect(rows.map((r) => r.slot)).toEqual(['layer', 'top', 'bottom', 'footwear']);
    expect(rows[1]).toMatchObject({
      tag: 'Top · Yours',
      mine: true,
      text: 'Casual shirt · Optic White',
    });
    expect(rows[2]?.tag).toBe('Bottom · Suggested');
    expect(rows[3]?.tag).toBe('Shoes · Suggested');
  });

  it('offers Change for your pieces, Swap for suggested ones and Add for no jacket', () => {
    const answers = find(whiteOxford);
    const withJacket = resolve({
      layer: ['sport-coat', 'navy'],
      top: ['ocbd', 'optic-white'],
      bottom: ['chinos', 'khaki'],
      footwear: ['derby', 'tobacco'],
    });
    expect(editorRows(withJacket, answers).map((r) => r.action)).toEqual([
      'Swap',
      'Change',
      'Swap',
      'Swap',
    ]);
    const noJacket = resolve({
      top: ['ocbd', 'optic-white'],
      bottom: ['chinos', 'navy'],
      footwear: ['penny-loafer', 'chocolate'],
    });
    expect(editorRows(noJacket, answers)[0]?.action).toBe('Add');
  });

  it('shows a missing jacket as optional, and a suit as one row in the jacket’s place', () => {
    const answers = find(whiteOxford);
    const noJacket = resolve({
      top: ['ocbd', 'optic-white'],
      bottom: ['chinos', 'navy'],
      footwear: ['penny-loafer', 'chocolate'],
    });
    expect(editorRows(noJacket, answers)[0]).toMatchObject({
      tag: 'Jacket · optional',
      text: 'No jacket',
      color: null,
    });
    const suited = resolve({
      layer: ['suit', 'navy'],
      top: ['dress-shirt', 'optic-white'],
      footwear: ['oxford', 'black'],
    });
    const rows = editorRows(suited, answers);
    expect(rows.map((r) => r.slot)).toEqual(['layer', 'top', 'footwear']);
    expect(rows[0]).toMatchObject({ tag: 'Suit · Suggested', text: 'Suit · Navy' });
  });

  it('names your own colour by its description', () => {
    const answers = find({
      top: {
        garmentId: 'ocbd',
        color: { kind: 'custom', oklch: [0.45, 0.15, 25], pairedAs: 'red' },
      },
    });
    const outfit = resolve({
      top: ['ocbd', 'red'],
      bottom: ['chinos', 'navy'],
      footwear: ['penny-loafer', 'chocolate'],
    });
    expect(editorRows(outfit, answers)[1]?.text).toMatch(/^Casual shirt · Your colour \(.+\)$/);
    expect(editorRows(outfit, answers)[1]?.color).toEqual([0.45, 0.15, 25]);
  });
});

function swapsFor(answers: Answers, stage: Shown, slot: PieceSlot, limit?: number) {
  const ask = askOf(answers);
  if (!ask) throw new Error('no ask');
  const service = createService();
  const results = service.handle({ id: 1, kind: 'results', ask });
  if (results.kind !== 'results') throw new Error(results.kind);
  const reply = service.handle({
    id: 2,
    kind: 'swaps',
    listId: results.listId,
    stage: stage.ids,
    slot,
    ...(limit === undefined ? {} : { limit }),
  });
  if (reply.kind !== 'swaps') throw new Error(reply.kind);
  return reply;
}

describe('swap lists', () => {
  const answers = find(whiteOxford);
  const best = first(picksFor(answers));
  const stage = resolve(best.ids);
  const shoes = swapsFor(answers, best, 'footwear', 5);

  it('names each option as “Garment · Colour”, marks the one on stage and the best', () => {
    const options = swapOptions(shoes.rows, 'footwear', stage);
    expect(options).toHaveLength(5);
    for (const o of options) expect(o.text).toMatch(/^[A-Z][a-z].* · [A-Z]/);
    const onStage = options.filter((o) => o.selected);
    expect(onStage).toHaveLength(1);
    expect(onStage[0]?.state).toBe('On stage');
    expect(onStage[0]?.text).toBe(`${stage.footwear.garment.name} · ${stage.footwear.color.name}`);
    // The outfit on stage is the best match, so its shoes top the list and say so once.
    expect(options[0]?.state).toBe('On stage');
    expect(options.filter((o) => o.state === 'Best')).toHaveLength(0);
  });

  it('labels the first option Best when it isn’t the one on stage', () => {
    const other = {
      ...best,
      ids: { ...best.ids, footwear: first(shoes.rows.slice(1)).ids.footwear },
    };
    const options = swapOptions(shoes.rows, 'footwear', resolve(other.ids));
    expect(options[0]?.state).toBe('Best');
  });

  it('offers no jacket as an option for the jacket, with an empty chip', () => {
    const jackets = swapsFor(answers, best, 'layer');
    const options = swapOptions(jackets.rows, 'layer', stage);
    const none = options.find((o) => o.text === 'No jacket');
    expect(none?.color).toBeNull();
  });

  it('titles the first five by their colours, out of every option (D38)', () => {
    const five = shoes.rows.slice(0, 5);
    const colours = new Set(five.map((r) => r.ids.footwear[1])).size;
    expect(colours).toBe(5);
    expect(swapTitle(five, 'footwear', 75, 'Shoes')).toBe('5 colours · 75 options for the shoes');
  });

  it('titles a list with repeated colours, or the whole list, by its count', () => {
    const one = first(shoes.rows);
    const twice = [one, { ...one, key: 'again' }];
    expect(swapTitle(twice, 'footwear', 23, 'Shoes')).toBe('Best 2 of 23 for the shoes');
    expect(swapTitle(shoes.rows.slice(0, 3), 'footwear', 3, 'Shoes')).toBe(
      '3 options for the shoes',
    );
    expect(swapTitle([one], 'footwear', 1, 'Shoes')).toBe('1 option for the shoes');
  });

  it('puts the event between what the outfit does and the pieces that do it (D39)', () => {
    const shown = first(shoes.rows);
    expect(stageReason(shown, 'dinner')).toBe(`${shown.effect} for dinner out: ${shown.detail}.`);
    expect(stageReason(shown, 'none')).toBe(shown.reason);
    expect(stageReason(shown, null)).toBe(shown.reason);
  });

  it('announces an outfit picked from the alternatives or See all, with its rank', () => {
    expect(stageAnnouncement(first(shoes.rows), 6)).toMatch(
      /^No\. 07\. [A-Z].+: optic white casual shirt, .+\.$/,
    );
  });

  it('announces the outfit a swap puts on stage', () => {
    expect(swapAnnouncement(first(shoes.rows))).toMatch(
      /^[A-Z].+: optic white casual shirt, .+\.$/,
    );
  });
});

describe('an empty result', () => {
  it('names the one choice to loosen and what it brings back', () => {
    expect(
      emptyText({
        gate: null,
        release: { slot: 'footwear', what: 'colour', restores: 1234 },
        pref: null,
      }),
    ).toBe('Leave your shoes’ colour open and 1,234 outfits fit.');
    expect(
      emptyText({ gate: null, release: { slot: 'top', what: 'piece', restores: 8 }, pref: null }),
    ).toBe('Leave out your top and 8 outfits fit.');
    expect(emptyText(null)).toBe('Try a different piece, or a different event.');
  });
});

describe('the rough-pairing line', () => {
  it('appears only when your own colour is far from every named colour', () => {
    const far = find({
      top: {
        garmentId: 'ocbd',
        color: { kind: 'custom', oklch: [0.85, 0.3, 140], pairedAs: 'sage' },
      },
    });
    expect(roughNote(far)).toBe(
      'Your casual shirt’s colour isn’t close to any colour our rules know, so these pairings are approximate.',
    );
    const close = find({
      top: {
        garmentId: 'ocbd',
        color: { kind: 'custom', oklch: [0.97, 0.005, 110], pairedAs: 'optic-white' },
      },
    });
    expect(roughNote(close)).toBeNull();
    expect(roughNote(find(whiteOxford))).toBeNull();
  });
});

describe('words around the list', () => {
  it('says what the list is for', () => {
    expect(forText(find(whiteOxford))).toBe('For your Optic White casual shirt at Dinner out.');
    expect(forText(find({ top: { garmentId: 'ocbd', color: null } }, 'none'))).toBe(
      'For your casual shirt.',
    );
    expect(forText({ ...find({}, 'client'), path: 'whole' })).toBe('For Client meeting.');
  });

  it('counts what See all is showing', () => {
    expect(shownText(20, 1234, null)).toBe('Showing 20 of 1,234');
    expect(shownText(40, 1234, 'soft')).toBe('Showing 40 soft-contrast outfits');
    expect(shownText(3, 1234, 'balanced')).toBe('Showing 3 balanced outfits');
  });

  it('announces a new result by its name, its pieces and the alternatives', () => {
    expect(announcement(first(picksFor(find(whiteOxford))), 5)).toMatch(
      /^[A-Z].+: optic white casual shirt, .+\. 5 alternatives\.$/,
    );
  });

  it('offers every event as step 2 does: grouped, with its level and what it is for', () => {
    const options = eventOptions();
    expect(options).toHaveLength(13);
    expect(options[0]).toEqual({
      id: 'office',
      plain: 'Everyday office',
      term: 'Business casual',
      tell: 'Desk days and team meetings',
      group: 'Work',
    });
    expect(options.at(-1)).toMatchObject({ id: 'none', plain: 'No particular event', term: '' });
    expect([...new Set(options.map((o) => o.group))]).toEqual(['Work', 'Social', 'Everyday', 'Or']);
  });
});

const checkOf = (pieces: Answers['pieces'], event = 'dinner'): Answers => ({
  ...INITIAL_ANSWERS,
  step: 'results',
  path: 'check',
  event,
  pieces,
});

const lib = (garmentId: string, id: ColorId) => ({
  garmentId,
  color: { kind: 'library' as const, id },
});

/** A tee, khaki chinos and black loafers at dinner: the design's check example. */
const teeOutfit = checkOf({
  top: lib('crew-tee', 'ecru'),
  bottom: lib('chinos', 'khaki'),
  footwear: lib('penny-loafer', 'black'),
});

function verdictFor(a: Answers) {
  const ids = checkIds(a);
  const ctx = contextOf(a);
  if (!ids || !ctx) throw new Error('no outfit');
  const reply = createService().handle({ id: 1, kind: 'check', outfit: ids, ctx });
  if (reply.kind !== 'check') throw new Error(reply.kind);
  return { ids, verdict: reply.verdict };
}

/** These only ever add to a score, or (event-lean) only rank, so Check has nothing to say. */
const NEVER_REPORTED = [
  'canon',
  'event-lean',
  'event-colour',
  'event-accent',
  'look',
  'colour-approach',
  'weather-suits',
  'weather-colour',
  'look-no-jacket',
  'restraint',
  'R11-oxblood-with-navy',
  'N4-dark-over-light',
  'N5-grey-odd-trouser',
];

describe('the check result', () => {
  it('reads the outfit you entered, a suit once', () => {
    expect(checkIds(teeOutfit)).toEqual({
      layer: null,
      top: ['crew-tee', 'ecru'],
      bottom: ['chinos', 'khaki'],
      footwear: ['penny-loafer', 'black'],
    });
    const suited = checkOf({
      layer: lib('suit', 'navy'),
      top: lib('dress-shirt', 'optic-white'),
      footwear: lib('oxford', 'black'),
    });
    expect(checkIds(suited)?.bottom).toBeNull();
    expect(checkIds(checkOf({ top: lib('ocbd', 'navy') }))).toBeNull();
  });

  it('counts what to look at, colours first as a pass, each issue with its source', () => {
    const { ids, verdict } = verdictFor(teeOutfit);
    const view = checkView(verdict, resolve(ids), teeOutfit, false);
    expect(view.eyebrow).toBe('YOUR OUTFIT · CHECKED FOR DINNER OUT');
    expect(view.title).toBe('Two things to look at');
    expect(view.items[0]).toEqual({
      pass: true,
      title: 'Colours: soft contrast',
      text: 'Ecru over khaki is a quiet, tonal pairing.',
      source: null,
    });
    expect(view.items[1]).toMatchObject({
      pass: false,
      title: 'Black shoes with khaki',
      source: 'One school: Ape to Gentleman, Gentleman’s Gazette, Flusser.',
    });
    expect(view.items[1]?.text).toMatch(/^Black leather reads business/);
    expect(view.tags).toBe('Soft contrast');
    expect(view.announcement).toBe('Two things to look at.');
  });

  it('says so when nothing pulls against the event, and when a change did it', () => {
    const fine = checkOf({
      top: lib('ocbd', 'optic-white'),
      bottom: lib('chinos', 'navy'),
      footwear: lib('penny-loafer', 'chocolate'),
    });
    const { ids, verdict } = verdictFor(fine);
    const view = checkView(verdict, resolve(ids), fine, false);
    expect(view.title).toBe('This works');
    expect(view.reason).toBe('Nothing here pulls against Dinner out. Wear it as it is.');
    expect(checkView(verdict, resolve(ids), fine, true).reason).toBe(
      'Nothing here pulls against Dinner out. That change did it.',
    );
  });

  it('names a piece that is never right at the event, and offers a swap', () => {
    const dressy = checkOf(
      {
        top: lib('dress-shirt', 'light-blue'),
        bottom: lib('chinos', 'khaki'),
        footwear: lib('suede-loafer', 'tobacco'),
      },
      'weekend',
    );
    const { ids, verdict } = verdictFor(dressy);
    const view = checkView(verdict, resolve(ids), dressy, false);
    expect(view.items.map((i) => i.title)).toContain('Out of place at this event');
    expect(view.reason).toBe(
      'The colours sit well together. One piece pulls against Weekend out; a small change below fixes it.',
    );
  });

  it('names a missing jacket where the event needs one', () => {
    const bare = checkOf(
      {
        top: lib('dress-shirt', 'light-blue'),
        bottom: lib('wool-trousers', 'navy'),
        footwear: lib('oxford', 'espresso'),
      },
      'wedding',
    );
    const { ids, verdict } = verdictFor(bare);
    const view = checkView(verdict, resolve(ids), bare, false);
    expect(view.items.map((i) => i.title)).toContain('No jacket');
    expect(view.reason).toMatch(/^The colours sit well together\. One thing pulls against Wedding/);
  });

  it('has a heading for every rule Check can report', () => {
    const { ids, verdict } = verdictFor(teeOutfit);
    const unnamed = [...GATES, ...SCORE_TERMS]
      .map((r) => r.id)
      .filter((ruleId) => {
        const issue = {
          ruleId,
          kind: 'penalty',
          note: 'x',
          school: 'heuristic',
          source: 'x',
        } as const;
        const view = checkView({ ...verdict, issues: [issue] }, resolve(ids), teeOutfit, false);
        return view.items[1]?.title === 'Something to look at';
      });
    expect(unnamed).toEqual(NEVER_REPORTED);
  });

  it('names the pieces outside the event’s range, as the design does', () => {
    const joggers = checkOf(
      {
        top: lib('polo', 'navy'),
        bottom: lib('sweatpants', 'charcoal'),
        footwear: lib('leather-sneaker', 'optic-white'),
      },
      'office',
    );
    const { ids, verdict } = verdictFor(joggers);
    const titles = checkView(verdict, resolve(ids), joggers, false).items.map((i) => i.title);
    expect(titles).toContain('The joggers are more casual than Everyday office');
    const two = checkOf(
      {
        top: lib('polo', 'coral'),
        bottom: lib('sweatpants', 'navy'),
        footwear: lib('running-sneaker', 'black'),
      },
      'office',
    );
    const both = verdictFor(two);
    expect(checkView(both.verdict, resolve(both.ids), two, false).items[1]?.title).toBe(
      'The joggers and running shoe are more casual than Everyday office',
    );
  });

  it('offers each fix by the piece it brings, then both together', () => {
    const { ids, verdict } = verdictFor(teeOutfit);
    const cards = fixCards(verdict, null);
    expect(cards[0]).toMatchObject({ name: 'Tobacco leather loafer', sub: 'Fixes the shoes' });
    for (const card of cards) expect(card.outfit).not.toEqual(ids);
  });

  it('applies a fix to your answers, and offers the way back first', () => {
    const { verdict } = verdictFor(teeOutfit);
    const fix = first(verdict.fixes);
    const applied = applyFix(teeOutfit, fix);
    expect(applied.pieces.footwear).toEqual(lib('penny-loafer', 'tobacco'));
    expect(applied.pieces.top).toEqual(teeOutfit.pieces.top);
    const after = verdictFor(applied);
    const cards = fixCards(after.verdict, teeOutfit);
    expect(cards[0]).toMatchObject({
      back: true,
      name: 'Back to what you had',
      sub: 'Ecru T-shirt, Khaki chinos, Black leather loafer',
    });
  });
});

describe('the check result with your own colour', () => {
  it('names it as yours in the colours line', () => {
    const own = checkOf({
      top: {
        garmentId: 'ocbd',
        color: { kind: 'custom', oklch: [0.45, 0.15, 25], pairedAs: 'red' },
      },
      bottom: lib('chinos', 'navy'),
      footwear: lib('penny-loafer', 'chocolate'),
    });
    const { ids, verdict } = verdictFor(own);
    expect(checkView(verdict, resolve(ids), own, false).items[0]?.text).toMatch(
      /^Your .+ over navy is /,
    );
  });
});

describe('the check editor rows, from the pieces you entered', () => {
  const suited = checkOf({
    layer: lib('suit', 'navy'),
    top: lib('dress-shirt', 'optic-white'),
    footwear: lib('oxford', 'black'),
  });

  it('match the rows of the checked outfit when every piece is complete', () => {
    for (const a of [teeOutfit, suited]) {
      const ids = checkIds(a);
      if (!ids) throw new Error('expected a complete outfit');
      expect(checkRows(a)).toEqual(editorRows(resolve(ids), a));
    }
  });

  it('say what is missing while you change a piece', () => {
    const noColour = checkOf({ ...teeOutfit.pieces, top: { garmentId: 'ocbd', color: null } });
    expect(checkRows(noColour)[1]).toMatchObject({
      slot: 'top',
      tag: 'Top · Yours',
      text: 'Casual shirt · Choose a colour',
      color: null,
      action: 'Change',
      missing: true,
    });
    // A suit swapped for a jacket leaves the trousers to choose.
    const jacketed = checkOf({ ...suited.pieces, layer: lib('sport-coat', 'navy') });
    expect(checkRows(jacketed).map((r) => [r.slot, r.text, r.missing])).toEqual([
      ['layer', 'Structured blazer · Navy', false],
      ['top', 'Formal shirt · Optic White', false],
      ['bottom', 'Choose a bottom', true],
      ['footwear', 'Closed formal lace-up · Black', false],
    ]);
  });

  it('offer to add a jacket when there is none', () => {
    expect(checkRows(teeOutfit)[0]).toMatchObject({
      slot: 'layer',
      text: 'No jacket',
      action: 'Add',
      missing: false,
    });
  });
});
