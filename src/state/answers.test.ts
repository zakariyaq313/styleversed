import { describe, expect, it } from 'vitest';
import type { ColorId } from '../data/colors';
import {
  answersReducer,
  INITIAL_ANSWERS,
  stepView,
  type Answers,
  type AnswersAction,
} from './answers';

const run = (...actions: AnswersAction[]): Answers =>
  actions.reduce(answersReducer, INITIAL_ANSWERS);
const lib = (id: ColorId) => ({ kind: 'library' as const, id });

describe('the three steps', () => {
  it('starts on the path step with Continue off', () => {
    const view = stepView(INITIAL_ANSWERS);
    expect(view).toMatchObject({
      step: 'path',
      index: 1,
      count: 3,
      canContinue: false,
      nextLabel: 'Continue',
      nextNote: '',
    });
  });

  it('moves on only when a step is answered', () => {
    expect(run({ type: 'next' }).step).toBe('path');
    expect(run({ type: 'path', path: 'find' }, { type: 'next' }).step).toBe('event');
  });

  it('says the event and its level beside Continue', () => {
    const a = run(
      { type: 'path', path: 'find' },
      { type: 'next' },
      { type: 'event', event: 'dinner' },
    );
    expect(stepView(a)).toMatchObject({
      canContinue: true,
      nextNote: 'Dinner out · Smart casual',
      nextLabel: 'Continue',
    });
  });

  it('has two steps on the whole-outfit path, ending in Show outfits', () => {
    const a = run(
      { type: 'path', path: 'whole' },
      { type: 'next' },
      { type: 'event', event: 'dinner' },
    );
    expect(stepView(a)).toMatchObject({ index: 2, count: 2, nextLabel: 'Show outfits' });
    expect(answersReducer(a, { type: 'next' }).step).toBe('results');
  });

  it('goes back a step, and not past the first', () => {
    const a = run(
      { type: 'path', path: 'find' },
      { type: 'next' },
      { type: 'back' },
      { type: 'back' },
    );
    expect(a.step).toBe('path');
    expect(a.path).toBe('find');
  });

  it('starts over from nothing', () => {
    expect(run({ type: 'path', path: 'find' }, { type: 'start-over' })).toEqual(INITIAL_ANSWERS);
  });
});

describe('style options', () => {
  const english = { shoeSchool: 'english', temperatureMatched: true } as const;

  it('start as the Continental school with temperature matching off', () => {
    expect(INITIAL_ANSWERS.style).toEqual({ shoeSchool: 'continental', temperatureMatched: false });
  });

  it('change on their own, and survive Start over, as preferences do', () => {
    const a = run({ type: 'path', path: 'find' }, { type: 'style', style: english });
    expect(a.style).toEqual(english);
    expect(answersReducer(a, { type: 'start-over' })).toEqual({
      ...INITIAL_ANSWERS,
      style: english,
    });
  });
});

describe('step 3 on the find path', () => {
  const onPieces = (...more: AnswersAction[]) =>
    run(
      { type: 'path', path: 'find' },
      { type: 'next' },
      { type: 'event', event: 'dinner' },
      { type: 'next' },
      ...more,
    );

  it('needs at least one piece', () => {
    expect(stepView(onPieces())).toMatchObject({
      canContinue: false,
      nextNote: 'Choose at least one piece',
      nextLabel: 'Show outfits',
    });
  });

  it('says what will be suggested', () => {
    const view = stepView(onPieces({ type: 'garment', slot: 'top', garmentId: 'ocbd' }));
    expect(view).toMatchObject({ canContinue: true, nextNote: 'We’ll suggest bottom and shoes' });
  });

  it('leaves a new garment’s colour open, and keeps a colour the new garment is sold in', () => {
    const a = onPieces(
      { type: 'garment', slot: 'top', garmentId: 'ocbd' },
      { type: 'color', slot: 'top', color: lib('optic-white') },
      { type: 'garment', slot: 'top', garmentId: 'dress-shirt' },
    );
    expect(a.pieces.top).toEqual({ garmentId: 'dress-shirt', color: lib('optic-white') });
    const b = answersReducer(a, { type: 'garment', slot: 'top', garmentId: 'crew-tee' });
    expect(b.pieces.top).toEqual({ garmentId: 'crew-tee', color: lib('optic-white') });
    const c = answersReducer(
      answersReducer(b, { type: 'color', slot: 'top', color: lib('mustard') }),
      { type: 'garment', slot: 'top', garmentId: 'dress-shirt' },
    );
    expect(c.pieces.top).toEqual({ garmentId: 'dress-shirt', color: null });
  });

  it('keeps your own colour when the garment changes', () => {
    const own = {
      kind: 'custom' as const,
      oklch: [0.4, 0.1, 8] as const,
      pairedAs: 'burgundy' as const,
    };
    const a = onPieces(
      { type: 'garment', slot: 'top', garmentId: 'ocbd' },
      { type: 'color', slot: 'top', color: own },
      { type: 'garment', slot: 'top', garmentId: 'crew-tee' },
    );
    expect(a.pieces.top?.color).toEqual(own);
  });

  it('clears a slot set back to "Not decided"', () => {
    const a = onPieces(
      { type: 'garment', slot: 'top', garmentId: 'ocbd' },
      { type: 'garment', slot: 'top', garmentId: null },
    );
    expect(a.pieces.top).toBeUndefined();
  });

  it('blocks Continue and flags the rows when pieces conflict', () => {
    const a = onPieces(
      { type: 'garment', slot: 'bottom', garmentId: 'sweatpants' },
      { type: 'garment', slot: 'footwear', garmentId: 'oxford' },
    );
    const view = stepView(a);
    expect(view.canContinue).toBe(false);
    expect(view.nextNote).toBe('Nothing fits yet');
    expect(view.flagged).toEqual(new Set(['bottom', 'footwear']));
    expect(view.conflicts.map((c) => c.kind)).toEqual(['apart', 'event']); // joggers also miss smart casual
  });

  it('fills the bottom with a suit, and gives it back when you wear separate trousers', () => {
    const a = onPieces(
      { type: 'garment', slot: 'bottom', garmentId: 'chinos' },
      { type: 'jacket/add' },
      { type: 'garment', slot: 'layer', garmentId: 'suit' },
    );
    expect(a.pieces.bottom).toBeUndefined();
    expect(stepView(a)).toMatchObject({ suit: true, nextNote: 'We’ll suggest top and shoes' });
    const split = answersReducer(a, { type: 'suit/split' });
    expect(split.pieces.layer).toBeUndefined();
    expect(split.jacket).toBe(true);
    expect(answersReducer(split, { type: 'restore', answers: a })).toEqual(a);
  });

  it('removes the jacket row and its piece', () => {
    const a = onPieces(
      { type: 'jacket/add' },
      { type: 'garment', slot: 'layer', garmentId: 'bomber' },
      { type: 'jacket/remove' },
    );
    expect(a.jacket).toBe(false);
    expect(a.pieces.layer).toBeUndefined();
  });
});

