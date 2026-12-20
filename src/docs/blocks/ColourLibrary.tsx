import { contrastRatio } from '../../color/contrast.ts';
import {
  COLORS,
  SEARCH_ONLY_NAMES,
  SHOPPER_FAMILIES,
  type FabricColor,
  type ShopperFamily,
} from '../../data/colors.ts';
import styles from './docs.module.css';

const FAMILY_NAMES: Record<ShopperFamily, string> = {
  'white-cream': 'Whites and creams',
  'grey-black': 'Greys and black',
  blue: 'Blues',
  'beige-brown': 'Beiges and browns',
  green: 'Greens',
  'pink-red': 'Pinks and reds',
  'yellow-orange': 'Yellows and oranges',
  purple: 'Purples',
};

const WHITE = [1, 0, 0] as const;

const shownAliases = (c: FabricColor) => c.aliases.filter((name) => !SEARCH_ONLY_NAMES.has(name));

/** The 50 library colours from src/data/colors.ts, by shopper family, light to dark. */
export function ColourLibrary() {
  return (
    <div className={styles.library} data-mode="light">
      {SHOPPER_FAMILIES.map((family) => {
        const colours = COLORS.filter((c) => c.shopperFamily === family).toSorted(
          (a, b) => b.oklch[0] - a.oklch[0],
        );
        return (
          <section key={family} aria-labelledby={`family-${family}`}>
            <h3 id={`family-${family}`} className={styles.familyName}>
              {FAMILY_NAMES[family]} <span className={styles.count}>{colours.length}</span>
            </h3>
            <ul className={styles.swatches}>
              {colours.map((c) => (
                <li key={c.id} className={styles.colour}>
                  <span
                    className={styles.chip}
                    // Pale colours get an edge so the chip still reads on a light page.
                    data-pale={contrastRatio(c.oklch, WHITE) < 1.5}
                    style={{ background: `oklch(${c.oklch.join(' ')})` }}
                    aria-hidden="true"
                  />
                  <span className={styles.colourName}>{c.name}</span>
                  <span className={styles.colourMeta}>
                    {c.hex} · {c.roles.join(', ')}
                  </span>
                  {shownAliases(c).length > 0 ? (
                    <span className={styles.colourMeta}>also: {shownAliases(c).join(', ')}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
