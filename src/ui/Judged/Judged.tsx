import { useId, useState } from 'react';
import type { StyleOptions } from '../../engine/rules.ts';
import { JUDGED, SCHOOL_HINT, SCHOOLS, TIERS } from '../../state/judged.ts';
import { Choices } from '../parts/Choices/Choices.tsx';
import { RoundButton } from '../parts/RoundButton/RoundButton.tsx';
import { Segmented } from '../parts/Segmented/Segmented.tsx';
import { Switch } from '../parts/Switch/Switch.tsx';
import { TierBadge } from '../parts/TierBadge/TierBadge.tsx';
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
 * them every rule by group, with how widely it's agreed on and where it comes from.
 */
export function Judged({ style, onStyle, onBack }: JudgedProps) {
  const id = useId();
  const [open, setOpen] = useState(JUDGED[0]?.id ?? '');
  const group = JUDGED.find((g) => g.id === open);
  return (
    <main className={styles.judged} aria-labelledby={id}>
      <div className={styles.about}>
        <div className={styles.heading}>
          <RoundButton label="Back" direction="previous" tone="quiet" onClick={onBack} />
          <h1 id={id} tabIndex={-1} className={styles.title}>
            How outfits are judged
          </h1>
        </div>
        <p className={styles.lead}>
          We follow menswear’s written conventions, not colour-wheel maths. Every rule says how
          widely it’s agreed and where it comes from.
        </p>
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
        <section className={styles.options} aria-labelledby={`${id}-options`}>
          <h2 id={`${id}-options`} className={styles.optionsTitle}>
            Your options
          </h2>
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
        </section>
      </div>
      <section className={styles.rules} aria-labelledby={`${id}-rules`}>
        <h2 id={`${id}-rules`} className="visually-hidden">
          The rules
        </h2>
        <Choices label="Which rules" options={GROUPS} chosen={[open]} onChoose={setOpen} />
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
