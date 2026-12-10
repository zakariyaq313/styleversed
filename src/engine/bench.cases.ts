/**
 * The benchmark's requests (CLAUDE.md §7.12): the worst cases, one chosen piece with no event or
 * a broad one, plus whole outfits. Shared by the Node benchmark (enumerate.bench.test.ts) and the
 * phone benchmark page (bench.html), so both measure the same work.
 */
import type { ColorId } from '../data/colors';
import type { RankRequest, SlotChoice } from './enumerate';
import type { Ask } from './service';

const piece = (garmentId: string, colorId: ColorId): SlotChoice => ({ garmentId, colorId });

export const CASES: readonly (readonly [string, RankRequest])[] = [
  [
    'white Oxford shirt · any',
    { chosen: { top: piece('ocbd', 'optic-white') }, ctx: { occasion: 'any' } },
  ],
  [
    'stone chinos · any',
    { chosen: { bottom: piece('chinos', 'stone') }, ctx: { occasion: 'any' } },
  ],
  [
    'navy soft blazer · any',
    { chosen: { layer: piece('unstructured-blazer', 'navy') }, ctx: { occasion: 'any' } },
  ],
  [
    'white sneakers · any',
    { chosen: { footwear: piece('leather-sneaker', 'optic-white') }, ctx: { occasion: 'any' } },
  ],
  [
    'white sneakers · casual',
    { chosen: { footwear: piece('leather-sneaker', 'optic-white') }, ctx: { occasion: 'casual' } },
  ],
  [
    'white sneakers · smart casual',
    {
      chosen: { footwear: piece('leather-sneaker', 'optic-white') },
      ctx: { occasion: 'smart-casual' },
    },
  ],
  [
    'chocolate suede loafers · any',
    { chosen: { footwear: piece('suede-loafer', 'chocolate') }, ctx: { occasion: 'any' } },
  ],
  [
    'white dress shirt · office',
    { chosen: { top: piece('dress-shirt', 'optic-white') }, ctx: { occasion: 'business-casual' } },
  ],
];

/** Whole outfits: nothing chosen, seeded from the canon pairs (whole.ts). */
export const WHOLE_CASES: readonly (readonly [string, Ask])[] = [
  ['whole outfit · casual', { path: 'whole', ctx: { occasion: 'casual' } }],
  ['whole outfit · smart casual', { path: 'whole', ctx: { occasion: 'smart-casual' } }],
  ['whole outfit · any', { path: 'whole', ctx: { occasion: 'any' } }],
];
