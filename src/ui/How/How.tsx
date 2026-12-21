import { useId, useRef, useState } from 'react';
import { COLORS } from '../../data/colors.ts';
import { EVENT_BY_ID } from '../../data/occasions.ts';
import type { TimeOfDay } from '../../state/flow.ts';
import {
  answerOf,
  HOW_OPTIONS,
  NO_PREFERENCE,
  ONE_ANSWER,
  QUESTIONS,
  soFar,
  toggleAvoid,
  type How as Answers,
  type Question as Asked,
} from '../../state/how.ts';
import { Icon, type IconName } from '../icons/Icon.tsx';
import { move } from '../motion.ts';
import { Button } from '../parts/Button/Button.tsx';
import { Choices } from '../parts/Choices/Choices.tsx';
import { PieceList, PieceListItem } from '../parts/PieceRow/PieceRow.tsx';
import { Question } from '../parts/Question/Question.tsx';
import { RoundButton } from '../parts/RoundButton/RoundButton.tsx';
import { Steps } from '../parts/Steps/Steps.tsx';
import { Dock } from '../parts/Dock/Dock.tsx';
import { usePhone } from '../usePhone.ts';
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
const AVOID = HOW_OPTIONS.avoid.map(({ value, label, dots }) => ({
  value,
  label,
  dots: dots.flatMap((id) => HEX.get(id) ?? []),
}));
/** Every answer but the one that changes nothing: that one is not choosing at all. */
const ANSWERS = {
  jacket: HOW_OPTIONS.jacket.filter((o) => 'said' in o),
  weather: HOW_OPTIONS.weather.filter((o) => 'said' in o),
  look: HOW_OPTIONS.look.filter((o) => 'said' in o),
  colour: HOW_OPTIONS.colour.filter((o) => 'said' in o),
};
const ICONS: Record<Asked, IconName> = {
  jacket: 'jacket',
  weather: 'sun',
  look: 'shirt',
  colour: 'drop',
  avoid: 'not-these',
};

/**
 * The second question (D69), all of it optional: five rows with nothing chosen, each opening only
 * if the visitor wants it, the way the pieces' rows do. An answer closes its row and shows on it. On
 * phones the bar at the bottom says the rest is up to us (D81).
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
  const phone = usePhone();
  const [open, setOpen] = useState<Asked | null>(null);
  /** The row that last opened or closed: the one that unfolds. */
  const [folding, setFolding] = useState<Asked | null>(null);
  const list = useRef<HTMLDivElement>(null);
  const { said, rest } = soFar(how, time);
  const asked: readonly Asked[] = [
    ...ONE_ANSWER.filter((question) => !ownJacket || question !== 'jacket'),
    'avoid',
  ];

  const focusRow = (question: Asked) => {
    list.current?.querySelector<HTMLElement>(`[data-question='${question}'] button`)?.focus();
  };

  const show = (question: Asked, next: boolean, also?: () => void) => {
    move(
      'panel',
      () => {
        also?.();
        setOpen(next ? question : null);
        setFolding(question);
      },
      {
        way: next ? 'open' : 'close',
        then: () => {
          focusRow(question);
        },
      },
    );
  };

  const answers = (question: Asked) => {
    if (question === 'avoid') {
      return (
        <Choices
          label={QUESTIONS.avoid.name}
          options={AVOID}
          chosen={how.avoid}
          onChoose={(group) => {
            onChange({ avoid: toggleAvoid(how.avoid, group) });
          }}
        />
      );
    }
    const options: readonly { value: string; label: string }[] = ANSWERS[question];
    return (
      <Choices
        label={QUESTIONS[question].name}
        options={options}
        chosen={[how[question]]}
        onChoose={(value) => {
          // Pressed again, it's let go and the row stays open; a new answer closes the row.
          if (value === how[question]) onChange({ [question]: NO_PREFERENCE[question] });
          else {
            show(question, false, () => {
              onChange({ [question]: value });
            });
          }
        }}
      />
    );
  };

  return (
    <main className={styles.how} aria-labelledby={id}>
      <div className={styles.question}>
        <Steps steps={steps} current={steps.length - 1} />
        <div className={styles.heading}>
          <RoundButton label="Back" direction="previous" tone="quiet" onClick={onBack} />
          <h1 id={id} tabIndex={-1} aria-describedby={`${id}-optional`} className={styles.title}>
            How do you like it?
          </h1>
          {phone ? null : (
            <span id={`${id}-optional`} className={styles.optional}>
              Optional
            </span>
          )}
        </div>
        {phone ? (
          <p id={`${id}-optional`} className={styles.skip}>
            All optional. Skip it and we’ll choose.
          </p>
        ) : null}
      </div>
      <div ref={list} className={styles.rows} data-move="card">
        <PieceList label="How you like it">
          {asked.map((question) => (
            <PieceListItem key={question} move={question === folding ? 'fold' : 'part'}>
              <div data-question={question}>
                <Question
                  name={QUESTIONS[question].name}
                  hint={QUESTIONS[question].hint}
                  icon={ICONS[question]}
                  answer={answerOf(how, question)}
                  open={open === question}
                  several={question === 'avoid'}
                  clearLabel={`the ${QUESTIONS[question].name.toLowerCase()}`}
                  onToggle={() => {
                    show(question, open !== question);
                  }}
                  onClear={() => {
                    onChange(
                      question === 'avoid'
                        ? { avoid: [] }
                        : { [question]: NO_PREFERENCE[question] },
                    );
                    // Clear goes with the answer, so the focus moves to the row it was on.
                    focusRow(question);
                  }}
                >
                  {answers(question)}
                </Question>
              </div>
            </PieceListItem>
          ))}
        </PieceList>
      </div>
      {phone ? (
        <Dock>
          <p className={styles.call}>
            <b>{EVENT_BY_ID.get(event)?.name}</b>
            {rest ? ' · everything else is our call' : null}
          </p>
          <Button iconEnd="arrow-right" onClick={onSuggest}>
            Suggest an outfit
          </Button>
        </Dock>
      ) : (
        <>
          {/* It grows with each answer, as one part: a picture of the whole page would show it twice. */}
          <section className={styles.panel} aria-labelledby={`${id}-so-far`} data-move="part">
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
            <p className={styles.after}>
              You can come back and change any of this from the outfit.
            </p>
          </section>
        </>
      )}
    </main>
  );
}
