import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GATES } from '../engine/gates';
import { CANON, SCORE_TERMS } from '../engine/score';
import { CASUAL_CLASSICS } from '../engine/stamp';
import { CASUAL, JUDGED, PAIRINGS, RULE_GROUPS, TIERS } from './judged';

const RULES = [...GATES, ...SCORE_TERMS];
const entries = RULE_GROUPS.flatMap((group) => group.entries);
const flat = JUDGED.flatMap((group) => group.entries);

describe('How outfits are judged', () => {
  it('lists every rule the engine uses exactly once', () => {
    const listed = entries.flatMap((entry) => entry.rules);
    // The bonus for a classic pairing is the pairings themselves.
    expect([...listed, 'canon'].sort()).toEqual(RULES.map((r) => r.id).sort());
    expect(PAIRINGS.map((p) => p.pair)).toEqual(CANON.map((p) => p.id));
    expect(CASUAL.map((c) => c.outfit)).toEqual(CASUAL_CLASSICS.map((c) => c.id));
  });

  it('puts rules in one entry only when they are equally agreed on', () => {
    const tier = new Map(RULES.map((r) => [r.id, r.school]));
    for (const { title, rules } of entries) {
      expect(new Set(rules.map((id) => tier.get(id))).size, title).toBe(1);
    }
  });

  it('cites only names in the pairing’s own row of styling-rules.md', () => {
    const doc = readFileSync(new URL('../../docs/styling-rules.md', import.meta.url), 'utf8');
    const cites = (
      header: string,
      entries: readonly { title: string; sources: readonly string[] }[],
    ) => {
      const rows = doc
        .slice(doc.indexOf(header))
        .replaceAll("'", '’')
        .split('\n')
        .slice(2, 2 + entries.length);
      entries.forEach(({ title, sources }, i) => {
        for (const name of sources) expect(rows[i], title).toContain(name);
      });
    };
    cites('| Canon pair | Basis |', PAIRINGS);
    cites('| Casual classic | Basis |', CASUAL);
  });

  it('counts the entries of each tier', () => {
    expect(TIERS.map((t) => t.label)).toEqual(['Consensus', 'One school', 'Heuristic']);
    expect(TIERS.reduce((sum, t) => sum + t.count, 0)).toBe(flat.length);
    for (const t of TIERS) expect(t.count).toBe(flat.filter((e) => e.tier === t.tier).length);
  });

  it('shows where a rule comes from, each source once', () => {
    const shoes = JUDGED.find((group) => group.id === 'shoes')?.entries;
    expect(shoes?.[0]).toEqual({
      title: 'Brown shoes with black tailoring',
      text: 'A black suit or black tailored trousers take black shoes.',
      tier: 'consensus',
      sources: 'Gentleman’s Gazette, Ape to Gentleman',
    });
    for (const { title, sources } of flat) {
      const names = sources.split(', ');
      expect(new Set(names).size, title).toBe(names.length);
      expect(sources, title).not.toContain("'");
    }
  });

  it('is short, in plain sentences, and says “he” and alcohol nowhere (D55, D57)', () => {
    for (const { title, text } of flat) {
      expect(text, title).toMatch(/\.$/);
      expect(`${title} ${text}`).not.toMatch(/\b(he|him|his|drinks?|bar|cocktails?|wine)\b|'/i);
    }
    expect(new Set(flat.map((e) => e.title)).size).toBe(flat.length);
    // Each group fits a desktop screen without scrolling.
    for (const group of JUDGED) expect(group.entries.length, group.id).toBeLessThanOrEqual(11);
  });
});
