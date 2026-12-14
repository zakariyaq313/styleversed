import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { Sheet } from '../Sheet/Sheet.tsx';
import { useDismiss } from '../useDismiss.ts';
import styles from './Combobox.module.css';

export interface ComboboxOption {
  /** null for the "none" option ("Not decided, suggest one"). */
  id: string | null;
  plain: string;
  /** The precise term or the level, in quieter type; empty for none. */
  term: string;
  /** One line about the option: how to tell a garment, what an event is for. */
  tell: string;
  /** A heading the option sits under, as on step 2 ("Work", "Social"). */
  group?: string;
}

export interface ComboboxProps {
  /** Names the list and its phone sheet ("Top", "Going to"). */
  label: string;
  /** The control's accessible name ("Top garment"). */
  name: string;
  options: readonly ComboboxOption[];
  value: string | null;
  /** `closing` is true when the choice also closes the list (always on desktop). */
  onChange: (id: string | null, closing: boolean) => void;
  phone: boolean;
  /** Read after the name ("doesn’t fit with the rest"). */
  describedBy?: string | undefined;
  /** The footer's heading over the tell; null shows the tell alone. */
  tellLabel?: string | null;
  /** Which edge the list lines up with: the end where the field sits at the page's right edge. */
  align?: 'start' | 'end';
  /** Shown while no option is chosen and the list has no none option ("Choose a bottom"). */
  placeholder?: string;
}

/**
 * A select-only combobox (WAI-ARIA APG pattern), not a native <select>, because each option shows
 * a plain name, then a precise term in quieter type (D34). On desktop the highlighted option's tell
 * sits in a footer, so the list never jumps under the pointer; each option also carries it for
 * screen readers. On phones the list is a bottom sheet: a tap selects and keeps it open, with the
 * tell under that option; Done closes. Used for garments (step 3 and the results editor) and for
 * the event on the results.
 */
export function Combobox({
  label,
  name,
  options,
  value,
  onChange,
  phone,
  describedBy,
  tellLabel = 'How to tell',
  align = 'start',
  placeholder = '',
}: ComboboxProps) {
  const id = useId();
  const listId = `${id}-list`;
  /** The chosen option, or -1: a list with no none option may have nothing chosen yet. */
  const current = options.findIndex((o) => o.id === value);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(0, current));
  const typed = useRef({ text: '', at: 0 });
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLDivElement>(null);
  const selected = current >= 0 ? options[current] : undefined;
  const highlighted = options[active];

  const show = (index = Math.max(0, current)) => {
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
  const option = (o: ComboboxOption, i: number) => (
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
            {tellLabel ? <span className={styles.caps}>{tellLabel}</span> : null}
            {o.tell}
          </span>
        ) : (
          <span className="visually-hidden">{o.tell}</span>
        )
      ) : null}
    </div>
  );
  // Options under a heading sit in a group named by it; the keys still move through them all.
  const groups: { name: string | undefined; items: { o: ComboboxOption; i: number }[] }[] = [];
  options.forEach((o, i) => {
    const last = groups.at(-1);
    if (last && last.name === o.group) last.items.push({ o, i });
    else groups.push({ name: o.group, items: [{ o, i }] });
  });
  const list = (
    <div
      id={listId}
      role="listbox"
      aria-label={label}
      className={styles.list}
      // On phones the list sits in a sheet, away from the trigger, so it takes the keys itself.
      {...(phone ? { tabIndex: 0, 'aria-activedescendant': optionId(active), onKeyDown } : {})}
    >
      {groups.map((g, gi) =>
        g.name ? (
          <div
            key={g.name}
            role="group"
            aria-labelledby={`${id}-group-${String(gi)}`}
            className={styles.group}
          >
            <span id={`${id}-group-${String(gi)}`} className={styles.groupName}>
              {g.name}
            </span>
            {g.items.map(({ o, i }) => option(o, i))}
          </div>
        ) : (
          g.items.map(({ o, i }) => option(o, i))
        ),
      )}
    </div>
  );

  return (
    <div ref={wrap} className={styles.wrap} data-align={align}>
      <div
        ref={trigger}
        role="combobox"
        tabIndex={0}
        aria-label={name}
        aria-describedby={describedBy}
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-expanded={open}
        aria-activedescendant={open && !phone ? optionId(active) : undefined}
        className={styles.trigger}
        data-open={open}
        data-empty={(selected?.id ?? null) === null}
        onClick={() => {
          if (open) hide(false);
          else show();
        }}
        onKeyDown={onKeyDown}
      >
        <span className={styles.plain}>{selected?.plain ?? placeholder}</span>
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
              {tellLabel ? <span className={styles.caps}>{tellLabel}</span> : null}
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
