import { describe, expect, it } from 'vitest';
import { createService, idsOf } from '../engine/service';
import { askOf, flowReducer, START } from './flow';
import { EXAMPLE, EXAMPLE_OUTFIT, EXAMPLES, exampleCaption } from './landing';

/** The landing ships its outfit as data, so it must stay what the engine would really say. */
describe('the landing’s example', () => {
  const ask = askOf({ ...START, event: EXAMPLE.event });
  if (!ask) throw new Error('The example event is not one of ours.');
  const reply = createService().handle({ id: 1, kind: 'results', ask });
  if (reply.kind !== 'results') throw new Error(reply.kind);
  const [best] = reply.picks;

  it('is the engine’s best match for its event', () => {
    expect(best?.ids).toEqual(EXAMPLE.ids);
    expect(idsOf(EXAMPLE_OUTFIT)).toEqual(EXAMPLE.ids);
  });

  it('gives the engine’s own reason', () => {
    expect(best?.detail).toBe(EXAMPLE.detail);
  });

  it('has earned no stamp, since the landing shows none', () => {
    expect(best?.tags.stamp).toBeNull();
  });

  it('is the first of five, each a different day', () => {
    expect(EXAMPLES.map(({ word }) => word)).toEqual([
      'Office',
      'Weekend',
      'Wedding',
      'Dinner',
      'Travel',
    ]);
    expect(EXAMPLES[0].outfit).toEqual(EXAMPLE_OUTFIT);
  });

  it.each(EXAMPLES)('leads the phone’s cover to what it shows: $name', ({ event, outfit }) => {
    const flow = flowReducer(START, { type: 'example', event });
    expect(flow).toMatchObject({ screen: 'result', tool: 'suggest', event, outfit: null });
    const its = askOf(flow);
    const answer = its && createService().handle({ id: 1, kind: 'results', ask: its });
    expect(answer?.kind === 'results' && answer.picks[0]?.ids).toEqual(idsOf(outfit));
  });

  it('captions it with the event first', () => {
    expect(exampleCaption()).toEqual({
      event: 'For the office:',
      reason: `${EXAMPLE.detail}.`,
    });
  });
});
