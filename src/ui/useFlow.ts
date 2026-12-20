import { useCallback, useEffect, useState } from 'react';
import {
  flowReducer,
  goTo,
  readFlow,
  writeFlow,
  type Flow,
  type FlowAction,
} from '../state/flow.ts';
import { dropWaitingAddress, openedFrom, writeAddress } from './address.ts';

const addressOf = (flow: Flow) => window.location.pathname + writeFlow(flow);

/**
 * The flow, kept in the address. A new screen adds a history entry, so the browser's Back returns
 * to the last one; an answer updates the entry it was given on.
 */
export function useFlow(): [Flow, (action: FlowAction) => void] {
  const [flow, setFlow] = useState(() => readFlow(window.location.search));

  useEffect(() => {
    const read = () => {
      dropWaitingAddress();
      const next = goTo(flow, readFlow(window.location.search));
      setFlow(next);
      // The entry takes the latest answers, so a reload keeps them too.
      if (next.screen !== 'landing') writeAddress(addressOf(next), null);
    };
    window.addEventListener('popstate', read);
    return () => {
      window.removeEventListener('popstate', read);
    };
  }, [flow]);

  const act = useCallback(
    (action: FlowAction) => {
      const next = flowReducer(flow, action);
      if (action.type === 'back' && openedFrom() === next.screen) {
        window.history.back();
        return;
      }
      setFlow(next);
      writeAddress(addressOf(next), next.screen === flow.screen ? null : flow.screen);
    },
    [flow],
  );

  return [flow, act];
}
