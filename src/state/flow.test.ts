import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { EVENTS } from '../data/occasions';
import { AVOIDABLE } from '../engine/prefs';
import type { OutfitIds } from '../engine/resolve';
import { askOf, contextOf, flowReducer, goTo, readFlow, START, writeFlow, type Flow } from './flow';
import { HOW_OPTIONS, NO_PREFERENCE, type How } from './how';
import { dressed, readiness, type Mine } from './pieces';

const where: Flow = { ...START, screen: 'where' };
const RUGGED: How = { ...NO_PREFERENCE, look: 'rugged', avoid: ['pink-red'] };

const oneOf = <T>(options: readonly { value: T }[]) =>
  fc.constantFrom(...options.map((o) => o.value));
const anyHow: fc.Arbitrary<How> = fc.record({
  jacket: oneOf(HOW_OPTIONS.jacket),
  weather: oneOf(HOW_OPTIONS.weather),
  look: oneOf(HOW_OPTIONS.look),
  colour: oneOf(HOW_OPTIONS.colour),
  avoid: fc.subarray([...AVOIDABLE]),
});
const DENIM: OutfitIds = {
  layer: null,
  top: ['ocbd', 'optic-white'],
  bottom: ['jeans', 'indigo-rinse'],
  footwear: ['leather-sneaker', 'optic-white'],
};
const SUIT: OutfitIds = { ...DENIM, layer: ['suit', 'navy'], bottom: null };
const CHINOS: Mine = { bottom: ['chinos', 'teal'] };
const SUITED: Mine = { layer: ['suit', 'navy'], footwear: ['oxford', 'black'] };
const WHOLE: Mine = { ...SUITED, top: ['dress-shirt', 'optic-white'] };
const asksWhere = ({ tool, pieces }: Pick<Flow, 'tool' | 'pieces'>) =>
  tool === 'suggest' || (tool === 'check' ? dressed(pieces) : readiness(pieces) === 'ready');
const anyFlow: fc.Arbitrary<Flow> = fc
  .record({
    screen: fc.constantFrom('where' as const, 'how' as const, 'result' as const, 'judged' as const),
    tool: fc.constantFrom('suggest' as const, 'complete' as const, 'check' as const),
    pieces: fc.constantFrom<Mine>({}, CHINOS, SUITED, WHOLE),
    event: fc.constantFrom(null, ...EVENTS.map((e) => e.id)),
    time: fc.constantFrom('any' as const, 'day' as const, 'evening' as const),
    how: anyHow,
    outfit: fc.constantFrom(null, DENIM, SUIT),
    style: fc.record({
      shoeSchool: fc.constantFrom('continental' as const, 'english' as const),
      temperatureMatched: fc.boolean(),
    }),
  })
  .map((f) => ({
    ...f,
    outfit: f.event && f.tool !== 'check' ? f.outfit : null,
    pieces: f.tool === 'suggest' ? {} : f.pieces,
    screen:
      f.screen === 'judged'
        ? f.screen
        : !asksWhere(f)
          ? ('pieces' as const)
          : f.event && !(f.tool === 'check' && f.screen === 'how')
            ? f.screen
            : ('where' as const),
    how:
      f.tool === 'check'
        ? NO_PREFERENCE
        : f.tool === 'complete' && f.pieces.layer
          ? { ...f.how, jacket: 'either' as const }
          : f.how,
    time: f.event === 'wedding' ? f.time : 'any',
  }));

