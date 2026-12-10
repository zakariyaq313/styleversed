/**
 * The phone benchmark (bench.html, built only with BENCH=1): every benchmark case through the
 * engine worker, timed inside the worker and round trip. A dev tool, not part of the app.
 */
import { CASES, WHOLE_CASES } from '../engine/bench.cases';
import { startEngine } from '../engine/client';
import type { Ask } from '../engine/service';

const RUNS = 6;
const $ = (id: string): HTMLElement => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} is missing`);
  return el;
};
const median = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)] ?? 0;
};

async function run(): Promise<void> {
  const button = $('run') as HTMLButtonElement;
  button.disabled = true;
  const rows = $('rows');
  rows.replaceChildren();
  const lines = [
    `StyleVersed ranking benchmark · ${new Date().toISOString()}`,
    `${navigator.userAgent} · ${String(navigator.hardwareConcurrency)} cores`,
    '',
  ];
  const engine = startEngine();
  const cases: [string, Ask][] = [
    ...CASES.map(([name, request]): [string, Ask] => [name, { path: 'find', ...request }]),
    ...WHOLE_CASES.map(([name, ask]): [string, Ask] => [name, ask]),
  ];
  for (const [i, [name, ask]] of cases.entries()) {
    $('status').textContent = `Running ${String(i + 1)} of ${String(cases.length)}: ${name}`;
    const inside: number[] = [];
    const trip: number[] = [];
    let size = 0;
    for (let r = 0; r < RUNS; r++) {
      const t0 = performance.now();
      const reply = await engine.results(ask);
      trip.push(performance.now() - t0);
      inside.push(reply.ms);
      size = reply.size;
    }
    const cold = inside[0] ?? 0;
    const warm = median(inside.slice(1));
    const round = median(trip.slice(1));
    const tr = document.createElement('tr');
    for (const cell of [name, String(size), cold.toFixed(0), warm.toFixed(0), round.toFixed(0)]) {
      const td = document.createElement('td');
      td.textContent = cell;
      tr.append(td);
    }
    rows.append(tr);
    lines.push(
      `${name.padEnd(32)} ${String(size).padStart(7)} outfits  cold ${cold.toFixed(0).padStart(5)} ms  median ${warm.toFixed(0).padStart(5)} ms  round trip ${round.toFixed(0).padStart(5)} ms`,
    );
  }
  engine.close();
  ($('out') as HTMLTextAreaElement).value = lines.join('\n');
  $('status').textContent = 'Done.';
  ($('copy') as HTMLButtonElement).disabled = false;
  button.disabled = false;
}

$('run').addEventListener('click', () => {
  run().catch((e: unknown) => {
    $('status').textContent = `Stopped: ${e instanceof Error ? e.message : String(e)}`;
    ($('run') as HTMLButtonElement).disabled = false;
  });
});
$('copy').addEventListener('click', () => {
  void navigator.clipboard.writeText(($('out') as HTMLTextAreaElement).value).then(() => {
    $('status').textContent = 'Copied.';
  });
});
