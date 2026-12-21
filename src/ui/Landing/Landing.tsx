import { EXAMPLE, EXAMPLE_OUTFIT, exampleCaption } from '../../state/landing.ts';
import { Icon } from '../icons/Icon.tsx';
import { OutfitView } from '../OutfitView/OutfitView.tsx';
import { Button } from '../parts/Button/Button.tsx';
import { Stamp } from '../parts/Stamp/Stamp.tsx';
import { useBoxHeight } from '../useBoxHeight.ts';
import styles from './Landing.module.css';

export interface LandingProps {
  onSuggest: () => void;
  /** A tool's card shows once the tool is built (D64). */
  onComplete?: () => void;
  onCheck?: () => void;
}

/** The photos' own height: any taller and they blur. */
const TALLEST = 880;

/**
 * The front door (canvas L4): what the app does in one line, the main path, the two tools beside
 * it, and a real suggestion with its reason. The page's colours come from that outfit.
 */
export function Landing({ onSuggest, onComplete, onCheck }: LandingProps) {
  const [room, height] = useBoxHeight<HTMLDivElement>();
  const caption = exampleCaption();
  return (
    <main className={styles.landing}>
      <div className={styles.pitch}>
        <h1 tabIndex={-1} className={styles.promise}>
          Say where you’re going. We’ll pick the outfit.
        </h1>
        <p className={styles.how}>
          Every outfit is checked against menswear’s colour rules and explained in plain English.
        </p>
        <Button iconEnd="arrow-right" onClick={onSuggest}>
          Suggest an outfit
        </Button>
        {onComplete || onCheck ? (
          <div className={styles.tools}>
            {onComplete ? (
              <Tool
                name="Complete my outfit"
                line="Got a piece? We’ll build the rest around it."
                onOpen={onComplete}
              />
            ) : null}
            {onCheck ? (
              <Tool
                name="Check my outfit"
                line="Already dressed? We’ll tell you if it works."
                onOpen={onCheck}
              />
            ) : null}
          </div>
        ) : null}
      </div>
      <figure className={styles.stage} data-on-stage data-move="stage">
        <div ref={room} className={styles.room}>
          {height > 0 ? (
            <OutfitView outfit={EXAMPLE_OUTFIT} height={Math.min(height, TALLEST)} ground="stage" />
          ) : null}
        </div>
        {EXAMPLE.classic ? (
          <span className={styles.stamp} data-enter="stamp">
            <Stamp size="small">Classic.</Stamp>
          </span>
        ) : null}
        <figcaption className={styles.caption}>
          <b>{caption.event}</b> {caption.reason}
        </figcaption>
      </figure>
    </main>
  );
}

/** A way in for someone who already has clothes in mind: the whole card is one button. */
function Tool({ name, line, onOpen }: { name: string; line: string; onOpen: () => void }) {
  return (
    <button type="button" className={styles.tool} onClick={onOpen}>
      <span className={styles.toolText}>
        <span className={styles.toolName}>{name}</span>{' '}
        <span className={styles.toolLine}>{line}</span>
      </span>
      <Icon name="chevron-right" size={20} weight={2.4} />
    </button>
  );
}
