import { useId } from 'react';
import { COLORS } from '../../data/colors.ts';
import { EVENT_BY_ID } from '../../data/occasions.ts';
import type { TimeOfDay } from '../../state/flow.ts';
import { HOW_OPTIONS, soFar, toggleAvoid, type How as Answers } from '../../state/how.ts';
import { Icon } from '../icons/Icon.tsx';
import { Button } from '../parts/Button/Button.tsx';
import { Choices } from '../parts/Choices/Choices.tsx';
import { RoundButton } from '../parts/RoundButton/RoundButton.tsx';
import { Steps } from '../parts/Steps/Steps.tsx';
import styles from './How.module.css';

export interface HowProps {
  event: string;
  time: TimeOfDay;
  how: Answers;
  /** The questions, this one last. */
  steps: readonly string[];
  /** The visitor is wearing a jacket of their own, so there is nothing to ask about one. */
  ownJacket?: boolean;
  onChange: (change: Partial<Answers>) => void;
  onBack: () => void;
  onSuggest: () => void;
}

const HEX: ReadonlyMap<string, string> = new Map(COLORS.map((c) => [c.id, c.hex]));
const AVOID = [
  { value: 'nothing' as const, label: 'None' },
  ...HOW_OPTIONS.avoid.map(({ value, label, dots }) => ({
    value,
    label,
    dots: dots.flatMap((id) => HEX.get(id) ?? []),
  })),
];

/**
 * The second question (canvas S2f), all of it optional: every row starts on the answer that
 * changes nothing, so the outfit is always one press away.
 */
export function How({
  event,
  time,
  how,
  steps,
  ownJacket = false,
  onChange,
  onBack,
  onSuggest,
}: HowProps) {
  const id = useId();
  const { said, rest } = soFar(how, time);
  return (
    <main className={styles.how} aria-labelledby={id}>
      <div className={styles.question}>
        <Steps steps={steps} current={steps.length - 1} />
        <div className={styles.heading}>
          <RoundButton label="Back" direction="previous" tone="quiet" onClick={onBack} />
          <h1 id={id} tabIndex={-1} className={styles.title}>
            How do you like it?
          </h1>
        </div>
        <div>
          {ownJacket ? null : (
            <Choices
              label="Jacket"
              options={HOW_OPTIONS.jacket}
              chosen={[how.jacket]}
              onChoose={(jacket) => {
                onChange({ jacket });
              }}
            />
          )}
          <Choices
            label="Weather"
            options={HOW_OPTIONS.weather}
            chosen={[how.weather]}
            onChoose={(weather) => {
              onChange({ weather });
            }}
          />
          <Choices
            label="Look"
            options={HOW_OPTIONS.look}
            chosen={[how.look]}
            onChoose={(look) => {
              onChange({ look });
            }}
          />
          <Choices
            label="Colour"
            options={HOW_OPTIONS.colour}
            chosen={[how.colour]}
            onChoose={(colour) => {
              onChange({ colour });
            }}
          />
          <Choices
            label="Avoid"
            several
            options={AVOID}
            chosen={how.avoid.length > 0 ? how.avoid : ['nothing']}
            onChoose={(group) => {
              onChange({ avoid: group === 'nothing' ? [] : toggleAvoid(how.avoid, group) });
            }}
          />
        </div>
      </div>
      <section className={styles.panel} aria-labelledby={`${id}-so-far`}>
        <span id={`${id}-so-far`} className={styles.label}>
          So far
        </span>
        <h2 className={styles.event}>{EVENT_BY_ID.get(event)?.name}</h2>
        <ul className={styles.list}>
          {said.map((line) => (
            <li key={line} className={styles.said} data-enter>
              <span className={styles.tick}>
                <Icon name="check" size={14} weight={2.8} />
              </span>
              {line}
            </li>
          ))}
          {rest ? (
            <li className={styles.rest} data-alone={said.length === 0 || undefined}>
              {rest}
            </li>
          ) : null}
        </ul>
        <Button iconEnd="arrow-right" onClick={onSuggest}>
          Suggest an outfit
        </Button>
        <p className={styles.after}>You can come back and change any of this from the outfit.</p>
      </section>
    </main>
  );
}
