import { useCallback, useEffect, useState } from 'react';
import { flowReducer, readFlow, writeFlow, type Flow, type FlowAction } from '../state/flow.ts';

/**
 * The flow, kept in the address. A new screen adds a history entry, so the browser's Back returns
 * to the last one; an answer updates the entry it was given on.
 */
export function useFlow(): [Flow, (action: FlowAction) => void] {
  const [flow, setFlow] = useState(() => readFlow(window.location.search));

  useEffect(() => {
    const read = () => {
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
      if (next.screen === flow.screen) window.history.replaceState(null, '', url);
      else window.history.pushState(null, '', url);
      setFlow(next);
    },
    [flow],
  );

  return [flow, act];
}
