import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import type { Oklch } from '../../color/convert.ts';
import { cssColor, hexToOklch, oklchToHex, parseOklch } from '../../color/css.ts';
import { describeColor } from '../../color/describe.ts';
import { toSrgbGamut } from '../../color/gamut.ts';
import { COLOR_BY_ID, type ColorId } from '../../data/colors.ts';
import type { GarmentDef } from '../../data/garments.ts';
import { pairColor } from '../../data/lookup.ts';
import type { ColorRef } from '../../state/answers.ts';
import { blockGuard } from '../../theme/guard.ts';
import { Icon } from '../icons/Icon.tsx';
import { useToken } from '../useToken.ts';
import { pickerModel } from './pickerModel.ts';
import { SwatchGroup } from './SwatchGroup.tsx';
import styles from './ColorPicker.module.css';

export interface ColorPickerProps {
  garment: GarmentDef;
  current: ColorRef | null;
  /** "Any colour" is offered on the find path only. */
  allowAny: boolean;
  /** `close` is false when a search selects a colour while the visitor is still typing. */
  onChoose: (color: ColorRef | null, close: boolean) => void;
  /** Move focus into the search field when it opens (desktop; phones would raise the keyboard). */
  focusSearch: boolean;
}

type View = 'grid' | 'chooser' | 'confirm';

const libraryOklch = (id: ColorId): Oklch => COLOR_BY_ID.get(id)?.oklch ?? [0.5, 0, 0];
const round3 = ([l, c, h]: Oklch): Oklch => [
  Number(l.toFixed(3)),
  Number(c.toFixed(3)),
  Number(h.toFixed(1)),
];
/** The hue word alone ("red"), for the hue slider's label. */
const hueWord = (c: Oklch) => describeColor(c).replace(/^(pale|light|deep|dark|bright) /, '');

function startColor(garment: GarmentDef, current: ColorRef | null): Oklch {
  if (current?.kind === 'custom') return current.oklch;
  if (current?.kind === 'library') return libraryOklch(current.id);
  return libraryOklch(garment.colors[0] ?? 'navy');
}

function gradient(at: (t: number) => Oklch): string {
  const stops = Array.from({ length: 13 }, (_, i) => cssColor(at(i / 12)));
  return `linear-gradient(to right, ${stops.join(', ')})`;
}

/**
 * The colour picker's content for one garment (CLAUDE.md §8.4, D31–D33): search, "Any colour",
 * the usual and less common colours, the rest of the library on request, and "Can't find your
 * colour?", which picks any colour and pairs it silently with the nearest named one (D32).
 */
