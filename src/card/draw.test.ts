import { describe, expect, it } from 'vitest';
import type { CardLayout, TextStyle } from './layout';
import { drawCard, fontOf, measureWith, type CardContext } from './draw';

/** Records what is drawn. Every character is 10 wide, but "AV" together is 2 narrower. */
function recorder() {
  const calls: { do: string; args: unknown[]; fill: string; font: string; blur: number }[] = [];
  const record =
    (name: string) =>
    (...args: unknown[]) => {
      calls.push({
        do: name,
        args,
        fill: ctx.fillStyle,
        font: ctx.font,
        blur: ctx.shadowBlur,
      });
    };
  const ctx = {
    fillStyle: '',
    font: '',
    shadowColor: '',
    shadowBlur: 0,
    shadowOffsetY: 0,
    imageSmoothingQuality: 'low' as ImageSmoothingQuality,
    measureText: (text: string) =>
      ({ width: text.length * 10 - 2 * (text.split('AV').length - 1) }) as TextMetrics,
    save: record('save'),
    restore: () => {
      ctx.shadowBlur = 0;
      record('restore')();
    },
    translate: record('translate'),
    rotate: record('rotate'),
    beginPath: record('beginPath'),
    roundRect: record('roundRect'),
    fill: record('fill'),
    fillRect: record('fillRect'),
    fillText: record('fillText'),
    drawImage: record('drawImage'),
  } satisfies CardContext;
  return { ctx, calls, of: (name: string) => calls.filter((c) => c.do === name) };
}

const STYLE: TextStyle = { font: 'display', size: 50, weight: 800, tracking: -0.02 };
const layout = (draws: CardLayout['draws']): CardLayout => ({
  width: 1080,
  height: 1512,
  draws,
  alt: '',
});
const FIGURE = {} as ImageBitmap;

describe('measuring', () => {
  it('adds the letter spacing between the letters, and keeps the kerning', () => {
    const { ctx } = recorder();
    expect(measureWith(ctx)('AVE', STYLE)).toBeCloseTo(28 - 2);
    expect(ctx.font).toBe("800 50px 'Bricolage Grotesque Variable'");
    expect(fontOf({ ...STYLE, font: 'body', weight: 400 })).toBe("400 50px 'DM Sans Variable'");
  });
});

describe('drawCard', () => {
  it('draws in order, with each colour in sRGB', () => {
    const { ctx, calls } = recorder();
    drawCard(
      ctx,
      layout([
        { kind: 'rect', x: 0, y: 0, w: 1080, h: 1512, fill: [1, 0, 0] },
        { kind: 'figure', x: 10, y: 20, w: 30, h: 40 },
        { kind: 'text', x: 5, y: 6, text: 'I', style: STYLE, fill: [0, 0, 0], maxWidth: 99 },
      ]),
      FIGURE,
    );
    expect(calls.map((c) => c.do)).toEqual(['fillRect', 'drawImage', 'fillText']);
    expect(calls[0]).toMatchObject({ args: [0, 0, 1080, 1512], fill: '#ffffff' });
    expect(calls[1]?.args).toEqual([FIGURE, 10, 20, 30, 40]);
    expect(calls[2]).toMatchObject({ args: ['I', 5, 6], fill: '#000000', font: fontOf(STYLE) });
  });

  it('spaces the letters the way they were measured', () => {
    const { ctx, of } = recorder();
    const run = { kind: 'text', y: 0, text: 'AVE', style: STYLE, fill: [0, 0, 0] } as const;
    drawCard(ctx, layout([{ ...run, x: 100, maxWidth: 99 }]), FIGURE);
    // Kerning pulls the V in by 2, and every letter after the first is 1 closer.
    expect(of('fillText').map((c) => c.args[1])).toEqual([100, 107, 116]);
  });

  it('turns the stamp about its centre, with its shadow on the shape and not on the words', () => {
    const { ctx, calls, of } = recorder();
    const rotate = { deg: -4, cx: 50, cy: 60 };
    drawCard(
      ctx,
      layout([
        { kind: 'rect', x: 0, y: 0, w: 9, h: 9, fill: [1, 0, 0], radius: 18, shadow: true, rotate },
        { kind: 'text', x: 0, y: 0, text: 'I', style: STYLE, fill: [0, 0, 0], maxWidth: 9, rotate },
      ]),
      FIGURE,
    );
    expect(of('translate').map((c) => c.args)).toEqual([
      [50, 60],
      [-50, -60],
      [50, 60],
      [-50, -60],
    ]);
    expect(of('rotate')[0]?.args[0]).toBeCloseTo((-4 * Math.PI) / 180);
    expect(of('roundRect')[0]?.args).toEqual([0, 0, 9, 9, 18]);
    expect(of('fill')[0]?.blur).toBeGreaterThan(0);
    expect(of('fillText')[0]?.blur).toBe(0);
    expect(calls.filter((c) => c.do === 'save')).toHaveLength(of('restore').length);
  });
});
