/** Große Zahlen und Werkstatt: jede Zahl der Aufgaben unabhängig nachgerechnet. */
import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { createRng } from '@core/learning/generator/rng';
import type { BigSize } from '@core/learning/field';
import type { ScratchpadExercise } from '@core/learning/types';
import { evalFloat } from '@core/math/evaluate';
import { toNumber } from '@core/math/rational';
import { schemeById } from '@core/city';
import { registry } from '../../app/registry';
import { grNumberPolicy } from './generators';
import { GR_GENERATORS } from './generators';
import { GR_SKILLS } from './skills';

const SEEDS = 120;
const make = (g: (typeof GR_GENERATORS)[number], size: BigSize, seed: number) => g.generate({ rng: createRng(seed * 7919 + 3), mode: 'scratchpad', difficulty: g.difficulties[seed % g.difficulties.length]!, policy: grNumberPolicy(3), size }) as ScratchpadExercise;
const formulas = (text: string): string[] => [...text.matchAll(/\\\((.+?)\\\)/g)].map((x) => x[1]!);
const plain = (l: string): string => l.replaceAll('\\,\\%', '\\cdot 0.01').replaceAll('\\,', '').replaceAll('{,}', '.').replaceAll('\\pi', '3.14159265358979');
/** Nur Zahlen und Rechenzeichen, von Hand gelesen; der Parser der App prüft danach noch einmal. */
const value = (latex: string): number | undefined => {
  const l = plain(latex);
  if (/\\text|[a-zA-Z]/.test(l.replace(/\\(cdot|frac|left|right)/g, ''))) return undefined;
  try {
    return evalFloat(parseLatex(l), {});
  } catch {
    return undefined;
  }
};
const close = (a: number, b: number, tol: number) => Math.abs(a - b) <= Math.max(tol, 1e-7 * Math.max(1, Math.abs(a), Math.abs(b)));
const places = (l: string): number => (/\{,\}(\d+)\s*$/.exec(l)?.[1] ?? '').length;
/** Alle Gleichungsketten in einem Text müssen aufgehen; gibt die Zahl der geprüften Ketten zurück. */
function chains(text: string, bad: string[], where: string): number {
  let n = 0;
  for (const f of formulas(text)) {
    const parts = f.split(/=|\\approx/);
    if (parts.length < 2) continue;
    const loose = f.includes('\\approx');
    const vs = parts.map(value);
    const known = vs.filter((v): v is number => v !== undefined);
    if (known.length < 2) continue;
    n++;
    const last = known.at(-1)!;
    for (const v of known) if (!close(v, last, loose ? (where.startsWith('gr.round-value') ? 5000 : 0.5001 * 10 ** -places(parts.at(-1)!)) : 0)) bad.push(`${where}: ${f} (${v} ≠ ${last})`);
  }
  return n;
}