export function ColorPicker({
  garment,
  current,
  allowAny,
  onChoose,
  focusSearch,
}: ColorPickerProps) {
  const id = useId();
  const [view, setView] = useState<View>('grid');
  const [query, setQuery] = useState('');
  const [moreToggled, setMoreToggled] = useState(false);
  const [own, setOwn] = useState<Oklch>(() => startColor(garment, current));
  const [hexText, setHexText] = useState<string | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const hue = useRef<HTMLInputElement>(null);
  const useAnyway = useRef<HTMLButtonElement>(null);
  const cantFind = useRef<HTMLButtonElement>(null);
  /** Set when the person switched views, so focus follows them into the new one. */
  const switched = useRef(false);
  const go = (next: View) => {
    switched.current = true;
    setView(next);
  };
  const ground = parseOklch(useToken('surface-raised'));
  const model = pickerModel(garment, query, current, moreToggled);

  useEffect(() => {
    if (focusSearch && view === 'grid') search.current?.focus();
  }, [focusSearch, view]);

  // The control that switched views is gone, so focus moves to the new view's first control (on
  // phones, back to the link that opened the chooser, since focusing search opens the keyboard).
  useEffect(() => {
    if (!switched.current) return;
    switched.current = false;
    if (view === 'chooser') hue.current?.focus();
    else if (view === 'confirm') useAnyway.current?.focus();
    else if (!focusSearch) cantFind.current?.focus();
  }, [view, focusSearch]);

  const mapped = toSrgbGamut(own);
  const hex = oklchToHex(own).toUpperCase();
  const pairing = pairColor(mapped);
  /** A fill with its guard outline, when it would otherwise vanish into the picker's ground. */
  const fill = (c: Oklch): CSSProperties => {
    const guard = ground ? blockGuard(c, ground) : null;
    return { background: cssColor(c), ...(guard ? { '--guard': cssColor(guard) } : {}) };
  };
  const chooseOwn = () => {
    onChoose({ kind: 'custom', oklch: round3(mapped), pairedAs: pairing.colorId }, true);
  };

  if (view === 'chooser') {
    const [l, c, h] = own;
    const sliders = [
      {
        label: 'Hue',
        min: 0,
        max: 360,
        value: Math.round(h),
        text: hueWord(own),
        track: gradient((t) => [Math.min(0.75, Math.max(0.55, l)), Math.max(0.09, c), t * 360]),
        set: (v: number) => [l, c, v] as const,
      },
      {
        label: 'Lightness',
        min: 15,
        max: 97,
        value: Math.round(l * 100),
        text: l > 0.7 ? 'light' : l > 0.45 ? 'medium' : 'dark',
        track: gradient((t) => [0.15 + t * 0.82, c, h]),
        set: (v: number) => [v / 100, c, h] as const,
      },
      {
        label: 'Strength',
        min: 0,
        max: 20,
        value: Math.round(c * 100),
        text: c < 0.03 ? 'greyed' : c < 0.08 ? 'muted' : 'strong',
        track: gradient((t) => [l, t * 0.2, h]),
        set: (v: number) => [l, v / 100, h] as const,
      },
    ];
    return (
      <div role="group" aria-label="Choose your own colour" className={styles.pane}>
        <p className={styles.muted}>
          Match the colour you own. The outfit shows it exactly as you pick it.
        </p>
        <div className={styles.preview}>
          <span className={styles.bigSwatch} style={fill(mapped)} aria-hidden="true" />
          <span className={styles.previewLine}>
            <span className={styles.strong}>A {describeColor(mapped)}</span>
            <span className={styles.code}>{hex}</span>
          </span>
        </div>
        {sliders.map((s) => (
          <div key={s.label} className={styles.slider}>
            <span className={styles.sliderLine}>
              <label className={styles.strong} htmlFor={`${id}-${s.label}`}>
                {s.label}
              </label>
              <span className={styles.muted} aria-hidden="true">
                {s.text}
              </span>
            </span>
            <input
              id={`${id}-${s.label}`}
              {...(s.label === 'Hue' ? { ref: hue } : {})}
              className={styles.range}
              type="range"
              min={s.min}
              max={s.max}
              step={1}
              value={s.value}
              aria-valuetext={`${String(s.value)}, ${s.text}`}
              style={{ '--track': s.track } as CSSProperties}
              onChange={(e) => {
                setOwn(s.set(Number(e.target.value)));
                setHexText(null);
              }}
            />
          </div>
        ))}
        <label className={styles.hexLine}>
          <span className={styles.strong}>Or type a code</span>
          <input
            type="text"
            className={styles.hex}
            autoComplete="off"
            spellCheck={false}
            maxLength={7}
            aria-label="Colour code, like #64313E"
            value={hexText ?? hex}
            onChange={(e) => {
              const typed = e.target.value;
              setHexText(typed);
              const parsed = hexToOklch(typed);
              if (parsed) setOwn(round3(parsed));
            }}
          />
        </label>
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.outlinePill}
            onClick={() => {
              go('grid');
            }}
          >
            Back
          </button>
          <button
            type="button"
            className={styles.filledPill}
            onClick={() => {
              if (pairing.rough) go('confirm');
              else chooseOwn();
            }}
          >
            Choose this colour
          </button>
        </div>
      </div>
    );
  }

  if (view === 'confirm') {
    return (
      <div role="group" aria-label="A colour we can only pair roughly" className={styles.pane}>
        <div className={styles.preview}>
          <span className={styles.confirmSwatch} style={fill(mapped)} aria-hidden="true" />
          <span className={styles.strong}>Your colour</span>
          <span className={styles.muted}>
            a {describeColor(mapped)} · {hex}
          </span>
        </div>
        <p role="status" className={styles.confirmLine}>
          This colour isn’t close to any colour our pairing rules know, so suggestions around it
          will be rough. You can still use it: the outfit shows it exactly.
        </p>
        <div className={styles.stack}>
          <button ref={useAnyway} type="button" className={styles.filledPill} onClick={chooseOwn}>
            Use it anyway
          </button>
          <button
            type="button"
            className={styles.outlinePill}
            onClick={() => {
              go('chooser');
            }}
          >
            Adjust the colour
          </button>
        </div>
        <button
          type="button"
          className={styles.link}
          onClick={() => {
            go('grid');
          }}
        >
          Back to the list
        </button>
      </div>
    );
  }

  const noteId = `${id}-note`;
  const ownColor = current?.kind === 'custom' ? current : null;
  return (
    <div className={styles.pane}>
      <div className={styles.searchBlock}>
        <label className="visually-hidden" htmlFor={`${id}-search`}>
          Search colours
        </label>
        <span className={styles.searchField}>
          <Icon name="search" size={16} weight={2} className={styles.searchIcon} />
          <input
            ref={search}
            id={`${id}-search`}
            type="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="A name or a family: green, wine, grey…"
            aria-describedby={noteId}
            className={styles.search}
            value={query}
            onChange={(e) => {
              const typed = e.target.value;
              setQuery(typed);
              const pick = pickerModel(garment, typed, current, moreToggled).searchPick;
              if (pick) onChoose({ kind: 'library', id: pick }, false);
            }}
          />
        </span>
        <span id={noteId} role="status" className={styles.note}>
          {model.note}
        </span>
      </div>

      {ownColor ? (
        <button
          type="button"
          className={styles.rowButton}
          aria-pressed={!model.searchPick}
          data-on={!model.searchPick}
          onClick={() => {
            setOwn(ownColor.oklch);
            go('chooser');
          }}
        >
          <span className={styles.rowChip} style={fill(ownColor.oklch)} aria-hidden="true" />
          <span className={styles.rowText}>
            <span className={styles.strong}>Your colour</span>
            <span className={styles.muted}>
              a {describeColor(ownColor.oklch)}
              {pairColor(ownColor.oklch).rough ? ' · rough pairing' : ''}
            </span>
          </span>
        </button>
      ) : null}

      {allowAny ? (
        <button
          type="button"
          className={styles.rowButton}
          data-on={current === null && !model.searchPick}
          aria-pressed={current === null && !model.searchPick}
          onClick={() => {
            onChoose(null, true);
          }}
        >
          <span className={styles.anyChip} aria-hidden="true" />
          <span className={styles.rowText}>
            <span className={styles.strong}>Any colour</span>
            <span className={styles.muted}>Let StyleVersed suggest one</span>
          </span>
        </button>
      ) : null}

      {model.groups.map((group) => (
        <SwatchGroup
          key={group.name}
          name={group.name}
          ids={group.ids}
          selected={ownColor && !model.searchPick ? null : model.selected}
          ground={ground}
          onPick={(colorId) => {
            onChoose({ kind: 'library', id: colorId }, true);
          }}
        />
      ))}

      {model.more ? (
        <button
          type="button"
          className={styles.moreButton}
          aria-expanded={model.more.open}
          onClick={() => {
            setMoreToggled(!model.more?.open);
          }}
        >
          <span className={styles.rowText}>
            <span className={styles.strong}>{model.more.label}</span>
            {model.more.sub ? <span className={styles.muted}>{model.more.sub}</span> : null}
          </span>
          <Icon
            name="chevron"
            size={16}
            weight={2}
            {...(model.more.open ? { className: styles.flipped } : {})}
          />
        </button>
      ) : null}

      <button
        ref={cantFind}
        type="button"
        className={styles.link}
        onClick={() => {
          setOwn(startColor(garment, current));
          setQuery('');
          go('chooser');
        }}
      >
        Can’t find your colour?
      </button>
    </div>
  );
}
