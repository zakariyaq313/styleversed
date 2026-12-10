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
 * One page of See all, in pure rank order. A filtered page takes the next `size` outfits in
 * the band, then finds where the next one starts, so "Show more" is offered only when there is
 * more; paging on reaches every outfit in the band.
 */
export function page(
  list: Pick<RankedList, 'size' | 'nextInBand'>,
  { from = 0, band, size = PAGE_SIZE }: PageQuery,
): Page {
  if (!Number.isInteger(from) || from < 0 || from > list.size) {
    throw new RangeError(`No page starts at rank ${String(from)}.`);
  }
  const next = (r: number): number | null =>
    r >= list.size ? null : band ? list.nextInBand(band, r) : r;
  const ranks: number[] = [];
  let r = next(from);
  while (r !== null && ranks.length < size) {
    ranks.push(r);
    r = next(r + 1);
  }
  return { ranks, next: r };
}
