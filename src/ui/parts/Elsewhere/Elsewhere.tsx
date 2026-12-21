import { Button } from '../Button/Button.tsx';
import styles from './Elsewhere.module.css';

export interface ElsewhereProps {
  events: readonly { id: string; name: string }[];
  onEvent: (event: string) => void;
}

/** The events that would take the visitor's pieces, each a press away (canvas N7). */
export function Elsewhere({ events, onEvent }: ElsewhereProps) {
  if (events.length === 0) return null;
  return (
    <div className={styles.elsewhere} role="group" aria-label="It still works for">
      <p aria-hidden="true">It still works for</p>
      <div className={styles.events}>
        {events.map(({ id, name }) => (
          <Button
            key={id}
            variant="quiet"
            onClick={() => {
              onEvent(id);
            }}
          >
            {name}
          </Button>
        ))}
      </div>
    </div>
  );
}
