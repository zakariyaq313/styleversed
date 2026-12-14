import { useId, useRef, useState, type CSSProperties } from 'react';
import { cssColor, parseOklch } from '../../color/css.ts';
import type { StyleOptions } from '../../engine/rules.ts';
import type { PieceSlot } from '../../state/answers.ts';
import type { EditorRow, EventOption, SwapOption } from '../../state/results.ts';
import { blockGuard } from '../../theme/guard.ts';
import { Icon } from '../icons/Icon.tsx';
import { SwapList, type SwapClose } from '../SwapList/SwapList.tsx';
import { useToken } from '../useToken.ts';
import styles from './ResultEditor.module.css';

export interface ResultEditorProps {
  /** "Your choices"; "Your outfit" on the check path. */
  title?: string;
  rows: readonly EditorRow[];
  event: string;
  events: readonly EventOption[];
  onEvent: (event: string) => void;
  /** Back to step 3 with that piece's colour picker open. */
  onChange: (slot: PieceSlot) => void;
  onEditAnswers: () => void;
  onStartOver: () => void;
  /** The open swap list, under its row; null when none is open. */
  swap: OpenSwap | null;
  /** Opens a suggested row's options, or closes them if they're open. */
  onSwap: (slot: PieceSlot) => void;
  onSwapPick: (index: number) => void;
  onSwapAll: () => void;
  onSwapClose: () => void;
  /** The check path: Add on No jacket goes back to step 3 with the jacket row, not to a list. */
  onAdd?: () => void;
  /** Shoe school and temperature matching; null where they don't apply (the check path). */
  style: StyleOptions | null;
  onStyle: (style: StyleOptions) => void;
  headingId: string;
  phone: boolean;
}

const SCHOOLS: readonly [StyleOptions['shoeSchool'], string][] = [
  ['continental', 'Continental'],
  ['english', 'English'],
];

const SCHOOL_HINT: Record<StyleOptions['shoeSchool'], string> = {
  continental: 'Black or dark brown shoes with charcoal and navy at Business formal.',
  english: 'Black shoes first with charcoal and navy at Business formal.',
};

export interface OpenSwap {
  slot: PieceSlot;
  title: string;
  options: readonly SwapOption[];
  allLabel: string | null;
}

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
  swap,
  onSwap,
  onSwapPick,
  onSwapAll,
  onSwapClose,
  style,
  onStyle,
  headingId,
  phone,
  title = 'Your choices',
  onAdd,
}: ResultEditorProps) {
  const [optionsOpen, setOptionsOpen] = useState(false);
  const optionsId = useId();
  const ground = parseOklch(useToken(phone ? 'surface' : 'surface-raised'));
  const triggers = useRef(new Map<PieceSlot, HTMLButtonElement>());
  /** Closing the list by a choice or by Escape takes focus back to the row's button. */
  const closeSwap = (reason: SwapClose) => {
    const back = swap ? triggers.current.get(swap.slot) : undefined;
    onSwapClose();
    if (reason !== 'outside') back?.focus();
  };
  const Root = phone ? 'section' : 'aside';
  return (
    <Root className={styles.editor} aria-labelledby={headingId}>
      <div className={styles.head}>
        <h2 id={headingId} className={styles.title}>
          {title}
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
          const open = swap?.slot === row.slot;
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
              {row.action === 'Add' && onAdd ? (
                <button
                  type="button"
                  className={styles.action}
                  aria-label="Add a jacket"
                  onClick={onAdd}
                >
                  Add
                  {phone ? null : <Icon name="chevron" size={13} weight={2.2} />}
                </button>
              ) : row.action === 'Change' ? (
                <button
                  type="button"
                  className={styles.action}
                  aria-label={`Change your ${row.label.toLowerCase()}`}
                  onClick={() => {
                    onChange(row.slot);
                  }}
                >
                  Change
                  {phone ? null : <Icon name="chevron" size={13} weight={2.2} />}
                </button>
              ) : (
                <button
                  ref={(el) => {
                    if (el) triggers.current.set(row.slot, el);
                    else triggers.current.delete(row.slot);
                  }}
                  type="button"
                  className={styles.action}
                  aria-haspopup="listbox"
                  aria-expanded={open}
                  data-open={open}
                  aria-label={`${row.action} the ${row.label.toLowerCase()}`}
                  onPointerDown={(e) => {
                    // The list's outside-press would close it and this click reopen it.
                    if (open) e.nativeEvent.stopPropagation();
                  }}
                  onClick={() => {
                    onSwap(row.slot);
                  }}
                >
                  {row.action}
                  {phone ? null : <Icon name="chevron" size={13} weight={2.2} />}
                </button>
              )}
              {open ? (
                <SwapList
                  title={swap.title}
                  options={swap.options}
                  allLabel={swap.allLabel}
                  onShowAll={onSwapAll}
                  onPick={(i) => {
                    onSwapPick(i);
                    closeSwap('pick');
                  }}
                  onClose={closeSwap}
                  phone={phone}
                />
              ) : null}
            </li>
          );
        })}
      </ul>
      {style ? (
        <div className={styles.options}>
          <button
            type="button"
            className={styles.optionsToggle}
            aria-expanded={optionsOpen}
            aria-controls={optionsId}
            onClick={() => {
              setOptionsOpen(!optionsOpen);
            }}
          >
            Style options
            <Icon
              name="chevron"
              size={16}
              weight={2}
              {...(optionsOpen ? { className: styles.chevronUp } : {})}
            />
          </button>
          {optionsOpen ? (
            <div id={optionsId} className={styles.optionsBody}>
              <div className={styles.school}>
                <span className={styles.optionWords}>
                  <span className={styles.optionName} id={`${optionsId}-school`}>
                    Shoe school
                  </span>
                  <span className={styles.optionHint} id={`${optionsId}-hint`}>
                    {SCHOOL_HINT[style.shoeSchool]}
                  </span>
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby={`${optionsId}-school`}
                  aria-describedby={`${optionsId}-hint`}
                  className={styles.segment}
                >
                  {SCHOOLS.map(([value, label]) => (
                    <label key={value} className={styles.segmentOption}>
                      <input
                        type="radio"
                        name={`${optionsId}-school`}
                        className={styles.radio}
                        checked={style.shoeSchool === value}
                        onChange={() => {
                          onStyle({ ...style, shoeSchool: value });
                        }}
                      />
                      <span className={styles.segmentLabel}>{label}</span>
                    </label>
                  ))}
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={style.temperatureMatched}
                className={styles.switch}
                onClick={() => {
                  onStyle({ ...style, temperatureMatched: !style.temperatureMatched });
                }}
              >
                <span className={styles.optionWords}>
                  <span className={styles.optionName}>Match warm and cool tones</span>
                  <span className={styles.weak}>weakly sourced, off by default</span>
                </span>
                <span className={styles.track} aria-hidden="true">
                  <span className={styles.knob} />
                </span>
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      <button type="button" className={styles.startOver} onClick={onStartOver}>
        Start over
      </button>
    </Root>
  );
}
