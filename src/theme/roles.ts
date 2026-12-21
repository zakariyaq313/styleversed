/** The colour roles the approved design fixes, and how deriveTheme solves each (CLAUDE.md §8.2). */
export interface Role {
  token: string;
  use: string;
  derivation: string;
  /**
   * The grounds this role is measured on (it must pass on the harder one), the ratio the solver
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
    use: 'Cards, the input strip.',
    derivation: 'Surface L + 0.035 light, + 0.05 dark; no chroma.',
  },
  {
    token: 'panel',
    use: 'The figure’s stage.',
    derivation: 'Inverted against the page: L 0.255 on light, 0.915 on dark; C 0.004.',
  },
  {
    token: 'on-panel',
    use: 'Text on the panel (the outfit card).',
    derivation: 'C 0.02 at the outfit hue; L solved by binary search.',
    against: { tokens: ['panel'], target: 7.1, floor: 4.5 },
  },
  {
    token: 'on-panel-muted',
    use: 'Secondary text on the panel.',
    derivation: 'C 0.018; L solved.',
    against: { tokens: ['panel'], target: 4.7, floor: 4.5 },
  },
  {
    token: 'text',
    use: 'Body and headings.',
    derivation: 'C 0.02 at the outfit hue; L solved against the harder of surface and raised.',
    against: { tokens: ['surface', 'surface-raised'], target: 7.1, floor: 4.5 },
  },
  {
    token: 'text-muted',
    use: 'Labels, secondary lines.',
    derivation: 'C 0.018; L solved.',
    against: { tokens: ['surface', 'surface-raised'], target: 4.7, floor: 4.5 },
  },
  {
    token: 'border',
    use: 'Control edges: selects, outline buttons.',
    derivation: 'C 0.02; L solved (SC 1.4.11).',
    against: { tokens: ['surface', 'surface-raised'], target: 3.1, floor: 3 },
  },
  {
    token: 'divider',
    use: 'Row rules only, never the only edge of a control.',
    derivation: 'Surface L ∓ 0.08. Decorative, so it has no target.',
  },
  {
    token: 'accent',
    use: 'Primary button, selected states.',
    derivation:
      'The outfit’s most chromatic colour, kept if it reaches 3.1:1, else moved in L until it does.',
    against: { tokens: ['surface', 'surface-raised'], target: 3.1, floor: 3 },
  },
  {
    token: 'accent-text',
    use: 'The Classic seal, the eyebrow.',
    derivation: 'Accent hue, C ≤ 0.12; L solved.',
    against: { tokens: ['surface', 'surface-raised'], target: 4.6, floor: 4.5 },
  },
  {
    token: 'on-accent',
    use: 'Text and icons on the accent.',
    derivation:
      'Whichever of surface, text, near-white and near-black contrasts most with the accent; pure white or black if none reaches 4.5:1.',
    against: { tokens: ['accent'], target: 4.5, floor: 4.5 },
  },
  // The redesign's roles (D54); the old ones above go at the cutover (D49).
  {
    token: 'stage',
    use: 'The figure’s stage in the redesign: a coloured backdrop.',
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
    use: 'Text, main buttons, toasts in the redesign.',
    derivation:
      'Fixed: #17181A light, #F7F6F1 dark. Not solved: it clears its floor on every ground.',
    against: { tokens: ['surface', 'surface-raised'], target: 7.1, floor: 4.5 },
  },
  {
    token: 'ink-muted',
    use: 'Meta lines and labels in the redesign.',
    derivation: 'Fixed: #55574F light, #A3A49C dark.',
    against: { tokens: ['surface', 'surface-raised'], target: 4.7, floor: 4.5 },
  },
  {
    token: 'stage-accent',
    use: 'The next-outfit arrow and the current dot, on the stage.',
    derivation:
      'The outfit’s most chromatic colour, kept if it reaches 3.1:1 on the stage, else moved in L until it does.',
    against: { tokens: ['stage'], target: 3.1, floor: 3 },
  },
  {
    token: 'on-stage-accent',
    use: 'The icon on the stage accent.',
    derivation:
      'The near-white or near-black that contrasts more; pure white or black below 4.5:1.',
    against: { tokens: ['stage-accent'], target: 4.5, floor: 4.5 },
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
