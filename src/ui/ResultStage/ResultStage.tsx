import type { Ref } from 'react';
import type { ResolvedOutfit } from '../../engine/resolve.ts';
import type { CheckItem } from '../../state/results.ts';
import { Icon } from '../icons/Icon.tsx';
import type { OwnColors } from '../OutfitView/figure.ts';
import { OutfitView } from '../OutfitView/OutfitView.tsx';
import { TABLET, useMedia } from '../useMedia.ts';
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
  /** Under the seal: the evidence behind the pick, as the engine's rule wrote it. */
  note?: string;
  /** The check path: what was checked, a pass or an issue each. */
  checks?: readonly CheckItem[];
  /** "Balanced contrast · Formality 3 of 5". */
  tags: string;
  /** After a swap: one step back to the ranked outfit ("Back to No. 01"). */
  back?: { label: string; onClick: () => void };
  /**
   * A change is taking a while to rank (150 ms): the rank line says so ("RANKING FOR DINNER
   * OUT…"), the photo dims and the words go quiet, and nothing moves.
   */
  pending?: string;
  headingId: string;
  /** Focused when the first result arrives. */
  headingRef?: Ref<HTMLHeadingElement>;
  phone: boolean;
}

/**
 * The outfit on stage (CLAUDE.md §8.4): its figure, rank, name, reason, seal and rule tags. The
 * seal and tags are text, not pills, so they don't read as buttons (D39).
 */
export function ResultStage({
  outfit,
  own,
  eyebrow,
  title,
  reason,
  roughNote,
  classic,
  note,
  checks,
  tags,
  back,
  pending,
  headingId,
  headingRef,
  phone,
}: ResultStageProps) {
  const tablet = useMedia(TABLET);
  return (
    <section
      className={styles.stage}
      data-pending={pending ? 'true' : undefined}
      aria-labelledby={headingId}
    >
      <div className={styles.panel}>
        <OutfitView outfit={outfit} own={own} height={phone ? 400 : tablet ? 420 : 440} />
      </div>
      <div className={styles.text}>
        <span className={styles.eyebrow}>{pending ?? eyebrow}</span>
        <h1 id={headingId} ref={headingRef} tabIndex={-1} className={styles.title}>
          {title}
        </h1>
        <p className={styles.reason}>{reason}</p>
        {roughNote ? <p className={styles.rough}>{roughNote}</p> : null}
        {classic ? (
          <div className={styles.classic}>
            <p className={styles.seal}>
              <Icon name="seal" size={16} weight={1.8} />
              The Classic Choice
            </p>
            {note ? <p className={styles.sealNote}>{note}</p> : null}
          </div>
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
        <p className={styles.tags}>{tags}</p>
        {back ? (
          <button type="button" className={styles.back} onClick={back.onClick}>
            <span aria-hidden="true">←</span>
            {back.label}
          </button>
        ) : null}
      </div>
    </section>
  );
}