describe('step 3 on the check path', () => {
  const onPieces = (...more: AnswersAction[]) =>
    run(
      { type: 'path', path: 'check' },
      { type: 'next' },
      { type: 'event', event: 'dinner' },
      { type: 'next' },
      ...more,
    );

  it('needs all three pieces with their colours', () => {
    const a = onPieces(
      { type: 'garment', slot: 'top', garmentId: 'crew-tee' },
      { type: 'color', slot: 'top', color: lib('ecru') },
      { type: 'garment', slot: 'bottom', garmentId: 'chinos' },
      { type: 'garment', slot: 'footwear', garmentId: 'penny-loafer' },
      { type: 'color', slot: 'footwear', color: lib('black') },
    );
    expect(stepView(a)).toMatchObject({
      canContinue: false,
      nextNote: '2 of 3 pieces chosen',
      nextLabel: 'Check my outfit',
    });
    const done = answersReducer(a, { type: 'color', slot: 'bottom', color: lib('khaki') });
    expect(stepView(done)).toMatchObject({ canContinue: true, nextNote: '3 of 3 pieces chosen' });
  });

  it('needs a colour for a jacket once one is chosen', () => {
    const complete = onPieces(
      { type: 'garment', slot: 'top', garmentId: 'crew-tee' },
      { type: 'color', slot: 'top', color: lib('ecru') },
      { type: 'garment', slot: 'bottom', garmentId: 'chinos' },
      { type: 'color', slot: 'bottom', color: lib('khaki') },
      { type: 'garment', slot: 'footwear', garmentId: 'penny-loafer' },
      { type: 'color', slot: 'footwear', color: lib('black') },
      { type: 'jacket/add' },
    );
    // An empty jacket row is no jacket: it's optional.
    expect(stepView(complete).canContinue).toBe(true);
    const a = answersReducer(complete, { type: 'garment', slot: 'layer', garmentId: 'bomber' });
    expect(stepView(a)).toMatchObject({
      canContinue: false,
      nextNote: 'Choose a colour for the jacket',
    });
    const done = answersReducer(a, { type: 'color', slot: 'layer', color: lib('navy') });
    expect(stepView(done)).toMatchObject({ canContinue: true, nextNote: '3 of 3 pieces chosen' });
  });

  it('counts a suit with a colour as the bottom', () => {
    const a = onPieces(
      { type: 'jacket/add' },
      { type: 'garment', slot: 'layer', garmentId: 'suit' },
      { type: 'color', slot: 'layer', color: lib('charcoal') },
    );
    expect(stepView(a).nextNote).toBe('1 of 3 pieces chosen');
  });

  it('leaves conflicts to the verdict', () => {
    const a = onPieces(
      { type: 'garment', slot: 'bottom', garmentId: 'sweatpants' },
      { type: 'garment', slot: 'footwear', garmentId: 'oxford' },
    );
    expect(stepView(a).conflicts).toEqual([]);
  });
});
