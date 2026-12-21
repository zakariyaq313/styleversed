import { cssColor } from '../../color/css.ts';
import { EXAMPLE, EXAMPLE_OUTFIT, EXAMPLES, exampleCaption } from '../../state/landing.ts';
import { themeFor, themeItems } from '../../theme/deriveTheme.ts';
import { Icon } from '../icons/Icon.tsx';
import { figureLabel } from '../OutfitView/figure.ts';
import { OutfitView } from '../OutfitView/OutfitView.tsx';
import { Button } from '../parts/Button/Button.tsx';
import { Dock } from '../parts/Dock/Dock.tsx';
import { Stamp } from '../parts/Stamp/Stamp.tsx';
import { useBoxHeight } from '../useBoxHeight.ts';
import type { ColorMode } from '../useColorMode.ts';
import { usePhone } from '../usePhone.ts';
import styles from './Landing.module.css';

export interface LandingProps {
  mode: ColorMode;
  onSuggest: () => void;
  /** Phones: an outfit in the row, to its event's result. */
  onExample: (event: string) => void;
  /** A tool's card shows once the tool is built (D64). */
  onComplete?: () => void;
  onCheck?: () => void;
}

/** The photos' own height: any taller and they blur. */
const TALLEST = 880;

/** The front door: canvas L4, and on phones a row of outfits (D81). */
export const Landing = (props: LandingProps) =>
  usePhone() ? <PhoneLanding {...props} /> : <WideLanding {...props} />;

/**
 * What the app does in one line, a few of its real suggestions in a row to swipe, each on its own
 * backdrop and leading to its event's result, and the three ways in under the thumb.
 */
function PhoneLanding({ mode, onSuggest, onExample, onComplete, onCheck }: LandingProps) {
  const [row, height] = useBoxHeight<HTMLUListElement>();
  return (
    <main className={styles.phone}>
      <h1 tabIndex={-1} className={styles.promise}>
        Say where you’re going. <span>We’ll pick the outfit.</span>
      </h1>
      <ul ref={row} className={styles.row} aria-label="Outfits we’d pick">
        {EXAMPLES.map(({ event, name, outfit }) => (
          <li key={event}>
            <button
              type="button"
              className={styles.example}
              data-on-stage
              style={{ background: cssColor(themeFor(themeItems(outfit))[mode].tokens.stage) }}
              onClick={() => {
                onExample(event);
              }}
            >
              <span>
                {name}
                <span className="visually-hidden">: {figureLabel(outfit)}</span>
              </span>
              {height > ROW_EXTRA ? (
                <OutfitView outfit={outfit} height={height - ROW_EXTRA} decorative />
              ) : null}
            </button>
          </li>
        ))}
      </ul>
      <Dock>
        <Button iconEnd="arrow-right" onClick={onSuggest}>
          Suggest an outfit
        </Button>
        {onComplete && onCheck ? (
          <div className={styles.pair}>
            <Button variant="quiet" onClick={onComplete}>
              Complete my outfit
            </Button>
            <Button variant="quiet" onClick={onCheck}>
              Check my outfit
            </Button>
          </div>
        ) : null}
      </Dock>
    </main>
  );
}

/** What an example has around its figure: the event above, and the padding. */
const ROW_EXTRA = 58;

/**
 * What the app does in one line, the main path, the two tools beside it, and a real suggestion with
 * its reason. The page's colours come from that outfit.
 */
function WideLanding({ onSuggest, onComplete, onCheck }: LandingProps) {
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
            <OutfitView outfit={EXAMPLE_OUTFIT} height={Math.min(height, TALLEST)} />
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
