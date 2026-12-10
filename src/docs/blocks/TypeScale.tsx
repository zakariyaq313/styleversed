import styles from './docs.module.css';

interface TypeRole {
  token: string;
  face: string;
  spec: string;
  use: string;
  sample: string;
  tracking?: string;
  caps?: boolean;
}

/** The type scale (Foundations · Typography, plus the step question from the flow boards). */
const SCALE: readonly TypeRole[] = [
  {
    token: 'question',
    face: 'Fraunces',
    spec: '56 / 1.04 · 380 (34 on phones)',
    use: 'The step question',
    sample: 'What do you need today?',
    tracking: 'question',
  },
  {
    token: 'display-xl',
    face: 'Fraunces',
    spec: '48 / 49 · 400',
    use: 'Strategy name on stage',
    sample: 'Business Classic',
  },
  {
    token: 'display-l',
    face: 'Fraunces',
    spec: '34 / 37 · 400',
    use: 'Section titles',
    sample: 'Other ways to wear it',
  },
  {
    token: 'display-m',
    face: 'Fraunces',
    spec: '27 / 34 · 350',
    use: 'The input sentence',
    sample: 'Dressing for',
  },
  {
    token: 'display-s',
    face: 'Fraunces',
    spec: '22 / 1.15 · 400',
    use: 'Card and alternative titles',
    sample: 'Denim Anchor',
  },
  {
    token: 'voice-l',
    face: 'Fraunces Italic',
    spec: '20 / 29 · 350',
    use: 'The reason sentence',
    sample: 'A shirt well lighter than the jacket.',
  },
  {
    token: 'voice-s',
    face: 'Fraunces Italic',
    spec: '15 / 1.4 · 400',
    use: 'Notes',
    sample: 'weakly sourced',
  },
  {
    token: 'ui-lead',
    face: 'DM Sans',
    spec: '18 / 1.5 · 400 (15 on phones)',
    use: 'The line under a question',
    sample: 'Three ways in. You can change your answers at any point.',
  },
  {
    token: 'ui-body',
    face: 'DM Sans',
    spec: '15 / 22 · 400',
    use: 'Body copy',
    sample: 'Five more, each a different idea.',
  },
  {
    token: 'ui-strong',
    face: 'DM Sans',
    spec: '15 / 1.3 · 600',
    use: 'Select values, garment names',
    sample: 'Unstructured blazer',
  },
  {
    token: 'ui-label',
    face: 'DM Sans caps',
    spec: '13 · 600–700 · +0.08–0.14em',
    use: 'Labels, buttons',
    sample: 'Save to Lookbook',
    tracking: 'label',
    caps: true,
  },
  {
    token: 'data-m',
    face: 'IBM Plex Mono',
    spec: '12.5 / 1.5 · 400',
    use: 'Colour names, rank, counts',
    sample: 'Optic White · 01/214',
  },
  {
    token: 'data-s',
    face: 'IBM Plex Mono',
    spec: '11 / 1.5 · 500 · +0.04em',
    use: 'Rule tags, badges',
    sample: 'High contrast',
    tracking: 'data-s',
    caps: true,
  },
];

export function TypeScale() {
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
        {SCALE.map((role) => (
          <tr key={role.token}>
            <th scope="row" className={styles.roleCell}>
              <code className={styles.token}>--type-{role.token}</code>
              <span className={styles.derivation}>{role.use}</span>
            </th>
            <td className={styles.derivation}>
              {role.face} · {role.spec}
            </td>
            <td>
              <span
                style={{
                  font: `var(--type-${role.token})`,
                  letterSpacing: role.tracking ? `var(--tracking-${role.tracking})` : undefined,
                  textTransform: role.caps ? 'uppercase' : undefined,
                }}
              >
                {role.sample}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