describe('the flow in the address', () => {
  it('reads back exactly what it wrote, for any answers', () => {
    fc.assert(
      fc.property(anyFlow, (flow) => {
        expect(readFlow(writeFlow(flow))).toEqual(flow);
      }),
    );
    expect(writeFlow(START)).toBe('');
    expect(readFlow('')).toEqual(START);
  });

  it('writes only what was chosen, in plain words', () => {
    expect(writeFlow({ ...START, screen: 'how', event: 'friends' })).toBe('?s=how&ev=friends');
    const avoid = ['green', 'pink-red'] as const;
    expect(
      writeFlow({ ...START, screen: 'how', event: 'friends', how: { ...RUGGED, avoid } }),
    ).toBe('?s=how&ev=friends&look=rugged&avoid=green.pink-red');
  });

  it('opens the landing for anything it doesn’t know, and drops unknown answers', () => {
    expect(readFlow('?utm_source=x')).toEqual(START);
    expect(readFlow('?s=nowhere&ev=office')).toEqual(START);
    expect(readFlow('?s=where&ev=constructor&t=noon')).toEqual(where);
    expect(readFlow('?s=how&ev=office&look=loud&jacket=toString&avoid=blue.green.green')).toEqual({
      ...START,
      screen: 'how',
      event: 'office',
      time: 'any',
      how: { ...NO_PREFERENCE, avoid: ['green'] },
    });
  });

  it('asks where first when a link to How has no event', () => {
    expect(readFlow('?s=how&look=rugged')).toEqual({
      ...where,
      how: { ...NO_PREFERENCE, look: 'rugged' },
    });
  });

  it('ignores a time of day on an event that doesn’t ask for one', () => {
    expect(readFlow('?s=where&ev=office&t=day').time).toBe('any');
  });
});

describe('answering', () => {
  it('keeps the wedding’s time of day only while the wedding is chosen', () => {
    const wedding = flowReducer(where, { type: 'event', event: 'wedding' });
    const evening = flowReducer(wedding, { type: 'time', time: 'evening' });
    expect(evening).toEqual({ ...where, event: 'wedding', time: 'evening' });
    expect(flowReducer(evening, { type: 'event', event: 'office' }).time).toBe('any');
  });

  it('starts fresh from the landing', () => {
    const chosen: Flow = { ...START, screen: 'how', event: 'office', time: 'any', how: RUGGED };
    expect(flowReducer(chosen, { type: 'home' })).toEqual(START);
    expect(flowReducer(START, { type: 'suggest' })).toEqual(where);
  });

  it('goes on to How only once there is an event, or for no particular one', () => {
    expect(flowReducer(where, { type: 'next' })).toEqual(where);
    expect(flowReducer({ ...where, event: 'office' }, { type: 'next' }).screen).toBe('how');
    const evening: Flow = { ...where, event: 'wedding', time: 'evening' };
    expect(flowReducer(evening, { type: 'anywhere' })).toEqual({
      ...where,
      screen: 'how',
      event: 'none',
    });
  });

  it('keeps How’s answers while the event is changed', () => {
    const how: Flow = { ...START, screen: 'how', event: 'office', how: RUGGED };
    const back = flowReducer(how, { type: 'back' });
    expect(back).toEqual({ ...how, screen: 'where' });
    const dinner = flowReducer(back, { type: 'event', event: 'dinner' });
    expect(flowReducer(dinner, { type: 'next' }).how).toEqual(RUGGED);
  });

  it('changes one preference and leaves the others', () => {
    const how: Flow = { ...START, screen: 'how', event: 'office', how: RUGGED };
    expect(flowReducer(how, { type: 'how', change: { weather: 'cold' } }).how).toEqual({
      ...RUGGED,
      weather: 'cold',
    });
  });
});

describe('the browser’s Back and Forward', () => {
  const how: Flow = { ...START, screen: 'how', event: 'office', how: RUGGED };

  it('keeps the latest answers between the questions, and changes only the screen', () => {
    const older = false;
    expect(goTo(how, { ...where, event: 'dinner' }, older)).toEqual({ ...how, screen: 'where' });
    const changed: Flow = { ...how, screen: 'where', event: 'dinner' };
    expect(goTo(changed, how, older)).toEqual({ ...how, event: 'dinner' });
  });

  it('takes the entry’s answers when they are the latest', () => {
    const old: Flow = { ...where, event: 'office' };
    expect(goTo(old, how, true)).toEqual(how);
  });

  it('takes everything from the address when coming from or going to the landing', () => {
    expect(goTo(START, how, false)).toEqual(how);
    expect(goTo(how, START, false)).toEqual(START);
  });

  it('never opens How without an event', () => {
    expect(goTo(where, how, false)).toEqual(how);
  });
});

