import { useEffect, useState } from 'react';
import type { Issue } from '../../engine/check.ts';
import type { EngineClient } from '../../engine/client.ts';
import type { Odds } from '../../engine/odds.ts';
import { resolve, type OutfitIds } from '../../engine/resolve.ts';
import type { EvalContext } from '../../engine/rules.ts';
import type { Worn } from '../../engine/service.ts';

export interface Staged {
  worn: Worn;
  /** What Check would say, if it isn't an outfit we'd suggest. */
  issues: readonly Issue[];
  /** What is wrong before any of those count. */
  odds: Odds | null;
}

/**
 * The outfit on the stage with its words: one of the suggestions, or any outfit the visitor put
 * together, which the engine explains. The last one stays until the next is ready; null only
 * before the first.
 */
export function useStage(
  client: EngineClient,
  picks: readonly Worn[],
  outfit: OutfitIds | null,
  ctx: EvalContext,
): { staged: Staged | null; failed: boolean } {
  const key = outfit ? resolve(outfit).key : picks[0]?.key;
  const pick = picks.find((p) => p.key === key);
  const [staged, setStaged] = useState<Staged | null>(
    pick ? { worn: pick, issues: [], odds: null } : null,
  );
  const [failed, setFailed] = useState<string | null>(null);
  // A suggestion is on hand already, so it goes on in the same render.
  if (pick && staged?.worn.key !== key) setStaged({ worn: pick, issues: [], odds: null });

  const asking = pick || !outfit ? null : JSON.stringify([outfit, ctx]);
  useEffect(() => {
    if (!asking) return;
    const [ids, context] = JSON.parse(asking) as [OutfitIds, EvalContext];
    let live = true;
    client.wear(ids, context).then(
      ({ worn, issues, odds }) => {
        if (live) setStaged({ worn, issues, odds });
      },
      () => {
        if (live) setFailed(asking);
      },
    );
    return () => {
      live = false;
    };
  }, [client, asking]);

  return { staged, failed: !!asking && failed === asking };
}
