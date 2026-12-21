import { useEffect, useId, useRef, useState } from 'react';
import type { CardInput } from '../../card/layout.ts';
import { EVENT_BY_ID } from '../../data/occasions.ts';
import { Icon } from '../icons/Icon.tsx';
import { useLinger } from '../motion.ts';
import { useSwipe } from '../swipe.ts';
import { usePhone } from '../usePhone.ts';
import { Button } from '../parts/Button/Button.tsx';
import { LinkButton } from '../parts/LinkButton/LinkButton.tsx';
import { paintCard } from './paintCard.ts';
import { canShareFiles, shareFile } from './nativeShare.ts';
import styles from './Share.module.css';

/** The outfit to share. Make it once per opening: a new object draws the card again. */
export interface Shared {
  card: CardInput;
  link: string;
  /** The downloaded card's name. */
  file: string;
}

export interface ShareProps {
  /** Null while the dialog is closed. */
  shared: Shared | null;
  onClose: () => void;
  /** Paints the card; a story can stand in for it. */
  paint?: typeof paintCard;
}

/**
 * Share (canvas SH1): a dialog over the result with the outfit card, a link to the outfit and the
 * card to download. A native modal <dialog>: focus stays in it, the page behind is inert, Escape
 * closes it, and focus returns to the button that opened it. On phones it's a sheet from the bottom,
 * whose main way is the phone's own share menu (D81).
 */
export function Share({ shared, onClose, paint = paintCard }: ShareProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const open = shared !== null;
  // Stays while the dialog fades out.
  const { shown } = useLinger(shared);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    // Everything inside is in the panel, so a press on the dialog itself is outside it. It has to
    // start there too: selecting some text and letting go past the edge is no wish to close.
    let outside = false;
    const onDown = (event: PointerEvent) => {
      outside = event.target === dialog;
    };
    const onPress = (event: MouseEvent) => {
      if (outside && event.target === dialog) dialog.close();
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('click', onPress);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('click', onPress);
    };
  }, []);

  return (
    <dialog ref={ref} className={styles.dialog} aria-labelledby={id} onClose={onClose}>
      {shown ? (
        <Panel
          shared={shown}
          titleId={id}
          paint={paint}
          onClose={() => {
            ref.current?.close();
          }}
        />
      ) : null}
    </dialog>
  );
}

function Panel({
  shared: { card, link, file },
  titleId,
  paint,
  onClose,
}: {
  shared: Shared;
  titleId: string;
  paint: typeof paintCard;
  onClose: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [tries, setTries] = useState(0);
  /** The card on the canvas, in words. */
  const [alt, setAlt] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!canvas.current) return;
    let live = true;
    paint(canvas.current, card, () => live).then(
      (words) => {
        if (live) setAlt(words);
      },
      () => {
        if (live) setFailed(true);
      },
    );
    return () => {
      live = false;
    };
  }, [card, paint, tries]);
  const phone = usePhone();
  const swipe = useSwipe((way) => {
    if (way === 'down') onClose();
  });
  /** The phone's own share menu, where the browser can hand it a picture. */
  const native = phone && canShareFiles();
  const [refused, setRefused] = useState(false);
  const phrase = EVENT_BY_ID.get(card.event)?.phrase;
  const send = async () => {
    if (!canvas.current) return;
    setRefused(false);
    const sent = await shareFile(canvas.current.toDataURL('image/png'), file, {
      title: card.name,
      url: link,
    });
    setRefused(!sent);
  };
  const download = () => {
    if (!canvas.current) return;
    const a = document.createElement('a');
    // Not toBlob: Chrome puts that off until the page is idle, which can take seconds.
    a.href = canvas.current.toDataURL('image/png');
    a.download = file;
    a.click();
  };
  return (
    <div className={styles.panel} {...swipe}>
      <div className={styles.side}>
        <div className={styles.card} aria-busy={(!alt && !failed) || undefined}>
          <canvas
            ref={canvas}
            data-drawn={alt ? true : undefined}
            {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
          />
          {failed ? (
            <p role="alert">
              The card couldn’t be drawn.{' '}
              <LinkButton
                onClick={() => {
                  setFailed(false);
                  setTries((n) => n + 1);
                }}
              >
                Try again
              </LinkButton>
            </p>
          ) : null}
        </div>
      </div>
      <div className={styles.words}>
        <h2 id={titleId} className={styles.title}>
          Share this outfit
        </h2>
        <button type="button" className={styles.close} aria-label="Close" onClick={onClose}>
          <Icon name="close" size={16} weight={2.4} />
        </button>
        <p className={styles.lead}>{phrase ? `${card.name}, ${phrase}.` : `${card.name}.`}</p>
        <div className={styles.ways}>
          {native ? (
            <>
              <Button
                icon="share"
                unavailable={!alt}
                onClick={() => {
                  void send();
                }}
              >
                Share
              </Button>
              <p role="status" className={refused ? styles.note : 'visually-hidden'}>
                {refused ? 'That didn’t open. Copy the link or save the card instead.' : null}
              </p>
            </>
          ) : null}
          <CopyLink link={link} variant={native ? 'quiet' : 'main'} />
          <Button variant="quiet" icon="download" unavailable={!alt} onClick={download}>
            {phone ? 'Save the card' : 'Download the card'}
          </Button>
        </div>
      </div>
    </div>
  );
}

/** How long "Copied" shows. */
const COPIED_MS = 2000;

/**
 * Copies the link. Where the browser won't allow that (or on an insecure page), the link itself
 * takes the button's place, selected, to copy by hand.
 */
function CopyLink({ link, variant }: { link: string; variant: 'main' | 'quiet' }) {
  const field = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState<'no' | 'yes' | 'failed'>('no');
  useEffect(() => {
    if (copied === 'failed') {
      field.current?.focus();
      field.current?.select();
    }
    if (copied !== 'yes') return;
    const timer = setTimeout(() => {
      setCopied('no');
    }, COPIED_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied('yes');
    } catch {
      setCopied('failed');
    }
  };
  return (
    <>
      {copied === 'failed' ? (
        <input
          ref={field}
          className={styles.link}
          readOnly
          value={link}
          aria-label="Link to this outfit"
          onFocus={(event) => {
            event.currentTarget.select();
          }}
        />
      ) : (
        <Button
          variant={variant}
          icon={copied === 'yes' ? 'check' : 'copy'}
          onClick={() => {
            void copy();
          }}
        >
          {copied === 'yes' ? 'Copied' : 'Copy link'}
        </Button>
      )}
      <p role="status" className={copied === 'failed' ? styles.note : 'visually-hidden'}>
        {copied === 'yes' ? 'Link copied.' : null}
        {copied === 'failed' ? 'We couldn’t copy it. The link is selected, ready to copy.' : null}
      </p>
    </>
  );
}
