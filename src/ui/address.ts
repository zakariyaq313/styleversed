/**
 * Writes the address, and keeps trying when the browser refuses. Safari throws after about 100
 * history writes in a short time, which an arrow key held on the events can reach. A refused new
 * screen still owes its history entry, so Back works once the write goes through.
 *
 * Each entry remembers the screen it was opened from, so a Back button on the page can go back in
 * the history instead of adding to it.
 */
const RETRY_MS = 2000;

/** The screen an entry still has to be added after; null when none is owed. */
let owedFrom: string | null = null;
let retry: ReturnType<typeof setTimeout> | undefined;

/** `from`: the screen being left, for a new entry; null updates the entry that's open. */
export function writeAddress(url: string, from: string | null): void {
  clearTimeout(retry);
  const after = owedFrom ?? from;
  try {
    if (after) window.history.pushState({ from: after }, '', url);
    else window.history.replaceState(window.history.state, '', url);
    owedFrom = null;
  } catch {
    owedFrom = after;
    retry = setTimeout(() => {
      writeAddress(url, null);
    }, RETRY_MS);
  }
}

/** The screen the open entry was opened from, or null for a link followed from elsewhere. */
export function openedFrom(): string | null {
  const state: unknown = window.history.state;
  if (owedFrom || typeof state !== 'object' || state === null || !('from' in state)) return null;
  return typeof state.from === 'string' ? state.from : null;
}

/** The visitor went Back or Forward: the address is theirs now, so a waiting write is dropped. */
export function dropWaitingAddress(): void {
  clearTimeout(retry);
  owedFrom = null;
}
