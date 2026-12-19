import styles from './docs.module.css';

interface TypeStep {
  token: string;
  spec: string;
  use: string;
  sample: string;
  tracking?: string;
  caps?: boolean;
  weight?: number;
}

/** The redesign's type scale (D54, canvas FD1). */
const SCALE: readonly TypeStep[] = [
  {
    token: 'd1',
    spec: 'Bricolage · 56 / 0.95 · 800',
    use: 'Pages, the outfit’s name',
    sample: 'What have you got?',
    tracking: 'd1',
  },
  {
    token: 'd2',
    spec: 'Bricolage · 34 / 1 · 800',
    use: 'Sheet titles, the stamp',
    sample: 'Keyboard shortcuts',
    tracking: 'd1',
  },
  {
    token: 'd3',
    spec: 'Bricolage · 26 / 1 · 800',
    use: 'The name in the header',
    sample: 'StyleVersed',
    tracking: 'd3',
  },
  {
    token: 'lead',
    spec: 'DM Sans · 18 / 1.45 · 400',
    use: 'The reason under the name',
    sample:
      'Easy contrast for drinks with friends: a light blue casual shirt a step lighter than the mid grey formal trousers.',
  },
  {
    token: 'body',
    spec: 'DM Sans · 16 / 1.4 · 400 (600 for names)',
    use: 'Piece names, main buttons',
    sample: 'Olive soft blazer',
    weight: 600,
  },
  {
    token: 'interface',
    spec: 'DM Sans · 15 / 1.3 · 600',
    use: 'Links, chips, nav, lists',
    sample: 'How outfits are judged · Save · Chinos',
  },
  {
    token: 'small',
    spec: 'DM Sans · 14 / 1.45 · 400',
    use: 'Tells, notes, search',
    sample: 'Sturdy cotton and no pressed crease.',
  },
  {
    token: 'meta',
    spec: 'DM Sans · 13 / 1.3 · 600',
    use: 'What a row is',
    sample: 'Jacket · Drinks with friends · 16 Dec',
  },
  {
    token: 'caps',
    spec: 'DM Sans · 12 · 600 · capitals, +0.04em',
    use: 'Group names',
    sample: 'Usual for chinos',
    tracking: 'group',
    caps: true,
  },
  {
    token: 'fine',
    spec: 'DM Sans · 12 / 1.15 · 400',
    use: 'Swatch names',
    sample: 'Optic White · Light Grey',
  },
];

export function RedesignTypeScale() {
  return (
    <table className={styles.table} data-mode="light">
      <thead>
        <tr>
          <th scope="col">Token</th>
          <th scope="col">Face · size / line · weight</th>
          <th scope="col">Sample</th>
        </tr>
      </thead>
      <tbody>
        {SCALE.map((step) => (
          <tr key={step.token}>
            <th scope="row" className={styles.roleCell}>
              <code className={styles.token}>--type-{step.token}</code>
              <span className={styles.derivation}>{step.use}</span>
            </th>
            <td className={styles.derivation}>{step.spec}</td>
            <td>
              <span
                style={{
                  font: `var(--type-${step.token})`,
                  // Only where a step overrides it: an unset longhand empties the shorthand's weight.
                  ...(step.weight ? { fontWeight: step.weight } : {}),
                  color: 'var(--ink)',
                  letterSpacing: step.tracking ? `var(--tracking-${step.tracking})` : undefined,
                  textTransform: step.caps ? 'uppercase' : undefined,
                }}
              >
                {step.sample}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const CORNERS: readonly [string, string][] = [
  ['pill', 'Buttons, chips, search'],
  ['stage', 'The figure’s panel'],
  ['dialog', 'Dialogs'],
  ['card', 'Cards'],
  ['stamp', 'The stamp'],
  ['toast', 'Toasts'],
  ['note', 'Tells; focus around a colour tile'],
  ['key', 'Keys'],
];
const LIFTS: readonly [string, string][] = [
  ['float', 'Round buttons, tags on the figure'],
  ['toast', 'Toasts'],
  ['dialog', 'Dialogs, over the veil'],
];
const SPACE = [4, 8, 12, 16, 20, 24, 32, 48] as const;

/** Corners, lifts and space (D54, canvas FD5). */
export function RedesignShape() {
  return (
    <div className={styles.shape} data-mode="light">
      <h3 className={styles.shapeTitle}>Corners</h3>
      <ul className={styles.shapeRow}>
        {CORNERS.map(([name, use]) => (
          <li key={name} className={styles.shapeItem}>
            <span className={styles.corner} style={{ borderRadius: `var(--corner-${name})` }} />
            <code className={styles.token}>--corner-{name}</code>
            <span className={styles.derivation}>{use}</span>
          </li>
        ))}
      </ul>
      <h3 className={styles.shapeTitle}>Lifts</h3>
      <ul className={styles.shapeRow}>
        {LIFTS.map(([name, use]) => (
          <li key={name} className={styles.shapeItem}>
            <span className={styles.lift} style={{ boxShadow: `var(--lift-${name})` }} />
            <code className={styles.token}>--lift-{name}</code>
            <span className={styles.derivation}>{use}</span>
          </li>
        ))}
      </ul>
      <h3 className={styles.shapeTitle}>Space</h3>
      <ul className={styles.shapeRow}>
        {SPACE.map((px) => (
          <li key={px} className={styles.shapeItem}>
            <span
              className={styles.space}
              style={{ width: `var(--space-${String(px)})`, height: `var(--space-${String(px)})` }}
            />
            <code className={styles.token}>--space-{px}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}
