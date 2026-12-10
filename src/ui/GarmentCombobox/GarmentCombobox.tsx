import { useId, useRef, useState, type KeyboardEvent } from 'react';
import type { GarmentDef } from '../../data/garments.ts';
import { Icon } from '../icons/Icon.tsx';
import { Sheet } from '../Sheet/Sheet.tsx';
import { useDismiss } from '../useDismiss.ts';
import styles from './GarmentCombobox.module.css';

export interface GarmentComboboxProps {
  /** The row's label ("Top"): names the control and the sheet. */
  label: string;
  garments: readonly GarmentDef[];
  value: string | null;
  /** The first option, for no garment: "Not decided, suggest one" or "Choose a top". */
  noneLabel: string;
  /** `closing` is true when the choice also closes the list (always on desktop). */
  onChange: (garmentId: string | null, closing: boolean) => void;
  phone: boolean;
  /** The row's hint, read after the name ("doesn’t fit with the rest"). */
  describedBy?: string;
}

interface Option {
  id: string | null;
  plain: string;
  term: string;
  tell: string;
}

/** Shows the term only when it says something the plain name doesn't. */
const termOf = (g: GarmentDef) => (g.term.toLowerCase() === g.name.toLowerCase() ? '' : g.term);

/**
 * The garment list (D34): a select-only combobox (WAI-ARIA APG pattern), not a native <select>,
 * because each option shows the plain name, then the precise term in quieter type. On desktop the
 * highlighted option's "how to tell" sits in a footer, so the list never jumps under the pointer;
 * each option also carries it for screen readers. On phones the list is a bottom sheet: a tap
 * selects and keeps it open, with the tell under that option; Done closes.
 */
export function GarmentCombobox({
  label,
  garments,
  value,
  noneLabel,
  onChange,
  phone,
  describedBy,
}: GarmentComboboxProps) {
  const id = useId();
  const listId = `${id}-list`;
  const options: Option[] = [
    { id: null, plain: noneLabel, term: '', tell: '' },
    ...garments.map((g) => ({ id: g.id, plain: g.name, term: termOf(g), tell: g.tell ?? '' })),
  ];
  const current = Math.max(
    0,
    options.findIndex((o) => o.id === value),
  );
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(current);
  const typed = useRef({ text: '', at: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLDivElement>(null);
  const selected = options[current] ?? options[0];
  const highlighted = options[active];

  const show = (index = current) => {
    setActive(index);
    setOpen(true);
  };
  const hide = (refocus: boolean) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };
  const choose = (index: number, keepOpen: boolean) => {
    const option = options[index];
    if (!option) return;
    setActive(index);
    if (!keepOpen) hide(true);
    onChange(option.id, !keepOpen);
  };

  useDismiss(wrap, open && !phone, (reason) => {
    hide(reason === 'escape');
  });

  /**
   * Type-ahead: a fresh character moves to the next option starting with it; more characters
   * keep the highlighted option while it still matches what was typed.
   */
  const typeAhead = (char: string, now: number) => {
    typed.current = {
      text: now - typed.current.at > 600 ? char : typed.current.text + char,
      at: now,
    };
    const text = typed.current.text.toLowerCase();
    const from = text.length > 1 ? active : active + 1;
    const order = [...options.keys()].map((i) => (from + i) % options.length);
    const hit = order.find((i) => options[i]?.plain.toLowerCase().startsWith(text));
    if (hit !== undefined) show(hit);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const last = options.length - 1;
    switch (e.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        e.preventDefault();
        if (!open) show();
        else
          setActive(e.key === 'ArrowDown' ? Math.min(last, active + 1) : Math.max(0, active - 1));
        return;
      case 'Home':
      case 'End':
        if (!open) return;
        e.preventDefault();
        setActive(e.key === 'Home' ? 0 : last);
        return;
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (open) choose(active, phone);
        else show();
        return;
      case 'Escape':
        if (open) {
          e.preventDefault();
          hide(true);
        }
        return;
      case 'Tab':
        if (open) hide(false);
        return;
      default:
        if (e.key.length === 1 && !e.altKey && !e.ctrlKey && !e.metaKey)
          typeAhead(e.key, e.timeStamp);
    }
  };

  const optionId = (i: number) => `${id}-option-${String(i)}`;
  const list = (
    <div
      id={listId}
      role="listbox"
      aria-label={label}
      className={styles.list}
      // On phones the list sits in a sheet, away from the trigger, so it takes the keys itself.
      {...(phone ? { tabIndex: 0, 'aria-activedescendant': optionId(active), onKeyDown } : {})}
    >
      {options.map((o, i) => (
        // Keys stay on the combobox (or the phone list), which points here with aria-activedescendant
        // (APG select-only combobox), so options are never focusable themselves.
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus
        <div
          key={o.id ?? 'none'}
          id={optionId(i)}
          role="option"
          aria-selected={i === current}
          className={styles.option}
          data-active={i === active}
          onPointerEnter={
            phone
              ? undefined
              : () => {
                  setActive(i);
                }
          }
          onClick={() => {
            choose(i, phone);
          }}
        >
          <span className={styles.optionName}>
            <span className={styles.plain}>{o.plain}</span>
            {o.term ? <span className={styles.term}>{o.term}</span> : null}
            {i === current ? (
              <Icon name="check" size={16} weight={2.6} className={styles.check} />
            ) : null}
          </span>
          {o.tell ? (
            phone && i === active ? (
              <span className={styles.inlineTell}>
                <span className={styles.caps}>How to tell</span>
                {o.tell}
              </span>
            ) : (
              <span className="visually-hidden">{o.tell}</span>
            )
          ) : null}
        </div>
      ))}
    </div>
  );

  return (
    <div ref={wrap} className={styles.wrap}>
      <div
        ref={trigger}
        role="combobox"
        tabIndex={0}
        aria-label={`${label} garment`}
        aria-describedby={describedBy}
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-expanded={open}
        aria-activedescendant={open && !phone ? optionId(active) : undefined}
        className={styles.trigger}
        data-open={open}
        data-empty={selected?.id === null}
        onClick={() => {
          if (open) hide(false);
          else show();
        }}
        onKeyDown={onKeyDown}
      >
        <span className={styles.plain}>{selected?.plain}</span>
        {selected?.term ? <span className={styles.term}>{selected.term}</span> : null}
        <Icon name="chevron" size={16} weight={2} className={styles.chevron} />
      </div>
      {phone ? (
        <Sheet
          open={open}
          title={label}
          onClose={() => {
            hide(false);
          }}
        >
          {list}
        </Sheet>
      ) : open ? (
        <div className={styles.popup}>
          {list}
          {highlighted?.tell ? (
            <div className={styles.tell} aria-hidden="true">
              <span className={styles.caps}>How to tell</span>
              <span>
                <strong>{highlighted.plain}.</strong> {highlighted.tell}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
