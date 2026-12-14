import { useId, useRef, useState, type CSSProperties } from 'react';
import type { Oklch } from '../../color/convert.ts';
import { cssColor, parseOklch } from '../../color/css.ts';
import { describeColor } from '../../color/describe.ts';
import { COLOR_BY_ID } from '../../data/colors.ts';
import { GARMENTS } from '../../data/garments.ts';
import { lowerName } from '../../data/wording.ts';
import {
  carriedColor,
  garmentOf,
  type ColorRef,
  type PieceChoice,
  type PieceSlot,
} from '../../state/answers.ts';
import { blockGuard } from '../../theme/guard.ts';
import { ColorPicker } from '../ColorPicker/ColorPicker.tsx';
import { GarmentCombobox } from '../GarmentCombobox/GarmentCombobox.tsx';
import { Icon } from '../icons/Icon.tsx';
import { Sheet } from '../Sheet/Sheet.tsx';
import { useDismiss } from '../useDismiss.ts';
import { useToken } from '../useToken.ts';
import styles from './PieceRow.module.css';

const ROWS: Record<PieceSlot, { label: string; hint: string; choose: string }> = {
  top: { label: 'Top', hint: 'shirt, tee, polo or sweater', choose: 'Choose a top' },
  bottom: { label: 'Bottom', hint: 'trousers, jeans, chinos or shorts', choose: 'Choose a bottom' },
  footwear: { label: 'Shoes', hint: 'any pair', choose: 'Choose shoes' },
  layer: { label: 'Jacket or coat', hint: 'optional', choose: 'Choose a jacket' },
};

/** What a chosen colour is called: its library name, or "Your colour · deep red". */
export function colorLabel(color: ColorRef): string {
  if (color.kind === 'custom') return `Your colour · ${describeColor(color.oklch)}`;
  return COLOR_BY_ID.get(color.id)?.name ?? color.id;
}

const oklchOf = (color: ColorRef): Oklch | undefined =>
  color.kind === 'custom' ? color.oklch : COLOR_BY_ID.get(color.id)?.oklch;

export interface PieceRowProps {
  slot: PieceSlot;
  choice: PieceChoice | null;
  /** The check path: every piece needs a garment and a colour; there is no "Any colour". */
  need: boolean;
  /** Named in a step-3 conflict. */
  flagged: boolean;
  /** The bottom row under a suit: locked to the suit's trousers, in the suit's colour. */
  suitTrousers?: { color: ColorRef | null } | undefined;
  /** The layer row while it holds a suit. */
  suitWorn?: boolean;
  phone: boolean;
  /** Opens the colour picker when the row appears (Change on the results). */
  openOnMount?: boolean;
  /**
   * In the results editor, under the piece's own row: just the two fields, stacked, without the
   * label, hint or remove button (the editor row already says which piece it is).
   */
  inline?: boolean;
  /** The garment list's none option, where it differs from step 3's; null leaves it out. */
  noneLabel?: string | null | undefined;
  onGarment: (garmentId: string | null) => void;
  onColor: (color: ColorRef | null) => void;
  /** The jacket row only: "Remove the jacket". */
  onRemove?: (() => void) | undefined;
  /** The locked row only: "Wear separate trousers". */
  onSplit?: (() => void) | undefined;
}

/**
 * One row of step 3 (CLAUDE.md §8.4): the garment combobox and the colour button, which opens the
 * swatch picker in a popover (desktop) or a bottom sheet (phones). On desktop, a garment chosen
 * without a colour opens the picker straight away, as the design does.
 */
