import type { ResolvedOutfit } from '../../engine/resolve.ts';
import { Icon } from '../icons/Icon.tsx';
import type { OwnColors } from '../OutfitView/figure.ts';
import { OutfitView } from '../OutfitView/OutfitView.tsx';
import styles from './Alternatives.module.css';

/** One card: a mini figure, a name and a mono line under it. */
export interface OutfitCard {
  key: string;
  name: string;
  sub: string;
  /** On stage (alternatives) or applied (fixes): ringed. */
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
 * Outfits as cards (CLAUDE.md §8.4): the first screen's six alternatives, the one on stage ringed,
 * or the check path's fixes, which share their shape. A grid of three on wider screens, a sideways
 * rail on phones.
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
            {phone ? null : <Icon name="chevron-right" size={14} weight={2} />}
          </button>
        ) : null}
      </div>
      <ol className={styles.cards}>
        {cards.map((card, i) => (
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