describe('the result', () => {
  const result: Flow = { ...START, screen: 'result', event: 'office', outfit: DENIM };

  it('opens from How, and goes back to it with every answer', () => {
    const how: Flow = { ...START, screen: 'how', event: 'office', how: RUGGED };
    const opened = flowReducer(how, { type: 'result' });
    expect(opened).toEqual({ ...how, screen: 'result' });
    expect(flowReducer(opened, { type: 'back' })).toEqual(how);
    expect(flowReducer(START, { type: 'result' })).toEqual(START);
  });

  it('keeps the outfit in the address, and forgets one it can’t read', () => {
    expect(writeFlow(result)).toBe(
      '?s=result&ev=office&o=layer:none~top:ocbd.optic-white~bottom:jeans.indigo-rinse~footwear:leather-sneaker.optic-white',
    );
    expect(readFlow('?s=result&ev=office&o=layer:none~top:ocbd.navy').outfit).toBeNull();
    expect(readFlow('?s=result&o=layer:none')).toEqual(where);
  });

  it('brings back the best outfit when an answer changes', () => {
    for (const action of [
      { type: 'event', event: 'dinner' },
      { type: 'time', time: 'day' },
      { type: 'how', change: { look: 'rugged' } },
      { type: 'anywhere' },
    ] as const) {
      expect(flowReducer(result, action).outfit).toBeNull();
    }
    expect(flowReducer(result, { type: 'back' }).outfit).toEqual(DENIM);
  });

  it('asks the engine with every answer', () => {
    expect(askOf(START)).toBeNull();
    expect(askOf({ ...START, event: 'office', how: RUGGED })?.ctx).toEqual({
      occasion: 'business-casual',
      event: 'office',
      prefs: RUGGED,
    });
    expect(askOf({ ...START, event: 'wedding', time: 'evening' })?.ctx.time).toBe('evening');
  });
});

describe('Complete my outfit', () => {
  const start = flowReducer(START, { type: 'complete' });
  const chinos = flowReducer(start, { type: 'piece', slot: 'bottom', piece: ['chinos', 'teal'] });

  it('asks for the pieces, then where, then how, and Back goes the same way', () => {
    expect(start.screen).toBe('pieces');
    expect(flowReducer(start, { type: 'next' })).toBe(start);
    const where = flowReducer(chinos, { type: 'next' });
    expect(where.screen).toBe('where');
    const how = flowReducer(flowReducer(where, { type: 'event', event: 'friends' }), {
      type: 'next',
    });
    expect(how.screen).toBe('how');
    expect(flowReducer(where, { type: 'back' })).toEqual(chinos);
    expect(flowReducer(chinos, { type: 'back' })).toEqual(START);
    expect(writeFlow(how)).toBe('?s=how&pa=f&ev=friends&c=bottom:chinos.teal');
  });

  it('ranks around the pieces, and not without any or with nothing left to pick', () => {
    const friends = { ...chinos, event: 'friends' };
    expect(askOf(friends)).toMatchObject({
      path: 'find',
      chosen: { bottom: { garmentId: 'chinos', colorId: 'teal' } },
    });
    expect(askOf({ ...friends, pieces: {} })).toBeNull();
    expect(askOf({ ...friends, pieces: WHOLE })).toBeNull();
  });

  it('a jacket of your own answers How’s first question', () => {
    const asked = flowReducer(chinos, { type: 'how', change: { jacket: 'none' } });
    const jacket = { type: 'piece', slot: 'layer', piece: ['bomber', 'navy'] } as const;
    expect(flowReducer(asked, jacket).how.jacket).toBe('either');
  });

  it('builds around a piece from a result, keeping the answers', () => {
    const result: Flow = {
      ...START,
      screen: 'result',
      event: 'office',
      how: RUGGED,
      outfit: DENIM,
    };
    const built = flowReducer(result, {
      type: 'build',
      slot: 'footwear',
      piece: ['derby', 'black'],
    });
    expect(built).toEqual({
      ...result,
      screen: 'pieces',
      tool: 'complete',
      pieces: { footwear: ['derby', 'black'] },
      outfit: null,
    });
    // Back opens the suggestion it came from, not the new journey's answers.
    expect(goTo(built, result, false)).toEqual(result);
  });

  it('keeps a changed piece when going forward before there is an event', () => {
    const where = flowReducer(chinos, { type: 'next' });
    const changed = flowReducer(chinos, { type: 'piece', slot: 'top', piece: ['polo', 'navy'] });
    expect(goTo(changed, where, false)).toEqual({ ...changed, screen: 'where' });
    // With no piece left there is nothing to ask about.
    expect(goTo(start, where, false)).toEqual(where);
  });

  it('a link it can’t read starts from the pieces', () => {
    for (const c of [
      '',
      'bottom:chinos',
      'bottom:toga.navy',
      'layer:suit.navy~bottom:jeans.navy',
    ]) {
      expect(readFlow(`?s=result&pa=f&ev=office&c=${c}`)).toMatchObject({
        screen: 'pieces',
        pieces: {},
      });
    }
  });
});

