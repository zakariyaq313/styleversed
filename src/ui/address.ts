/**
 * Writes the address, and keeps trying when the browser refuses. Safari throws after about 100
 * history writes in a short time, which an arrow key held on the events can reach. A refused new
 * screen still owes its history entry, so Back works once the write goes through.
 */
const RETRY_MS = 2000;

let owesEntry = false;
let retry: ReturnType<typeof setTimeout> | undefined;

export function writeAddress(url: string, newEntry: boolean): void {
  clearTimeout(retry);
  const push = newEntry || owesEntry;
  try {
    if (push) window.history.pushState(null, '', url);
    else window.history.replaceState(null, '', url);
    owesEntry = false;
  } catch {
    owesEntry = push;
    retry = setTimeout(() => {
      writeAddress(url, false);
    }, RETRY_MS);
  }
}

/** The visitor went Back or Forward: the address is theirs now, so a waiting write is dropped. */
export function dropWaitingAddress(): void {
  clearTimeout(retry);
  owesEntry = false;
}
