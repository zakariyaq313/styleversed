/**
 * Writes the address, and keeps trying when the browser refuses. Safari throws after about 100
 * history writes in a short time, which an arrow key held on the events can reach. A refused new
 * screen still owes its history entry, so Back works once the write goes through.
 */
const RETRY_MS = 2000;

/** What each history entry remembers beside its address. */
interface Entry {
  /** The screen it was opened from, so a Back button on the page can go back in the history
   * instead of adding to it. Null for a link followed from elsewhere. */
  from: string | null;
  /** When its answers were given (ms), to tell which of two entries holds the latest. */
  at: number;
}

/** The screen an entry still has to be added after; null when none is owed. */
let owedFrom: string | null = null;
let retry: ReturnType<typeof setTimeout> | undefined;

/** `from`: the screen being left, for a new entry; null updates the entry that's open. */
export function writeAddress(url: string, { from, at }: Entry): void {
  clearTimeout(retry);
  const after = owedFrom ?? from;
  try {
    if (after) window.history.pushState({ from: after, at } satisfies Entry, '', url);
    else window.history.replaceState({ from: openEntry().from, at } satisfies Entry, '', url);
    owedFrom = null;
  } catch {
    owedFrom = after;
    retry = setTimeout(() => {
      writeAddress(url, { from: null, at });
    }, RETRY_MS);
  }
}

/** What the open entry remembers. While an entry is owed, the one that's open isn't this screen's. */
export function openEntry(): Entry {
  const state = window.history.state as Partial<Record<keyof Entry, unknown>> | null;
  return {
    from: typeof state?.from === 'string' && !owedFrom ? state.from : null,
    at: typeof state?.at === 'number' ? state.at : 0,
  };
}

/** The visitor went Back or Forward: the address is theirs now, so a waiting write is dropped. */
export function dropWaitingAddress(): void {
  clearTimeout(retry);
  owedFrom = null;
}
