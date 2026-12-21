import type { ResolvedOutfit } from '../../engine/resolve.ts';
import { Icon } from '../icons/Icon.tsx';
import { OutfitView } from '../OutfitView/OutfitView.tsx';
import { Skeleton } from '../OutfitView/Skeleton.tsx';
import { RoundButton } from '../parts/RoundButton/RoundButton.tsx';
import { Stamp } from '../parts/Stamp/Stamp.tsx';
import { useLinger } from '../motion.ts';
import { useBoxHeight } from '../useBoxHeight.ts';
import styles from './Stage.module.css';

export interface StageProps {
  /** null: nothing to show yet, so a skeleton stands there. */
  outfit: ResolvedOutfit | null;
  /** No outfit is on its way either: the skeleton's light stops. */
  stopped?: boolean;
  /** The figure in words, when some of it stands in for pieces not picked yet. */
  label?: string;
  /** "Ranking for the office…", once the wait is worth mentioning (canvas ST1). */
  pending?: string | null;
  stamp?: string | null;
  /** `warn`: something is in the way (canvas N7). */
  stampTone?: 'plain' | 'warn';
  /** Which outfit is on, and of how many. */
  at?: number;
  count?: number;
  onFlip?: (to: number) => void;
}

/** The photos' own height: any taller and they blur. */
const TALLEST = 880;

/** The figure's panel on the result: previous and next, and a dot for each outfit. */
export function Stage({
  outfit,
  stopped = false,
  label,
  pending = null,
  stamp = null,
  stampTone = 'plain',
  at = 0,
  count = 0,
  onFlip,
}: StageProps) {
  const [room, height] = useBoxHeight<HTMLDivElement>();
  const stamped = useLinger(pending ? null : stamp);
  const waiting = useLinger(pending);
  return (
    <section
      className={styles.stage}
      data-on-stage
      data-move="stage"
      aria-label="The outfit on the figure"
    >
      <div ref={room} className={styles.room} data-dimmed={outfit && pending ? true : undefined}>
        {height === 0 ? null : outfit ? (
          <OutfitView outfit={outfit} label={label} height={Math.min(height, TALLEST)} />
        ) : (
          <Skeleton height={Math.min(height, TALLEST)} still={stopped} />
        )}
      </div>
      {stamped.shown ? (
        <span className={styles.stamp} data-enter="stamp" data-leave={stamped.leaving || undefined}>
          <Stamp size="small" tone={stampTone}>
            {stamped.shown}
          </Stamp>
        </span>
      ) : null}
      {waiting.shown ? (
        <span
          role="status"
          className={styles.pending}
          data-enter="fade"
          data-leave={waiting.leaving || undefined}
        >
          <Icon name="turning" size={18} weight={2.6} className={styles.turning} />
          {waiting.shown}
        </span>
      ) : null}
      {onFlip && count > 1 ? (
        <>
          <span className={styles.previous}>
            <RoundButton
              label="Previous outfit"
              direction="previous"
              unavailable={at === 0}
              onClick={() => {
                onFlip(at - 1);
              }}
            />
          </span>
          <span className={styles.next}>
            <RoundButton
              label="Next outfit"
              direction="next"
              unavailable={at === count - 1}
              onClick={() => {
                onFlip(at + 1);
              }}
            />
          </span>
          <span
            className={styles.dots}
            role="img"
            aria-label={`Outfit ${String(at + 1)} of ${String(count)}`}
          >
            {Array.from({ length: count }, (_, i) => (
              <span key={i} className={styles.dot} data-on={i === at || undefined} />
            ))}
          </span>
        </>
      ) : null}
    </section>
  );
}
