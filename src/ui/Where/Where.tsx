import { useEffect, useId, useRef } from 'react';
import { EVENT_GUIDE } from '../../data/eventGuide.ts';
import { EVENT_BY_ID, EVENTS, type EventDef } from '../../data/occasions.ts';
import { asksTime, type TimeOfDay } from '../../state/flow.ts';
import { Icon } from '../icons/Icon.tsx';
import { Button } from '../parts/Button/Button.tsx';
import { RoundButton } from '../parts/RoundButton/RoundButton.tsx';
import { Segmented } from '../parts/Segmented/Segmented.tsx';
import { Steps } from '../parts/Steps/Steps.tsx';
import { usePhone } from '../usePhone.ts';
import styles from './Where.module.css';

export interface WhereProps {
  event: string | null;
  time: TimeOfDay;
  /** The questions, this one among them: Complete my outfit asks for the pieces first. */
  steps: readonly string[];
  onEvent: (event: string) => void;
  onTime: (time: TimeOfDay) => void;
  onNext: () => void;
  /** "No particular event": chosen and continued in one go. */
  onAnywhere: () => void;
  /** Back to the question before, when there is one. */
  onBack?: (() => void) | undefined;
  /** Check my outfit: the last question, and the outfit is the visitor's own. */
  check?: boolean;
}

const GROUPS = ['Work', 'Social', 'Everyday'] as const;
const TIMES = [
  { value: 'day', label: 'Day' },
  { value: 'evening', label: 'Evening' },
  { value: 'any', label: 'Not sure' },
] as const;

/**
 * The first question (canvas S1f and S1d): where you're going, and beside it what the chosen event
 * means. Nothing is chosen on arrival, since people tend to keep a default they didn't pick. On
 * phones the events are names only, and the meaning comes up from the bottom with Next (D81).
 */
export function Where({
  event,
  time,
  steps,
  onEvent,
  onTime,
  onNext,
  onAnywhere,
  onBack,
  check = false,
}: WhereProps) {
  const id = useId();
  const phone = usePhone();
  const chosen = event ? EVENT_BY_ID.get(event) : undefined;
  const means = event ? EVENT_GUIDE[event] : undefined;
  const groups = useRef<HTMLDivElement>(null);
  // The bar that comes up with the meaning can cover the event it's about.
  useEffect(() => {
    if (!phone || !event) return;
    groups.current?.querySelector('label:has(:checked)')?.scrollIntoView({ block: 'nearest' });
  }, [phone, event]);
  const anywhere = EVENT_BY_ID.get('none');
  return (
    <main className={styles.where} aria-labelledby={id}>
      <div className={styles.question}>
        <Steps steps={steps} current={steps.indexOf('Where')} />
        <div className={styles.heading}>
          {onBack ? (
            <RoundButton label="Back" direction="previous" tone="quiet" onClick={onBack} />
          ) : null}
          <h1 id={id} tabIndex={-1} className={styles.title}>
            Where are you going?
          </h1>
        </div>
        <div ref={groups} role="radiogroup" aria-labelledby={id} className={styles.groups}>
          {GROUPS.map((group) => (
            <div
              key={group}
              role="group"
              aria-labelledby={`${id}-${group}`}
              className={styles.group}
            >
              <span id={`${id}-${group}`} className={styles.caps}>
                {group}
              </span>
              {EVENTS.filter((e) => e.group === group).map((e) => (
                <EventTile
                  key={e.id}
                  name={id}
                  hint={!phone}
                  event={e}
                  chosen={e.id === event}
                  onChoose={onEvent}
                />
              ))}
            </div>
          ))}
        </div>
        {anywhere ? (
          <button type="button" className={styles.anywhere} onClick={onAnywhere}>
            <span>
              <span className={styles.name}>{anywhere.name}</span>{' '}
              {phone ? null : <span className={styles.hint}>· {anywhere.hint}</span>}
            </span>
            <Icon name="arrow-right" size={18} weight={2.4} />
          </button>
        ) : null}
      </div>
      <section
        className={styles.panel}
        data-chosen={chosen && means ? true : undefined}
        aria-labelledby={`${id}-means`}
      >
        {/* Read out when the event changes; the controls below it aren't. */}
        <div className={styles.meaning} aria-live="polite">
          <span id={`${id}-means`} className={styles.label}>
            What it means
          </span>
          {chosen && means ? (
            <>
              <h2 key={`${chosen.id}.name`} className={styles.event} data-enter>
                {chosen.name}
              </h2>
              <p key={chosen.id} className={styles.text} data-enter>
                {means}
              </p>
            </>
          ) : phone ? null : (
            <p className={styles.lead}>
              Choose where you’re going. You’ll see what people usually wear there, and anything
              worth knowing, before we {check ? 'check your' : 'pick the'} outfit.
            </p>
          )}
        </div>
        {chosen && means ? (
          <>
            {asksTime(event) ? (
              <div className={styles.time} data-enter>
                <Segmented label="Day or evening?" options={TIMES} value={time} onChange={onTime} />
              </div>
            ) : null}
            <Button iconEnd="arrow-right" onClick={onNext}>
              {check ? 'Check my outfit' : 'Next'}
            </Button>
            {check || phone ? null : (
              <p className={styles.after}>
                Next, tell us more if you like, or go straight to the outfit.
              </p>
            )}
          </>
        ) : null}
      </section>
    </main>
  );
}

interface EventTileProps {
  name: string;
  /** What people wear there, under the name. */
  hint: boolean;
  event: EventDef;
  chosen: boolean;
  onChoose: (event: string) => void;
}

function EventTile({ name, hint, event, chosen, onChoose }: EventTileProps) {
  return (
    <label className={styles.tile}>
      <input
        type="radio"
        className="visually-hidden"
        name={name}
        value={event.id}
        checked={chosen}
        onChange={() => {
          onChoose(event.id);
        }}
      />
      <span className={styles.tileText}>
        <span className={styles.name}>{event.name}</span>{' '}
        {hint ? <span className={styles.hint}>{event.hint}</span> : null}
      </span>
      {chosen && hint ? (
        <span className={styles.tick} data-enter="pop">
          <Icon name="check" size={16} weight={2.8} />
        </span>
      ) : null}
    </label>
  );
}
