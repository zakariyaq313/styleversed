import { useCallback, useEffect, useState } from 'react';
import { Superseded, type EngineClient } from '../engine/client.ts';
import type { EvalContext } from '../engine/rules.ts';
import type { Ask, Reply } from '../engine/service.ts';

export type Results = Extract<Reply, { kind: 'results' }>;

export interface Ranking {
  /** The last answer. It stays while a newer one is on its way. */
  latest: { reply: Results; ctx: EvalContext } | null;
  /** The answer on hand is for an older question. */
  busy: boolean;
  failed: boolean;
  /** Asks again from nothing, as a list from an engine that crashed can't be opened any more. */
  retry: () => void;
}

/**
 * The engine's answer to the questions so far. Asked as soon as there is an event, not when the
 * result opens, so it is usually ready by then. `onRetry` runs before a retry's render, which is
 * where a caller gets itself a new client.
 */
export function useRanking(
  client: EngineClient | null,
  ask: Ask | null,
  onRetry?: () => void,
): Ranking {
  const [answer, setAnswer] = useState<{ key: string; reply: Results; ctx: EvalContext } | null>(
    null,
  );
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const key = ask ? JSON.stringify(ask) : null;

  useEffect(() => {
    if (!client || !key) return;
    const asked = JSON.parse(key) as Ask;
    let live = true;
    client.results(asked).then(
      (reply) => {
        if (!live) return;
        setAnswer({ key, reply, ctx: asked.ctx });
        setFailedKey(null);
      },
      (error: unknown) => {
        if (live && !(error instanceof Superseded)) setFailedKey(key);
      },
    );
    return () => {
      live = false;
    };
  }, [client, key, tries]);

  const retry = useCallback(() => {
    onRetry?.();
    setAnswer(null);
    setFailedKey(null);
    setTries((n) => n + 1);
  }, [onRetry]);

  return {
    latest: answer,
    busy: !!key && answer?.key !== key,
    failed: !!key && failedKey === key,
    retry,
  };
}