describe('Grundrechnen mit großen Zahlen', () => {
  const all = GR_GENERATORS.flatMap((g) => (g.sizes ?? []).map((size) => ({ g, size })));

  it('jeder Skill hat Aufgaben mit großen Zahlen und aus der Werkstatt', () => {
    const missing = GR_SKILLS.flatMap((s) => (['big', 'shop'] as const).filter((z) => !all.some((x) => x.size === z && x.g.skills.includes(s.id))).map((z) => `${s.id}/${z}`));
    expect(missing).toEqual([]);
    // Ohne Zahlen gibt es auch keine großen
    expect(GR_GENERATORS.filter((g) => !g.sizes?.includes('big')).map((g) => g.id)).toEqual(['gr.unit-formula', 'gr.plausible-formula']);
  });

  it('Rechenwege, Proben und Aufgabenterme gehen auf', () => {
    const bad: string[] = [];
    let checked = 0;
    for (const { g, size } of all)
      for (let seed = 1; seed <= SEEDS; seed++) {
        const e = make(g, size, seed);
        const where = `${g.id}/${size}#${seed}`;
        if (e.size !== size) bad.push(`${where}: Größe fehlt`);
        if (e.choice) {
          const right = e.choice.options.filter((o) => o.correct);
          if (right.length !== 1 || new Set(e.choice.options.map((o) => o.text)).size !== e.choice.options.length || e.choice.options.length < 3) bad.push(`${where}: Auswahl`);
          checked += chains(`${e.choice.explanation} ${e.choice.options.map((o) => o.feedback).join(' ')}`, bad, where);
          continue;
        }
        const t = e.table!;
        const cells = t.cells.map((r) => r[0]!).map((c) => ('answer' in c ? c : undefined)!);
        const last = toNumber(cells.at(-1)!.answer);
        checked += chains(`${t.solution} ${t.hints!.join(' ')} ${e.proof ?? ''}`, bad, where);
        for (const c of cells) {
          const shown = String(Number(toNumber(c.answer).toFixed(6)));
          if (!plain(t.solution!).replaceAll('{', '').includes(shown)) bad.push(`${where}: Lösung nennt ${shown} nicht: ${t.solution}`);
          const seen: number[] = [];
          for (const x of c.mistakes ?? []) {
            const v = toNumber(x.value);
            if (!Number.isFinite(v) || close(v, toNumber(c.answer), c.tolerance ?? 0) || seen.includes(v)) bad.push(`${where}: falscher Wert ${v}`);
            seen.push(v);
          }
        }
        // Steht die ganze Rechnung schon im Aufgabentext, muss sie dasselbe ergeben
        const asked = formulas(e.instruction).filter((f) => /\\cdot|:|\^|-|\+/.test(f) && !f.includes('=') && value(f) !== undefined).at(-1);
        if (asked && cells.length === 1 && !/kostet|Filme|Zinsen|Jahr/.test(e.instruction) && !close(value(asked)!, last, cells[0]!.tolerance ?? 0)) bad.push(`${where}: ${asked} = ${value(asked)}, erwartet ${last}`);
        for (const text of [e.instruction, t.solution!, e.proof ?? '', ...t.hints!]) if (/NaN|undefined|Infinity|− −|\+ −|e\+/.test(text)) bad.push(`${where}: ${text}`);
      }
    expect([...new Set(bad)].slice(0, 25)).toEqual([]);
    expect(checked).toBeGreaterThan(4000);
  });

  it('große Aufgaben sind wirklich groß und verschieden', () => {
    const bad: string[] = [];
    for (const { g, size } of all) {
      const es = Array.from({ length: SEEDS }, (_, i) => make(g, size, i + 1));
      const kinds = new Set(es.map((e) => e.instruction + (e.choice?.options.map((o) => o.text).join() ?? ''))).size;
      if (kinds < 50) bad.push(`${g.id}/${size}: nur ${kinds} verschiedene`);
      const top = (e: ScratchpadExercise) => Math.max(...[...plain(e.instruction.replaceAll('\u00a0', '') + (e.choice?.options.map((o) => o.text).join(' ') ?? '')).replaceAll(',', '.').matchAll(/\d+(\.\d+)?/g)].map((x) => Number(x[0])), ...(e.table?.cells.flat().map((c) => ('answer' in c ? Math.abs(toNumber(c.answer)) : 0)) ?? []));
      const small = es.filter((e) => top(e) < (size === 'big' ? 100 : 10)).length;
      if (small > SEEDS * 0.05) bad.push(`${g.id}/${size}: ${small} zu klein`);
    }
    expect(bad).toEqual([]);
  });

  it('die Schätzfrage verrät nie das Ergebnis und hat genau eine passende Antwort', () => {
    let n = 0;
    for (const { g, size } of all)
      for (let seed = 1; seed <= 60; seed++) {
        const e = make(g, size, seed);
        if (!e.estimate) continue;
        n++;
        const last = toNumber((e.table!.cells.at(-1)![0] as { answer: { num: number; den: number } }).answer as never);
        const gap = (x: number) => Math.abs(Math.log10(x / last));
        expect(e.estimate.options).toHaveLength(3);
        expect(e.estimate.options).toContain(e.estimate.right);
        expect(e.estimate.options, `${g.id}#${seed}`).not.toContain(last);
        expect([...e.estimate.options].sort((a, b) => gap(a) - gap(b))[0], `${g.id}#${seed}: ${last}`).toBe(e.estimate.right);
        expect(gap(e.estimate.right)).toBeLessThan(0.35);
      }
    expect(n).toBeGreaterThan(900);
  });

  it('jede Hilfe wird in mindestens einer Aufgabe wirklich gebraucht', () => {
    const used = new Map<string, Set<string>>();
    for (const { g, size } of all)
      for (let seed = 1; seed <= 20; seed++) {
        const id = make(g, size, seed).help;
        expect(id, `${g.id}/${size}`).toBeDefined();
        expect(schemeById(id!), id).toBeDefined();
        for (const s of g.skills) used.set(id!, (used.get(id!) ?? new Set()).add(s));
      }
    // jede Hilfe, die zu einem Skill des Lernfelds gehört, kommt bei genau diesem Skill auch vor
    const gaps = registry.allSkills().filter((s) => s.moduleId === 'gr').flatMap((s) => [...used].filter(([id]) => schemeById(id)!.skills.includes(s.id) && !used.get(id)!.has(s.id)).map(([id]) => `${id} bei ${s.id}`));
    expect(gaps).toEqual([]);
  });
});