export function PieceRow({
  slot,
  choice,
  need,
  flagged,
  suitTrousers,
  suitWorn = false,
  phone,
  openOnMount = false,
  inline = false,
  noneLabel,
  onGarment,
  onColor,
  onRemove,
  onSplit,
}: PieceRowProps) {
  const id = useId();
  const row = ROWS[slot];
  const garment = garmentOf(choice ?? undefined);
  const [picking, setPicking] = useState(openOnMount && !!choice);
  const colorButton = useRef<HTMLButtonElement>(null);
  const popover = useRef<HTMLDivElement>(null);
  const ground = parseOklch(useToken('surface'));

  const closePicker = (refocus: boolean) => {
    setPicking(false);
    if (refocus) colorButton.current?.focus();
  };
  useDismiss(popover, picking && !phone, (reason) => {
    closePicker(reason === 'escape');
  });

  const hint = suitTrousers
    ? 'part of your suit'
    : suitWorn
      ? 'the suit covers jacket and trousers'
      : flagged
        ? 'doesn’t fit with the rest'
        : row.hint;
  const hintId = `${id}-hint`;
  const color = choice?.color ?? null;

  /** A colour chip, outlined when it would vanish into the field behind it. */
  const chip = (c: ColorRef | null) => {
    const oklch = c ? oklchOf(c) : undefined;
    if (!oklch) return <span className={styles.chip} data-empty="true" aria-hidden="true" />;
    const guard = ground ? blockGuard(oklch, ground) : null;
    const style: CSSProperties = {
      background: cssColor(oklch),
      ...(guard ? { '--guard': cssColor(guard) } : {}),
    };
    return <span className={styles.chip} style={style} aria-hidden="true" />;
  };

  const head = (
    <span className={styles.head}>
      <span className={styles.label}>
        {row.label}
        {flagged ? (
          <span className={styles.flag} aria-hidden="true">
            !
          </span>
        ) : null}
      </span>
      <span id={hintId} className={styles.hint} data-flagged={flagged}>
        {hint}
      </span>
    </span>
  );

  const remove = onRemove ? (
    <button
      type="button"
      className={styles.remove}
      aria-label="Remove the jacket"
      onClick={onRemove}
    >
      <Icon name="close" size={phone ? 14 : 15} weight={2} />
    </button>
  ) : (
    <span className={styles.spacer} aria-hidden="true" />
  );

  if (suitTrousers) {
    const sc = suitTrousers.color;
    return (
      <li className={styles.row} data-slot={slot}>
        {head}
        <span className={styles.locked}>
          {chip(sc)}
          <span className={styles.lockedText}>Suit trousers{sc ? ` · ${colorLabel(sc)}` : ''}</span>
        </span>
        <button type="button" className={styles.split} onClick={onSplit} data-split-suit>
          Wear separate trousers
        </button>
        {remove}
      </li>
    );
  }

  const colorText = !garment
    ? 'Pick a garment first'
    : color
      ? colorLabel(color)
      : need
        ? 'Choose a colour'
        : 'Any colour';
  const pickTitle = garment ? `Colour for your ${lowerName(garment)}` : '';
  const Root = inline ? 'div' : 'li';
  const picker = garment ? (
    <ColorPicker
      garment={garment}
      current={color}
      allowAny={!need}
      focusSearch={!phone}
      onChoose={(c, close) => {
        onColor(c);
        if (close) closePicker(true);
      }}
    />
  ) : null;

  return (
    <Root className={inline ? styles.inline : styles.row} data-slot={slot}>
      {inline ? null : head}
      <GarmentCombobox
        label={row.label}
        garments={GARMENTS.filter((g) => g.slot === slot)}
        value={choice?.garmentId ?? null}
        noneLabel={
          noneLabel !== undefined ? noneLabel : need ? row.choose : 'Not decided, suggest one'
        }
        phone={phone}
        describedBy={inline ? undefined : hintId}
        align={inline ? 'end' : 'start'}
        placeholder={row.choose}
        onChange={(garmentId, closing) => {
          onGarment(garmentId);
          const next = garmentId ? GARMENTS.find((g) => g.id === garmentId) : undefined;
          if (closing && !phone && next && !carriedColor(color, next)) setPicking(true);
        }}
      />
      <span className={styles.colorWrap} ref={popover}>
        <button
          ref={colorButton}
          type="button"
          className={styles.colorButton}
          data-open={picking}
          disabled={!garment}
          aria-haspopup="dialog"
          aria-expanded={picking}
          aria-label={`${row.label} colour: ${colorText}`}
          onClick={() => {
            if (picking) closePicker(false);
            else setPicking(true);
          }}
        >
          {chip(garment ? color : null)}
          <span className={styles.colorText}>{colorText}</span>
          <Icon name="chevron" size={16} weight={2} />
        </button>
        {!phone && picking && picker ? (
          <div role="dialog" aria-label={pickTitle} className={styles.popover}>
            <div className={styles.popoverHead}>
              <span className={styles.popoverTitle}>{pickTitle}</span>
              <button
                type="button"
                className={styles.close}
                onClick={() => {
                  closePicker(true);
                }}
              >
                Close
              </button>
            </div>
            {picker}
          </div>
        ) : null}
      </span>
      {phone ? (
        <Sheet
          open={picking && !!picker}
          title={pickTitle}
          onClose={() => {
            closePicker(true);
          }}
        >
          {picking ? <div className={styles.sheetBody}>{picker}</div> : null}
        </Sheet>
      ) : null}
      {inline ? null : remove}
    </Root>
  );
}