describe('Check my outfit', () => {
  const start = flowReducer(START, { type: 'check' });
  const worn: Flow = { ...start, pieces: WHOLE };

  it('asks for the whole outfit, then where, then answers, and Back goes the same way', () => {
    expect(start).toEqual({ ...START, screen: 'pieces', tool: 'check' });
    expect(flowReducer({ ...start, pieces: CHINOS }, { type: 'next' }).screen).toBe('pieces');
    const asked = flowReducer(flowReducer(worn, { type: 'next' }), {
      type: 'event',
      event: 'office',
    });
    expect(asked.screen).toBe('where');
    const result = flowReducer(asked, { type: 'next' });
    expect(result.screen).toBe('result');
    expect(flowReducer(asked, { type: 'anywhere' }).screen).toBe('result');
    expect(flowReducer(result, { type: 'back' })).toEqual(asked);
    expect(flowReducer(asked, { type: 'back' }).screen).toBe('pieces');
    expect(writeFlow(result)).toBe(
      '?s=result&pa=c&ev=office&c=layer:suit.navy~top:dress-shirt.optic-white~footwear:oxford.black',
    );
  });

  it('ranks nothing, and is judged by the event alone', () => {
    const asked: Flow = { ...worn, screen: 'result', event: 'office' };
    expect(askOf(asked)).toBeNull();
    expect(contextOf(asked)).toMatchObject({ event: 'office', prefs: NO_PREFERENCE });
    expect(contextOf(worn)).toBeNull();
  });

  it('takes over a whole outfit from Complete, without How’s answers', () => {
    const complete: Flow = {
      ...START,
      screen: 'pieces',
      tool: 'complete',
      pieces: WHOLE,
      event: 'office',
      how: { ...RUGGED, jacket: 'either' },
    };
    expect(flowReducer(complete, { type: 'checkThese' })).toEqual({
      ...complete,
      screen: 'where',
      tool: 'check',
      how: NO_PREFERENCE,
    });
    const part: Flow = { ...complete, pieces: CHINOS };
    expect(flowReducer(part, { type: 'checkThese' })).toBe(part);
  });

  it('puts a fix on and stays where it is', () => {
    const asked: Flow = { ...worn, screen: 'result', event: 'office' };
    const fixed: Mine = { ...WHOLE, footwear: ['oxford', 'chocolate'] };
    expect(flowReducer(asked, { type: 'wear', pieces: fixed })).toEqual({
      ...asked,
      pieces: fixed,
    });
  });

  it('a link to How goes to Where, and one missing a piece starts from the pieces', () => {
    const c = 'layer:suit.navy~top:dress-shirt.optic-white~footwear:oxford.black';
    expect(readFlow(`?s=how&pa=c&ev=office&look=rugged&c=${c}`)).toEqual({
      ...worn,
      screen: 'where',
      event: 'office',
    });
    expect(readFlow('?s=result&pa=c&ev=office&c=bottom:chinos.teal').screen).toBe('pieces');
  });

  it('is a suggestion once every piece is ours to pick, and Complete again on Undo', () => {
    const pieces: Mine = { bottom: ['sweatpants', 'mid-grey'] };
    const flow: Flow = { ...START, screen: 'result', tool: 'complete', pieces, event: 'interview' };
    const swapped = flowReducer(flow, { type: 'wear', pieces: {} });
    expect(swapped).toMatchObject({ screen: 'result', tool: 'suggest', pieces: {} });
    expect(askOf(swapped)).toMatchObject({ path: 'whole' });
    expect(flowReducer(swapped, { type: 'wear', pieces })).toEqual(flow);
  });

  it('keeps the swap on the way back through the questions', () => {
    const asked: Flow = {
      ...START,
      screen: 'result',
      tool: 'complete',
      pieces: { bottom: ['sweatpants', 'mid-grey'] },
      event: 'interview',
      how: RUGGED,
    };
    const swapped = flowReducer(asked, { type: 'wear', pieces: {} });
    for (const screen of ['how', 'where'] as const) {
      expect(goTo(swapped, { ...asked, screen }, false)).toEqual({ ...swapped, screen });
    }
    // Their pieces, and an earlier journey, are as they were left.
    for (const entry of [
      { ...asked, screen: 'pieces' as const },
      { ...asked, screen: 'how' as const, event: 'home' },
    ]) {
      expect(goTo(swapped, entry, false)).toEqual(entry);
    }
  });
});

