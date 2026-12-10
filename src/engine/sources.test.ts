import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GATES } from './gates';
import { SCORE_TERMS } from './score';
import { SOURCES, sectionsFor, sourceLine } from './sources';

const RULES_DOC = readFileSync(new URL('../../docs/styling-rules.md', import.meta.url), 'utf8');
/** The text of a styling-rules.md section, from its heading to the next. */
const section = (heading: string): string => {
  const start = RULES_DOC.search(
    new RegExp(`^## ${heading.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'm'),
  );
  if (start < 0) throw new Error(`No section "${heading}"`);
  const next = RULES_DOC.slice(start + 3).search(/^## /m);
  return next < 0 ? RULES_DOC.slice(start) : RULES_DOC.slice(start, start + 3 + next);
};

describe('SOURCES', () => {
  it('cites only names that appear in the rule’s own section of styling-rules.md', () => {
    for (const [ruleId, names] of Object.entries(SOURCES)) {
      if (names.length === 0) continue;
      const text = sectionsFor(ruleId).map(section).join('\n');
      for (const name of names) expect(text, `${ruleId}: ${name}`).toContain(name);
    }
  });

  it('covers every gate and every score term that can penalise', () => {
    for (const rule of [...GATES, ...SCORE_TERMS.filter((t) => t.id !== 'canon')]) {
      expect(SOURCES, rule.id).toHaveProperty([rule.id]);
    }
  });
});

describe('sourceLine', () => {
  it('names the evidence tier, then the sources', () => {
    expect(sourceLine('R10-black-with-country', 'one-school')).toBe(
      'One school: Ape to Gentleman, Gentleman’s Gazette, Flusser.',
    );
    expect(sourceLine('brown-with-black-tailoring', 'consensus')).toBe(
      'Consensus: Gentleman’s Gazette, Ape to Gentleman.',
    );
  });

  it('says plainly when a rule is our own heuristic', () => {
    expect(sourceLine('outside-event', 'heuristic')).toBe(
      'From StyleVersed’s formality ranges, a heuristic rather than a published rule.',
    );
    expect(sourceLine('veto:three-way-spread', 'heuristic')).toBe(
      'A StyleVersed heuristic rather than a published rule.',
    );
    expect(sourceLine('R2-soft-blur', 'heuristic')).toBe(
      'A StyleVersed heuristic, after Effortless Gent, Flusser, Permanent Style.',
    );
  });
});
