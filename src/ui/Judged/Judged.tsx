import { useId, useRef, useState, type ReactNode } from 'react';
import type { StyleOptions } from '../../engine/rules.ts';
import { JUDGED, SCHOOL_HINT, SCHOOLS, TIERS } from '../../state/judged.ts';
import type { IconName } from '../icons/Icon.tsx';
import { move } from '../motion.ts';
import { Choices } from '../parts/Choices/Choices.tsx';
import { PieceList, PieceListItem } from '../parts/PieceRow/PieceRow.tsx';
import { Question } from '../parts/Question/Question.tsx';
import { RoundButton } from '../parts/RoundButton/RoundButton.tsx';
import { Segmented } from '../parts/Segmented/Segmented.tsx';
import { Switch } from '../parts/Switch/Switch.tsx';
import { TierBadge } from '../parts/TierBadge/TierBadge.tsx';
import { usePhone } from '../usePhone.ts';
import styles from './Judged.module.css';

export interface JudgedProps {
  style: StyleOptions;
  onStyle: (change: Partial<StyleOptions>) => void;
  /** Back to the screen it was opened from. */
  onBack: () => void;
}

const GROUPS = JUDGED.map(({ id, label, entries }) => ({
  value: id,
  label,
  count: entries.length,
}));

/**
 * How outfits are judged (canvas J2): what the tiers mean and the visitor's two options, and beside
 * them every rule by group, with how widely it's agreed on and where it comes from. On phones the
 * first two fold into a row each, so the rules start on the first screen (D81).
 */
export function Judged({ style, onStyle, onBack }: JudgedProps) {
  const id = useId();
  const [open, setOpen] = useState(JUDGED[0]?.id ?? '');
  const group = JUDGED.find((g) => g.id === open);
  const phone = usePhone();
  const rules = useRef<HTMLElement>(null);
  const choose = (next: string) => {
    setOpen(next);
    // From down a long group on a phone, another one starts at its top.
    const section = rules.current;
    if (phone && section && section.getBoundingClientRect().top < 0) {
      section.scrollIntoView({ block: 'start' });
    }
  };
  const tiers = (
    <ul className={styles.tiers}>
      {TIERS.map(({ tier, means, count }) => (
        <li key={tier}>
          <span>
            <TierBadge tier={tier} />
          </span>
          <span className={styles.means}>{means}</span>
          <b>
            {count}
            <span className="visually-hidden"> rules</span>
          </b>
        </li>
      ))}
    </ul>
  );
  const options = (
    <>
      <Segmented
        label="Shoe school"
        hint={SCHOOL_HINT[style.shoeSchool]}
        options={SCHOOLS}
        value={style.shoeSchool}
        onChange={(shoeSchool) => {
          onStyle({ shoeSchool });
        }}
      />
      <div className={styles.option}>
        <Switch
          label="Match warm and cool tones"
          hint="Weakly sourced, off by default."
          checked={style.temperatureMatched}
          onChange={(temperatureMatched) => {
            onStyle({ temperatureMatched });
          }}
        />
      </div>
    </>
  );
  return (
    <main className={styles.judged} aria-labelledby={id}>
      <div className={styles.heading}>
        <RoundButton label="Back" direction="previous" tone="quiet" onClick={onBack} />
        <h1 id={id} tabIndex={-1} className={styles.title}>
          How outfits are judged
        </h1>
      </div>
      <div className={styles.about}>
        <p className={styles.lead}>
          We follow menswear’s written conventions, not colour-wheel maths. Every rule says how
          widely it’s agreed and where it comes from.
        </p>
        {phone ? (
          <PieceList label="About the rules">
            <Fold name="What the labels mean" hint="How widely a rule is agreed" icon="seal">
              {tiers}
            </Fold>
            <Fold name="Your options" hint="Shoe school, tone matching" icon="sliders">
              <div className={styles.folded}>{options}</div>
            </Fold>
          </PieceList>
        ) : (
          <>
            {tiers}
            <section className={styles.options} aria-labelledby={`${id}-options`}>
              <h2 id={`${id}-options`} className={styles.optionsTitle}>
                Your options
              </h2>
              {options}
            </section>
          </>
        )}
      </div>
      <section ref={rules} className={styles.rules} aria-labelledby={`${id}-rules`}>
        <h2 id={`${id}-rules`} className="visually-hidden">
          The rules
        </h2>
        <div className={styles.groups}>
          <Choices row label="Which rules" options={GROUPS} chosen={[open]} onChoose={choose} />
        </div>
        <ul key={open} className={styles.list} aria-label={group?.label} data-enter>
          {group?.entries.map(({ title, text, tier, sources }) => (
            <li key={title} className={styles.rule}>
              <h3 className={styles.ruleTitle}>{title}</h3>
              <span className={styles.badge}>
                <TierBadge tier={tier} />
              </span>
              <p className={styles.text}>
                {text}
                {sources ? <span className={styles.sources}> · {sources}</span> : null}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

/** A row that opens on what it's about, as the questions on How do. */
function Fold({
  name,
  hint,
  icon,
  children,
}: {
  name: string;
  hint: string;
  icon: IconName;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <PieceListItem move="fold">
      <Question
        name={name}
        hint={hint}
        icon={icon}
        answer={null}
        open={open}
        onToggle={() => {
          move(
            'panel',
            () => {
              setOpen(!open);
            },
            { way: open ? 'close' : 'open' },
          );
        }}
      >
        {children}
      </Question>
    </PieceListItem>
  );
}
