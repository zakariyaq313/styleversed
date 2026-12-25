import { useState } from 'react';
import { EXAMPLE_OUTFIT, EXAMPLES, exampleCaption } from '../../state/landing.ts';
import { Icon } from '../icons/Icon.tsx';
import { figureLabel } from '../OutfitView/figure.ts';
import { OutfitView } from '../OutfitView/OutfitView.tsx';
import { Button } from '../parts/Button/Button.tsx';
import { LinkButton } from '../parts/LinkButton/LinkButton.tsx';
import { RoundButton } from '../parts/RoundButton/RoundButton.tsx';
import { useSwipe } from '../swipe.ts';
import { useBoxHeight } from '../useBoxHeight.ts';
import type { ColorMode } from '../useColorMode.ts';
import { useDrawnAhead } from '../useDrawnAhead.ts';
import { useOutfitTheme } from '../useOutfitTheme.ts';
import { usePhone } from '../usePhone.ts';
import styles from './Landing.module.css';
import { useFit } from './useFit.ts';

export interface LandingProps {
  mode: ColorMode;
  onSuggest: () => void;
  /** Phones: which of the examples the cover is turned to. */
  day: number;
  onDay: (day: number) => void;
  /** Phones: the outfit on the cover, to its event's result. */
  onExample: (event: string) => void;
  /** A tool's card shows once the tool is built (D64). */
  onComplete?: () => void;
  onCheck?: () => void;
}

/** The photos' own height: any taller and they blur. */
const TALLEST = 880;

/** The front door: canvas L4, and on phones a cover to turn (D91). */
export const Landing = (props: LandingProps) =>
  usePhone() ? <PhoneLanding {...props} /> : <WideLanding {...props} />;

/** The word's largest size, so a short one leaves the figure its room. Wider windows allow more. */
const largest = (width: number) => Math.max(118, width * 0.22);

/**
 * One screen, like a magazine's cover: the day in one large word, one of our real suggestions
 * standing in front of it on its own backdrop, and the three ways in under the thumb. A swipe or an
 * arrow turns to another day, and the outfit itself leads to its event's result.
 */
function PhoneLanding({
  mode,
  day,
  onDay,
  onSuggest,
  onExample,
  onComplete,
  onCheck,
}: LandingProps) {
  const [room, height] = useBoxHeight<HTMLSpanElement>();
  /** Said aloud once the visitor has turned the cover, and not on arrival. */
  const [turned, setTurned] = useState(false);
  const { event, name, word, outfit } = EXAMPLES[day] ?? EXAMPLES[0];
  useOutfitTheme(outfit, mode);
  useDrawnAhead(OUTFITS, outfit);
  const fitted = useFit<HTMLSpanElement>(word, largest);
  const turn = (by: 1 | -1) => {
    setTurned(true);
    onDay((day + by + EXAMPLES.length) % EXAMPLES.length);
  };
  const { ref: swiped, ...swipe } = useSwipe((way) => {
    if (way === 'left') turn(1);
    if (way === 'right') turn(-1);
  });
  const label = `${name}: ${figureLabel(outfit)}`;
  return (
    <main className={styles.phone}>
      <section
        className={styles.cover}
        aria-label="Outfits we’d pick"
        data-on-stage
        data-move="stage"
        data-shape="full"
      >
        <h1 tabIndex={-1} className={styles.line}>
          Say where you’re going. <span>We’ll pick the outfit.</span>
        </h1>
        <div ref={swiped} className={styles.show} {...swipe}>
          <div className={styles.word} aria-hidden="true">
            <span ref={fitted} data-word>
              {word}
            </span>
          </div>
          <button
            type="button"
            className={styles.outfit}
            aria-label={label}
            onClick={() => {
              onExample(event);
            }}
          >
            <span ref={room} className={styles.stand}>
              {height > 0 ? (
                <OutfitView outfit={outfit} height={Math.min(height, TALLEST)} decorative />
              ) : null}
            </span>
          </button>
          <span className={styles.previous}>
            <RoundButton
              label="Previous outfit"
              direction="previous"
              onClick={() => {
                turn(-1);
              }}
            />
          </span>
          <span className={styles.next}>
            <RoundButton
              label="Next outfit"
              direction="next"
              onClick={() => {
                turn(1);
              }}
            />
          </span>
          <span role="status" className="visually-hidden">
            {turned ? label : ''}
          </span>
        </div>
        <div className={styles.ways}>
          <Button iconEnd="arrow-right" onClick={onSuggest}>
            Suggest an outfit
          </Button>
          {onComplete && onCheck ? (
            <div className={styles.links}>
              <LinkButton onClick={onComplete}>Complete my outfit</LinkButton>
              <LinkButton onClick={onCheck}>Check my outfit</LinkButton>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}

const OUTFITS = EXAMPLES.map(({ outfit }) => outfit);

/**
 * What the app does in one line, the main path, the two tools beside it, and a real suggestion with
 * its reason. The page's colours come from that outfit.
 */
function WideLanding({ mode, onSuggest, onComplete, onCheck }: LandingProps) {
  const [room, height] = useBoxHeight<HTMLDivElement>();
  useOutfitTheme(EXAMPLE_OUTFIT, mode);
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
