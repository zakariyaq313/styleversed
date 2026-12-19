import { describe, expect, it } from 'vitest';
import { createService, idsOf } from '../engine/service';
import { INITIAL_ANSWERS } from './answers';
import { EXAMPLE, EXAMPLE_OUTFIT, exampleCaption } from './landing';
import { askOf } from './results';

/** The landing ships its outfit as data, so it must stay what the engine would really say. */
describe('the landing’s example', () => {
  const ask = askOf({ ...INITIAL_ANSWERS, path: 'whole', event: EXAMPLE.event });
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

  it('is stamped Classic only if the engine calls it one', () => {
    expect(best?.tags.classic).toBe(EXAMPLE.classic);
  });

  it('captions it with the event first', () => {
    expect(exampleCaption()).toEqual({
      event: 'For drinks with friends:',
      reason: `${EXAMPLE.detail}.`,
    });
  });
});
