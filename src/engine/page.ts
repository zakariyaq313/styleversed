import type { RankedList } from './enumerate';
import type { ContrastBand } from './metrics';

/** See all shows 20 outfits at a time (CLAUDE.md §7.6). */
export const PAGE_SIZE = 20;

export interface PageQuery {
  /** The rank to start from: 0, or the previous page's `next`. */
  from?: number;
  /** Only outfits in this contrast band; every band when omitted. */
  band?: ContrastBand;
  size?: number;
}

export interface Page {
  /** Ranks in the full list, ascending. */
  ranks: number[];
  /** Where the next page starts (its first matching rank), or null when nothing is left. */
  next: number | null;
}

/**
 * One page of See all, in pure rank order. A filtered page scans forward from `from` until it
 * holds `size` outfits in the band, then finds where the next one starts, so "Show more" is
 * offered only when there is more; paging on reaches every outfit in the band.
 */
export function page(
  list: Pick<RankedList, 'size' | 'band'>,
  { from = 0, band, size = PAGE_SIZE }: PageQuery,
): Page {
  const fits = (r: number) => !band || list.band(r) === band;
  const ranks: number[] = [];
  let r = from;
  for (; r < list.size && ranks.length < size; r++) if (fits(r)) ranks.push(r);
  while (r < list.size && !fits(r)) r++;
  return { ranks, next: r < list.size ? r : null };
}
