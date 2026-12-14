import type { Ref } from 'react';
import type { ResolvedOutfit } from '../../engine/resolve.ts';
import type { CheckItem } from '../../state/results.ts';
import { Icon } from '../icons/Icon.tsx';
import type { OwnColors } from '../OutfitView/figure.ts';
import { OutfitView } from '../OutfitView/OutfitView.tsx';
import styles from './ResultStage.module.css';

export interface ResultStageProps {
  outfit: ResolvedOutfit;
  own: OwnColors;
  /** "BEST MATCH · 01 OF 214". */
  eyebrow: string;
  /** The strategy's name. */
  title: string;
  reason: string;
  /** Your own colour is far from every named colour (D32): the pairings are approximate. */
  roughNote?: string;
  classic: boolean;
  /** The check path: what was checked, a pass or an issue each. */
  checks?: readonly CheckItem[];
  tags: readonly string[];
  headingId: string;
  /** Focused when the first result arrives. */
  headingRef?: Ref<HTMLHeadingElement>;
  phone: boolean;
}

/** The outfit on stage (CLAUDE.md §8.4): its figure, rank, name, reason, seal and rule tags. */
export function ResultStage({
  outfit,
  own,
  eyebrow,
  title,
  reason,
  roughNote,
  classic,
  checks,
  tags,
  headingId,
  headingRef,
  phone,
}: ResultStageProps) {
  return (
    <section className={styles.stage} aria-labelledby={headingId}>
      <div className={styles.panel}>
        <OutfitView outfit={outfit} own={own} height={phone ? 264 : 400} />
      </div>
      <div className={styles.text}>
        <span className={styles.eyebrow}>{eyebrow}</span>
        <h1 id={headingId} ref={headingRef} tabIndex={-1} className={styles.title}>
          {title}
        </h1>
        <p className={styles.reason}>{reason}</p>
        {roughNote ? <p className={styles.rough}>{roughNote}</p> : null}
        {classic ? (
          <span className={styles.seal}>
            <Icon name="seal" size={phone ? 17 : 18} />
            The Classic Choice
          </span>
        ) : null}
        {checks ? (
          <ul aria-label="What we checked" className={styles.checks}>
            {checks.map((c) => (
              <li key={c.title} className={styles.check}>
                <span className={styles.mark} data-pass={c.pass} aria-hidden="true">
                  <Icon name={c.pass ? 'check' : 'issue'} size={phone ? 13 : 14} weight={2.6} />
                </span>
                <span className={styles.checkWords}>
                  <span className={styles.checkTitle}>
                    <span className="visually-hidden">{c.pass ? 'Fine: ' : 'To look at: '}</span>
                    {c.title}
                  </span>
                  <span className={styles.checkText}>{c.text}</span>
                  {c.source ? <span className={styles.checkSource}>{c.source}</span> : null}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        <ul aria-label="Rule tags" className={styles.tags}>
          {tags.map((t) => (
            <li key={t} className={styles.tag}>
              {t}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
