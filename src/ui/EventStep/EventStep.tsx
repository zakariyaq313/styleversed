import { EVENTS, OCCASIONS, type EventGroup } from '../../data/occasions.ts';
import { RadioCard } from '../RadioCard/RadioCard.tsx';
import styles from './EventStep.module.css';

const GROUPS: readonly EventGroup[] = ['Work', 'Social', 'Everyday', 'Or'];

export interface EventStepProps {
  labelledBy: string;
  event: string | null;
  onSelect: (event: string) => void;
}

/** Step 2: twelve everyday events and "No particular event", each showing the level it sets. */
export function EventStep({ labelledBy, event, onSelect }: EventStepProps) {
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className={styles.groups}>
      {GROUPS.map((group) => {
        const events = EVENTS.filter((e) => e.group === group);
        const wide = events.length === 1;
        return (
          <div
            key={group}
            role="group"
            aria-labelledby={`event-group-${group}`}
            className={styles.group}
          >
            <span id={`event-group-${group}`} className={styles.groupName}>
              {group}
            </span>
            <div className={wide ? styles.wide : styles.grid}>
              {events.map((e) => (
                <RadioCard
                  key={e.id}
                  name="event"
                  value={e.id}
                  checked={event === e.id}
                  onSelect={onSelect}
                  title={e.name}
                  description={e.hint}
                  footnote={OCCASIONS[e.occasion].name}
                  variant={wide ? 'wide' : 'event'}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
