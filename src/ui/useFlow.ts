import { useCallback, useEffect, useState } from 'react';
import { flowReducer, readFlow, writeFlow, type Flow, type FlowAction } from '../state/flow.ts';
import { dropWaitingAddress, writeAddress } from './address.ts';

/**
 * The flow, kept in the address. A new screen adds a history entry, so the browser's Back returns
 * to the last one; an answer updates the entry it was given on.
 */
export function useFlow(): [Flow, (action: FlowAction) => void] {
  const [flow, setFlow] = useState(() => readFlow(window.location.search));

  useEffect(() => {
    const read = () => {
      dropWaitingAddress();
      setFlow(readFlow(window.location.search));
    };
    window.addEventListener('popstate', read);
    return () => {
      window.removeEventListener('popstate', read);
    };
  }, []);

  const act = useCallback(
    (action: FlowAction) => {
      const next = flowReducer(flow, action);
      const url = window.location.pathname + writeFlow(next);
      setFlow(next);
      writeAddress(url, next.screen !== flow.screen);
    },
    [flow],
  );

  return [flow, act];
}
