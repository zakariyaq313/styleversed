import type { ResolvedOutfit } from '../../engine/resolve.ts';
import { Icon } from '../icons/Icon.tsx';
import type { OwnColors } from '../OutfitView/figure.ts';
import { OutfitView } from '../OutfitView/OutfitView.tsx';
import styles from './Alternatives.module.css';

/** One card: a small figure, a name, what it shares with the stage, and a mono line. */
export interface OutfitCard {
  key: string;
  name: string;
  /** "Same khaki chinos": the pieces it shares with the outfit on stage. */
  same?: string | null;
  sub: string;
  /** On stage: filled, with an "On stage" badge. */
  onStage: boolean;
  outfit: ResolvedOutfit;
}

export interface AlternativesProps {
  /** "Other ways to wear it", "Small changes that fix it". */
  title: string;
  cards: readonly OutfitCard[];
  own: OwnColors;
  /** "See all 214" and what it opens; the check path's fixes have none. */
  more?: { label: string; onClick: () => void };
  onPick: (index: number) => void;
  headingId: string;
  phone: boolean;
}

/**
 * Outfits as cards (CLAUDE.md §8.4): the first screen's six alternatives, the one on stage filled
 * and badged, or the check path's fixes, which share their shape. Each shows its figure at
 * 64 × 170 (D39). A grid of three on wider screens; on phones a sideways rail that leaves out the
 * outfit on stage, already shown above it.
 */
export function Alternatives({
  title,
  cards,
  own,
  more,
  onPick,
  headingId,
  phone,
}: AlternativesProps) {
  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <div className={styles.head}>
        <h2 id={headingId} className={styles.title}>
          {title}
        </h2>
        {more ? (
          <button type="button" className={styles.more} onClick={more.onClick}>
            {more.label}
            <Icon name="chevron-right" size={14} weight={2} />
          </button>
        ) : null}
      </div>
      <ol className={styles.cards}>
        {cards.map((card, i) =>
          phone && card.onStage ? null : (
            <li key={card.key} className={styles.item}>
              <button
                type="button"
                className={styles.card}
                data-on={card.onStage}
                aria-current={card.onStage ? 'true' : undefined}
                onClick={() => {
                  onPick(i);
                }}
              >
                <span className={styles.tile}>
                  <OutfitView outfit={card.outfit} own={own} height={170} decorative />
                </span>
                <span className={styles.words}>
                  {card.onStage ? <span className={styles.badge}>On stage</span> : null}
                  <span className={styles.name}>{card.name}</span>
                  {card.same ? <span className={styles.same}>{card.same}</span> : null}
                  <span className={styles.sub}>{card.sub}</span>
                </span>
              </button>
            </li>
          ),
        )}
      </ol>
    </section>
  );
}
