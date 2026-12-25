import { useCallback, useEffect, useRef, useState } from 'react';
import { cssColor } from '../../color/css.ts';
import { Superseded, type EngineClient } from '../../engine/client.ts';
import { resolve, type OutfitIds } from '../../engine/resolve.ts';
import type { SlotRead } from '../../engine/rules.ts';
import type { Worn } from '../../engine/service.ts';
import { optionsOf, SLOT_NAME } from '../../state/suggestion.ts';
import { Icon } from '../icons/Icon.tsx';
import { move } from '../motion.ts';
import { LinkButton } from '../parts/LinkButton/LinkButton.tsx';
import { useDrawnAhead } from '../useDrawnAhead.ts';
import { usePhone } from '../usePhone.ts';
import { Panel } from './Panel.tsx';
import styles from './PieceOptions.module.css';

export interface PieceOptionsProps {
  client: EngineClient;
  listId: number;
  slot: SlotRead;
  /** "Shoes", or "Suit" when it fills two slots. */
  label: string;
  outfit: OutfitIds;
  onPutOn: (outfit: OutfitIds) => void;
  onBack: () => void;
  /** "Any shoes, any colour". */
  onAny: () => void;
  onBuild?: () => void;
  /** The options didn't load: rank again. */
  onRetry: () => void;
}

/** The piece that's on and our best four others; Show all brings the rest. */
const FIRST = 5;

/**
 * One piece's options, in place of the list (canvas R5): the rest of the outfit stays as it is, and
 * a choice goes on at once.
 */
export function PieceOptions({
  client,
  listId,
  slot,
  label,
  outfit,
  onPutOn,
  onBack,
  onAny,
  onBuild,
  onRetry,
}: PieceOptionsProps) {
  /** The outfit the list was opened on: only this slot changes from here, so the list holds. */
  const [opened] = useState(outfit);
  const [list, setList] = useState<{ size: number; rows: Worn[] } | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [failed, setFailed] = useState(false);
  const phone = usePhone();
  const here = useRef(false);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);

  const load = useCallback(
    (limit?: number) =>
      client.swaps(listId, opened, slot, limit).then(
        ({ size, rows }) => {
          // Closed in the meantime: nothing here is left to unfold.
          if (!here.current) return;
          const next = () => {
            setList({ size, rows });
          };
          // The whole list unfolds below the first five.
          if (limit) next();
          else move('panel', next, { way: 'open' });
        },
        (error: unknown) => {
          if (!(error instanceof Superseded)) setFailed(true);
        },
      ),
    [client, listId, opened, slot],
  );
  useEffect(() => {
    // One more than shown, as the piece that's on may not be among them.
    void load(FIRST + 1);
  }, [load]);

  const options = optionsOf(opened, list?.rows ?? [], slot, outfit);
  /** On when the list opened, so it's there from the start while the others arrive. */
  const first = optionsOf(opened, [], slot, opened)[0]?.key;
  const all = !!list && list.rows.length >= list.size;
  const shown = showAll && all ? options : options.slice(0, FIRST);
  useDrawnAhead(
    options.slice(0, FIRST).map((option) => resolve(option.ids)),
    resolve(outfit),
  );
  const more = list ? Math.max(list.size, options.length) - shown.length : 0;
  const any = label === 'Suit' ? 'jacket' : SLOT_NAME[slot].toLowerCase();

  return (
    <Panel title={label} back="Back to the pieces" onBack={onBack}>
      <ul
        className={styles.options}
        data-loading={(!list && !failed) || undefined}
        aria-label={`Options for the ${label.toLowerCase()}`}
      >
        {shown.map((option) => (
          <li key={option.key} data-enter={option.key === first ? undefined : 'fade'}>
            <button
              type="button"
              className={styles.option}
              aria-pressed={option.on}
              onClick={() => {
                if (!option.on) onPutOn(option.ids);
              }}
            >
              {option.color ? (
                <span className={styles.swatch} style={{ background: cssColor(option.color) }} />
              ) : (
                <span className={styles.none} />
              )}
              <span className={styles.name}>{option.name}</span>
              {option.on ? (
                <span className={styles.on} data-enter="fade">
                  <Icon name="check" size={14} weight={2.8} />
                  {phone ? 'On now' : 'In this outfit'}
                </span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>
      {failed ? (
        <p role="alert" className={styles.note}>
          The options didn’t load. <LinkButton onClick={onRetry}>Try again</LinkButton>
        </p>
      ) : list && options.length === 1 ? (
        <p className={styles.note}>Nothing else here works with the rest of the outfit.</p>
      ) : more > 0 ? (
        <span className={styles.more}>
          <LinkButton
            onClick={() => {
              setShowAll(true);
              if (!all) void load();
            }}
          >
            {`Show all ${String(shown.length + more)}`}
          </LinkButton>
        </span>
      ) : null}
      <div className={styles.ways}>
        <button type="button" className={styles.way} onClick={onAny}>
          {`Any ${any}, any colour`}
          <Icon name="chevron-right" size={20} weight={2.4} />
        </button>
        {onBuild ? (
          <button type="button" className={styles.way} onClick={onBuild}>
            {`Build an outfit around ${slot === 'footwear' ? 'these' : 'this'}`}
            <Icon name="chevron-right" size={20} weight={2.4} />
          </button>
        ) : null}
      </div>
    </Panel>
  );
}
