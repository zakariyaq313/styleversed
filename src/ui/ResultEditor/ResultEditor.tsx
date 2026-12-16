import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { cssColor, parseOklch } from '../../color/css.ts';
import type { StyleOptions } from '../../engine/rules.ts';
import type { ColorRef, PieceChoice, PieceSlot } from '../../state/answers.ts';
import type { EditorRow, EventOption, SwapOption } from '../../state/results.ts';
import { blockGuard } from '../../theme/guard.ts';
import { Combobox } from '../Combobox/Combobox.tsx';
import { Icon } from '../icons/Icon.tsx';
import { PieceRow } from '../PieceRow/PieceRow.tsx';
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
  /** Your pieces, which Change edits in place with step 3's garment list and colour picker. */
  pieces: Partial<Record<PieceSlot, PieceChoice>>;
  /** The check path: every piece needs a garment and a colour, and Add edits the jacket in place. */
  need: boolean;
  /** Each slot's "none" option in the garment list; null where a piece can't be taken away. */
  noneLabels: Partial<Record<PieceSlot, string | null>>;
  onGarment: (slot: PieceSlot, garmentId: string | null) => void;
  onColor: (slot: PieceSlot, color: ColorRef | null) => void;
  /** A piece's fields open, from none open; and closed again by its Change button. */
  onEditStart?: () => void;
  onEditEnd?: () => void;
  onStartOver: () => void;
  /** The open swap list, under its row; null when none is open. */
  swap: OpenSwap | null;
  /** Opens a suggested row's options, or closes them if they're open. */
  onSwap: (slot: PieceSlot) => void;
  onSwapPick: (index: number) => void;
  onSwapAll: () => void;
  /** Asks again for a list that failed to load. */
  onSwapRetry?: () => void;
  onSwapClose: () => void;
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
  /** The options couldn't be loaded. */
  failed?: boolean;
}

/**
 * "Your choices" (CLAUDE.md §2.3, §8.4): where you're going and every piece as yours or suggested,
 * all changed in place. Change opens a piece of yours under its row in step 3's own fields; Swap
 * opens a suggested piece's ranked options. Beside the stage on wide screens, below the
 * alternatives on phones.
 */
export function ResultEditor({
  rows,
  event,
  events,
  onEvent,
  pieces,
  need,
  noneLabels,
  onGarment,
  onColor,
  onEditStart,
  onEditEnd,
  onStartOver,
  swap,
  onSwap,
  onSwapPick,
  onSwapAll,
  onSwapRetry,
  onSwapClose,
  style,
  onStyle,
  headingId,
  phone,
  title = 'Your choices',
}: ResultEditorProps) {
  const [optionsOpen, setOptionsOpen] = useState(false);
  const optionsId = useId();
  const editId = useId();
  const triggers = useRef(new Map<PieceSlot, HTMLButtonElement>());
  /** The piece whose fields are open under its row, as the visitor last chose. */
  const [editing, setEditing] = useState<PieceSlot | null>(null);
  const editable = (r: EditorRow) => r.action === 'Change' || (need && r.action === 'Add');
  const chosen = editing ? rows.find((r) => r.slot === editing) : undefined;
  // On the check path a change can leave another piece to choose (a suit swapped for a jacket
  // leaves the trousers), so the fields move to it; on Find a piece set back to "suggest one"
  // is no longer yours, and its fields close.
  const waiting = need && chosen && !chosen.missing ? rows.find((r) => r.missing) : undefined;
  const openEdit = waiting?.slot ?? (chosen && editable(chosen) ? chosen.slot : null);
  const panel = useRef<HTMLDivElement>(null);
  const moved = waiting?.slot ?? null;
  useEffect(() => {
    if (moved) panel.current?.querySelector<HTMLElement>('[role="combobox"]')?.focus();
  }, [moved]);
  // Fields that close because the piece is no longer yours leave focus on the row's new button.
  const lost = editing && !openEdit ? editing : null;
  useEffect(() => {
    if (lost) triggers.current.get(lost)?.focus();
  }, [lost]);
  const toggleEdit = (slot: PieceSlot) => {
    if (openEdit === slot) {
      setEditing(null);
      onEditEnd?.();
      return;
    }
    if (swap) onSwapClose();
    if (!openEdit) onEditStart?.();
    setEditing(slot);
  };
  const ground = parseOklch(useToken(phone ? 'surface' : 'surface-raised'));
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
        <button type="button" className={styles.link} onClick={onStartOver}>
          Start over
        </button>
      </div>
      <div className={styles.field}>
        <span className={styles.caps} aria-hidden="true">
          Going to
        </span>
        <Combobox
          label="Going to"
          name="Going to"
          options={events}
          value={event}
          tellLabel={null}
          align="end"
          phone={phone}
          onChange={(id) => {
            onEvent(id ?? 'none');
          }}
        />
      </div>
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
              {editable(row) ? (
                <button
                  ref={(el) => {
                    if (el) triggers.current.set(row.slot, el);
                    else triggers.current.delete(row.slot);
                  }}
                  type="button"
                  className={styles.action}
                  aria-expanded={openEdit === row.slot}
                  aria-controls={`${editId}-${row.slot}`}
                  data-open={openEdit === row.slot}
                  aria-label={
                    row.action === 'Add' ? 'Add a jacket' : `Change your ${row.label.toLowerCase()}`
                  }
                  onClick={() => {
                    toggleEdit(row.slot);
                  }}
                >
                  {row.action}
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
                    if (openEdit) setEditing(null);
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
                  failed={swap.failed ?? false}
                  {...(onSwapRetry ? { onRetry: onSwapRetry } : {})}
                  onPick={(i) => {
                    onSwapPick(i);
                    closeSwap('pick');
                  }}
                  onClose={closeSwap}
                  phone={phone}
                />
              ) : null}
              {openEdit === row.slot ? (
                <div
                  ref={panel}
                  id={`${editId}-${row.slot}`}
                  className={styles.panel}
                  data-edit={row.slot}
                >
                  <PieceRow
                    inline
                    slot={row.slot}
                    choice={pieces[row.slot] ?? null}
                    need={need}
                    flagged={false}
                    phone={phone}
                    openOnMount={moved !== row.slot}
                    noneLabel={noneLabels[row.slot] ?? null}
                    onGarment={(id) => {
                      onGarment(row.slot, id);
                    }}
                    onColor={(color) => {
                      onColor(row.slot, color);
                    }}
                  />
                </div>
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
    </Root>
  );
}
