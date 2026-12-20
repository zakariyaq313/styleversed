import { useCallback, useEffect, useState } from 'react';
import type { Verdict } from '../../engine/check.ts';
import type { EngineClient } from '../../engine/client.ts';
import type { OutfitIds } from '../../engine/resolve.ts';
import type { EvalContext } from '../../engine/rules.ts';
import type { Worn } from '../../engine/service.ts';

export interface Judged {
  /** Which outfit and answers it judges. */
  key: string;
  ids: OutfitIds;
  verdict: Verdict;
  /** The outfit's name, reason and notes. */
  worn: Worn;
}

/** The engine's verdict on an outfit. The last one stays until the next is ready. */
export function useVerdict(
  client: EngineClient,
  outfit: OutfitIds,
  ctx: EvalContext,
): {
  judged: Judged | null;
  /** The verdict shown is the last outfit's: this one's is on its way. */
  stale: boolean;
  failed: boolean;
  again: () => void;
} {
  const [judged, setJudged] = useState<Judged | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const key = JSON.stringify([outfit, ctx]);

  useEffect(() => {
    const [ids, context] = JSON.parse(key) as [OutfitIds, EvalContext];
    let live = true;
    Promise.all([client.check(ids, context), client.wear(ids, context)]).then(
      ([{ verdict }, { worn }]) => {
        if (live) setJudged({ key, ids, verdict, worn });
      },
      () => {
        if (live) setFailed(key);
      },
    );
    return () => {
      live = false;
    };
  }, [client, key, tries]);

  const again = useCallback(() => {
    setFailed(null);
    setTries((n) => n + 1);
  }, []);
  return { judged, stale: judged?.key !== key, failed: failed === key, again };
}