describe('How outfits are judged', () => {
  const asked: Flow = { ...START, screen: 'result', event: 'office', how: RUGGED, outfit: DENIM };
  const english = { shoeSchool: 'english' } as const;

  it('opens from any screen with the answers kept, and Back without a history is the landing', () => {
    for (const from of [START, where, asked]) {
      expect(flowReducer(from, { type: 'judged' })).toEqual({ ...from, screen: 'judged' });
    }
    expect(flowReducer({ ...START, screen: 'judged' }, { type: 'back' })).toEqual(START);
  });

  it('from a link with answers, Back goes as far as they allow', () => {
    const complete: Flow = { ...START, tool: 'complete' };
    for (const [flow, screen] of [
      [asked, 'result'],
      [{ ...complete, pieces: CHINOS, event: 'office' }, 'result'],
      [{ ...complete, pieces: CHINOS }, 'where'],
      [complete, 'pieces'],
    ] as const) {
      expect(flowReducer({ ...flow, screen: 'judged' }, { type: 'back' })).toEqual({
        ...flow,
        screen,
      });
    }
  });

  it('gives the engine an option only when it was changed, and brings back the best outfit', () => {
    expect(contextOf(asked)).not.toHaveProperty('options');
    const changed = flowReducer({ ...asked, screen: 'judged' }, { type: 'style', change: english });
    expect(changed).toMatchObject({ screen: 'judged', outfit: null });
    expect(contextOf(changed)?.options).toEqual({
      shoeSchool: 'english',
      temperatureMatched: false,
    });
    const back = flowReducer(changed, { type: 'style', change: { shoeSchool: 'continental' } });
    expect(contextOf(back)).not.toHaveProperty('options');
  });

  it('keeps the options across journeys, and in the address of the landing too', () => {
    const judged = flowReducer(START, { type: 'judged' });
    const changed = flowReducer(judged, { type: 'style', change: english });
    for (const type of ['home', 'suggest', 'complete', 'check', 'back'] as const) {
      expect(flowReducer(changed, { type }).style, type).toEqual(changed.style);
    }
    const landing = flowReducer(changed, { type: 'home' });
    expect(writeFlow(landing)).toBe('?sh=e');
    expect(readFlow('?sh=e')).toEqual(landing);
    expect(readFlow('?s=judged&sh=x&tm=2')).toEqual(judged);
  });

  it('keeps an option on the way back to any screen, with the rest of its answers', () => {
    const judged = flowReducer(asked, { type: 'judged' });
    const changed = flowReducer(judged, { type: 'style', change: { temperatureMatched: true } });
    expect(goTo(changed, asked, false)).toEqual({ ...changed, screen: 'result' });
    expect(goTo(changed, START, false)).toEqual({ ...START, style: changed.style });
    expect(goTo({ ...START, style: changed.style }, judged, true)).toEqual({
      ...judged,
      style: changed.style,
    });
    // Before there's an event, too.
    expect(goTo(where, { ...where, screen: 'judged' }, false)).toEqual({
      ...where,
      screen: 'judged',
    });
  });

  it('ranks on it, so the outfit is ready on the way back', () => {
    expect(askOf(flowReducer(asked, { type: 'judged' }))).toEqual(askOf(asked));
  });
});
