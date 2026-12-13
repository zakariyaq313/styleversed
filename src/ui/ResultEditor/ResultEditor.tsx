import type { CSSProperties } from 'react';
import { cssColor, parseOklch } from '../../color/css.ts';
import type { PieceSlot } from '../../state/answers.ts';
import type { EditorRow, EventOption } from '../../state/results.ts';
import { blockGuard } from '../../theme/guard.ts';
import { Icon } from '../icons/Icon.tsx';
import { useToken } from '../useToken.ts';
import styles from './ResultEditor.module.css';

export interface ResultEditorProps {
  rows: readonly EditorRow[];
  event: string;
  events: readonly EventOption[];
  onEvent: (event: string) => void;
  /** Back to step 3 with that piece's colour picker open. */
  onChange: (slot: PieceSlot) => void;
  onEditAnswers: () => void;
  onStartOver: () => void;
  headingId: string;
  phone: boolean;
}

const SLOT_WORD: Record<PieceSlot, string> = {
  top: 'top',
  bottom: 'bottom',
  footwear: 'shoes',
  layer: 'jacket',
};

/**
 * "Your choices" (CLAUDE.md §2.3, §8.4): where you're going, which can change in place, and every
 * piece as yours or suggested. Beside the stage on wide screens, below the alternatives on phones.
 */
export function ResultEditor({
  rows,
  event,
  events,
  onEvent,
  onChange,
  onEditAnswers,
  onStartOver,
  headingId,
  phone,
}: ResultEditorProps) {
  const ground = parseOklch(useToken(phone ? 'surface' : 'surface-raised'));
  const Root = phone ? 'section' : 'aside';
  return (
    <Root className={styles.editor} aria-labelledby={headingId}>
      <div className={styles.head}>
        <h2 id={headingId} className={styles.title}>
          Your choices
        </h2>
        <button type="button" className={styles.link} onClick={onEditAnswers}>
          Edit answers
        </button>
      </div>
      <label className={styles.field}>
        <span className={styles.caps}>Going to</span>
        <select
          className={styles.select}
          value={event}
          onChange={(e) => {
            onEvent(e.target.value);
          }}
        >
          {events.map((o) => (
            <option key={o.value} value={o.value}>
              {o.text}
            </option>
          ))}
        </select>
        <Icon name="chevron" size={16} weight={2} className={styles.chevron} />
      </label>
      <ul aria-label="Pieces" className={styles.rows}>
        {rows.map((row) => {
          const guard = row.color && ground ? blockGuard(row.color, ground) : null;
          const chip: CSSProperties | undefined = row.color
            ? { background: cssColor(row.color), ...(guard ? { '--guard': cssColor(guard) } : {}) }
            : undefined;
          return (
            <li key={row.slot} className={styles.row}>
              <span
                className={styles.chip}
                data-empty={row.color ? undefined : 'true'}
                style={chip}
                aria-hidden="true"
              />
              <span className={styles.words}>
                <span className={styles.tag} data-mine={row.mine}>
                  {row.tag}
                </span>
                <span className={styles.text}>{row.text}</span>
              </span>
              {row.mine ? (
                <button
                  type="button"
                  className={styles.action}
                  aria-label={`Change your ${SLOT_WORD[row.slot]}`}
                  onClick={() => {
                    onChange(row.slot);
                  }}
                >
                  Change
                  {phone ? null : <Icon name="chevron" size={13} weight={2.2} />}
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
      <button type="button" className={styles.startOver} onClick={onStartOver}>
        Start over
      </button>
    </Root>
  );
}
