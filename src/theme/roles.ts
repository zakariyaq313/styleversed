/** The colour roles of the approved design, and where each comes from (CLAUDE.md §8.2, D54, D67). */
export interface Role {
  token: string;
  use: string;
  derivation: string;
  /**
   * The grounds this role is measured on (it must pass on the harder one), the ratio it
   * aims for, and the WCAG 2.2 AA floor it may never go under (SC 1.4.3, 1.4.11).
   */
  against?: { tokens: readonly string[]; target: number; floor: 4.5 | 3 };
}

export const ROLES: readonly Role[] = [
  {
    token: 'surface',
    use: 'Page ground.',
    derivation:
      'A plain grey, so the outfit and its backdrop are the only colour: L 0.95 light, 0.20 dark (D67).',
  },
  {
    token: 'surface-raised',
    use: 'Cards, dialogs.',
    derivation: 'Surface L + 0.035 light, + 0.05 dark; no chroma.',
  },
  {
    token: 'stage',
    use: 'The figure’s stage: a coloured backdrop.',
    derivation:
      'The hue opposite the outfit’s, at L 0.86, C 0.055 light and L 0.80, C 0.06 dark; moved only as far as it takes for every piece in view to stand 0.14 clear of it in OKLab (D70).',
  },
  {
    token: 'on-stage',
    use: 'Text and buttons on the stage, where `--ink` takes its value.',
    derivation: 'Fixed, #17181A in both modes: the stage is pale in both.',
    against: { tokens: ['stage'], target: 6, floor: 4.5 },
  },
  {
    token: 'on-stage-muted',
    use: 'The quiet dots on the stage, where `--ink-muted` takes its value. Never text.',
    derivation: 'Fixed, #44463F in both modes.',
    against: { tokens: ['stage'], target: 3.1, floor: 3 },
  },
  {
    token: 'ink',
    use: 'Text, main buttons, toasts.',
    derivation:
      'Fixed: #17181A light, #F7F6F1 dark. Not solved: it clears its floor on every ground.',
    against: { tokens: ['surface', 'surface-raised'], target: 7.1, floor: 4.5 },
  },
  {
    token: 'ink-muted',
    use: 'Meta lines and labels.',
    derivation: 'Fixed: #55574F light, #A3A49C dark.',
    against: { tokens: ['surface', 'surface-raised'], target: 4.7, floor: 4.5 },
  },
];

/**
 * The focus ring's two tones, as [L, C] at the outfit hue: a near-white and a near-black.
 * deriveTheme puts the one nearer the surface inside.
 */
export const FOCUS_TONES = {
  light: [0.99, 0.005],
  dark: [0.16, 0.01],
} as const;
