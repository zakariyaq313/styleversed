import { useCallback, useEffect, useRef, useState } from 'react';
import {
  flowReducer,
  goTo,
  readFlow,
  writeFlow,
  type Flow,
  type FlowAction,
  type Screen,
} from '../state/flow.ts';
import { dropWaitingAddress, openEntry, writeAddress } from './address.ts';
import { move, type Way } from './motion.ts';

/**
 * The screens from first to last, which is what makes a change of screen a step on or back. How
 * outfits are judged is last: it's a step aside from any of them.
 */
const ORDER: readonly Screen[] = ['landing', 'pieces', 'where', 'how', 'result', 'judged'];
const wayTo = (from: Screen, to: Screen): Way =>
  ORDER.indexOf(to) > ORDER.indexOf(from) ? 'in' : 'out';

const addressOf = (flow: Flow) => window.location.pathname + writeFlow(flow);

/**
 * The flow, kept in the address. A new screen adds a history entry, so the browser's Back returns
 * to the last one; an answer updates the entry it was given on.
 */
export function useFlow(): [Flow, (action: FlowAction) => void] {
  const [flow, setFlow] = useState(() => readFlow(window.location.search));
  /** When the answers in `flow` were given. */
  const answeredAt = useRef(openEntry().at);
  /** A screen is being replaced. A second press on the one leaving would skip the one arriving. */
  const leaving = useRef(false);

  // On Back the browser would scroll the screen that is leaving to where the other one had been.
  useEffect(() => {
    const { scrollRestoration } = window.history;
    window.history.scrollRestoration = 'manual';
    return () => {
      window.history.scrollRestoration = scrollRestoration;
    };
  }, []);

  useEffect(() => {
    const read = (event: PopStateEvent) => {
      dropWaitingAddress();
      const { at } = openEntry();
      const next = goTo(flow, readFlow(window.location.search), at > answeredAt.current);
      // What was shown wins only over older answers; the landing and a newer entry bring their own.
      if (next.screen === 'landing' || flow.screen === 'landing') answeredAt.current = at;
      else answeredAt.current = Math.max(at, answeredAt.current);
      // On a swipe back the browser has already shown the way.
      if (next.screen === flow.screen || event.hasUAVisualTransition) {
        leaving.current = false;
        setFlow(next);
      } else {
        leaving.current = true;
        move(
          'screen',
          () => {
            leaving.current = false;
            setFlow(next);
          },
          { way: wayTo(flow.screen, next.screen) },
        );
      }
      // The entry takes the latest answers, so a reload keeps them too.
      writeAddress(addressOf(next), { from: null, at: answeredAt.current });
    };
    window.addEventListener('popstate', read);
    return () => {
      window.removeEventListener('popstate', read);
    };
  }, [flow]);

  const act = useCallback(
    (action: FlowAction) => {
      if (leaving.current) return;
      const next = flowReducer(flow, action);
      const { from } = openEntry();
      // The pieces can also have been opened from a result ("Build an outfit around these").
      const fromResult = flow.screen === 'pieces' && from === 'result';
      const fromAny = flow.screen === 'judged' && from !== null;
      if (action.type === 'back' && (from === next.screen || fromResult || fromAny)) {
        leaving.current = true;
        window.history.back();
        return;
      }
      if (next.screen === flow.screen) setFlow(next);
      else {
        leaving.current = true;
        move(
          'screen',
          () => {
            leaving.current = false;
            setFlow(next);
          },
          { way: wayTo(flow.screen, next.screen) },
        );
      }
      answeredAt.current = Date.now();
      writeAddress(addressOf(next), {
        from: next.screen === flow.screen ? null : flow.screen,
        at: answeredAt.current,
      });
    },
    [flow],
  );

  return [flow, act];
}
