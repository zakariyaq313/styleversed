import { describe, expect, it } from 'vitest';
import { applyTheme, type StyleTarget } from './applyTheme';
import { deriveTheme, themeVars } from './deriveTheme';

function target() {
  const written = new Map<string, string>([['--mine', 'kept']]);
  const el: StyleTarget = {
    style: {
      setProperty: (name, value) => void written.set(name, value),
      removeProperty: (name) => {
        written.delete(name);
        return '';
      },
    },
  };
  return { el, written };
}

const olive = deriveTheme([{ slot: 'layer', color: [0.51, 0.06, 115] }], 'light');
const navy = deriveTheme([{ slot: 'layer', color: [0.3, 0.06, 262] }], 'light');

describe('applyTheme', () => {
  it('writes every token of the theme', () => {
    const { el, written } = target();
    applyTheme(el, olive);
    expect(Object.fromEntries(written)).toEqual({ '--mine': 'kept', ...themeVars(olive) });
  });

  it('puts the first-load tokens back when undone, and touches nothing else', () => {
    const { el, written } = target();
    applyTheme(el, olive)();
    expect([...written]).toEqual([['--mine', 'kept']]);
  });

  it('replaces one outfit’s theme with the next', () => {
    const { el, written } = target();
    applyTheme(el, olive);
    applyTheme(el, navy);
    expect(written.get('--stage')).toBe(themeVars(navy)['--stage']);
    expect(written.get('--stage')).not.toBe(themeVars(olive)['--stage']);
  });
});
