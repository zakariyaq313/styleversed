import type { ResolvedOutfit } from '../../engine/resolve.ts';
import type { AltCard } from '../../state/results.ts';
import { Icon } from '../icons/Icon.tsx';
import type { OwnColors } from '../OutfitView/figure.ts';
import { OutfitView } from '../OutfitView/OutfitView.tsx';
import styles from './Alternatives.module.css';

export interface AlternativesProps {
  cards: readonly (AltCard & { outfit: ResolvedOutfit })[];
  own: OwnColors;
  /** "See all 214". */
  moreLabel: string;
  onPick: (rank: number) => void;
  onSeeAll: () => void;
  headingId: string;
  phone: boolean;
}

/**
 * "Other ways to wear it" (CLAUDE.md §8.4): the first screen's six outfits as cards, the one on
 * stage ringed. A grid of three on wider screens, a sideways rail on phones.
 */
export function Alternatives({
  cards,
  own,
  moreLabel,
  onPick,
  onSeeAll,
  headingId,
  phone,
}: AlternativesProps) {
  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <div className={styles.head}>
        <h2 id={headingId} className={styles.title}>
          Other ways to wear it
        </h2>
        <button type="button" className={styles.more} onClick={onSeeAll}>
          {moreLabel}
          {phone ? null : <Icon name="chevron-right" size={14} weight={2} />}
        </button>
      </div>
      <ol className={styles.cards}>
        {cards.map((card) => (
          <li key={card.key} className={styles.item}>
            <button
              type="button"
              className={styles.card}
              data-on={card.onStage}
              aria-current={card.onStage ? 'true' : undefined}
              onClick={() => {
                onPick(card.rank);
              }}
            >
              <span className={styles.mini}>
                <OutfitView outfit={card.outfit} own={own} height={phone ? 60 : 64} decorative />
              </span>
              <span className={styles.words}>
                <span className={styles.name}>{card.name}</span>
                <span className={styles.sub}>{card.sub}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
