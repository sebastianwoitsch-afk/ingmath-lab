import { describe, expect, it } from 'vitest';
import type { Exercise, TrainingMode } from '@core/learning/types';
import type { KeypadSpec } from '@core/plugin/keypad';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { parseAsk } from '@core/knowledge/sheet-answer';
import { variables } from '@core/math/ast';
import { allSheets } from '../../app/services/sheets';
import { registry } from '../../app/registry';
import { exerciseFromPlan } from '../../app/services/exercises';
import { exerciseVariables } from '../session/types';
import { withVariablePage } from './Keypad';

const SAME: Readonly<Record<string, string>> = { '\\leq': '\\le', '\\geq': '\\ge', '\\lt': '<', '\\gt': '>', '\\neq': '\\ne', '\\times': '\\cdot', '\\dfrac': '\\frac', '\\tfrac': '\\frac', '\\vee': '\\lor', '\\wedge': '\\land', '\\varnothing': '\\emptyset', '\\lvert': '|', '\\rvert': '|', '\\vert': '|', '\\dbinom': '\\binom' };
const LAYOUT = new Set(['\\left', '\\right', '\\middle', '\\quad', '\\qquad', '\\displaystyle', '\\iff', '\\implies', '\\limits']);

/** Zeichen, die man zum Eintippen einer Zeile braucht: Befehle, Vergleichs- und Mengenzeichen, Ziffern, Variablen. */
export function tokens(latex: string): string[] {
  const s = latex.replace(/\\(text|mathrm|operatorname)\{([^}]*)\}/g, (_, _c, w: string) => (/^(ln|lg|log|sin|cos|tan|arcsin|arccos|arctan|sinh|cosh|tanh)$/.test(w) ? `\\${w} ` : ' ')).replace(/\{,\}/g, '‚');
  const out = s.match(/\\sqrt\[|\\mathbb\{R\}|\\[a-zA-Z]+|\\[{}%]|[a-zA-Z0-9<>=|!;[\]+\-^_‚(]/g) ?? [];
  return out.map((t) => SAME[t] ?? t).filter((t) => !LAYOUT.has(t));
}

function typable(spec: KeypadSpec, variables: readonly string[]): ReadonlySet<string> {
  const set = new Set<string>();
  for (const p of withVariablePage(spec, variables).pages)
    for (const s of p.rows.flat()) {
      if ('action' in s) {
        if (s.action.type === 'insert') for (const t of tokens(s.action.latex.replace(/#[@0?]/g, ' '))) set.add(t);
      } else if (s.slot === 'exercise-variable') for (const t of tokens(variables[s.index] ?? ['x', 'a', 'b'][s.index] ?? 'x')) set.add(t);
    }
  return set;
}

/** Was die Aufgabe als Eingabe verlangt. */
function needed(ex: Exercise): readonly string[] {
  switch (ex.mode) {
    case 'blitz':
      return [];
    case 'bug-hunt':
      return [ex.correctedLine.latex];
    case 'gap-fill':
      return ex.gaps.map((i) => ex.lines[i]!.latex);
    case 'scratchpad':
      if (ex.choice) return [];
      if (ex.table) return ex.table.cells.flat().flatMap((c) => ('answerLatex' in c ? [c.answerLatex] : []));
  }
  return ex.reference.map((r) => r.term.latex);
}

describe('Tastatur: alles Geforderte lässt sich eintippen', () => {
  it('jedes Zeichen in Lösungszeilen und Tabellen hat auf der Tastatur des Bereichs eine Taste', () => {
    const gaps = new Map<string, Set<string>>();
    for (const s of registry.allSkills())
      for (const g of registry.generatorsFor(s.id))
        for (const mode of g.modes.filter((m) => m !== 'blitz') as TrainingMode[])
          for (const difficulty of g.difficulties)
            for (let seed = 1; seed <= 4; seed++) {
              const ex = exerciseFromPlan({ skillId: s.id, generatorId: g.id, mode, difficulty, reason: 'practice' } as never, seed * 101);
              const plugin = registry.module((ex.mode === 'scratchpad' && ex.guide?.kit) || ex.moduleId)!;
              const table = ex.mode === 'scratchpad' ? ex.table : undefined;
              const lines = needed(ex);
              const can = typable(plugin.keypad, table ? [] : exerciseVariables(ex));
              for (const l of lines) for (const t of tokens(l)) if (!can.has(t)) {
                const key = `${plugin.manifest.id}: ${t}`;
                gaps.set(key, (gaps.get(key) ?? new Set()).add(`${g.id}/${mode}  ${l}`));
              }
            }
    expect([...gaps].map(([k, v]) => `${k}  (${v.size}×, z. B. ${[...v].slice(0, 2).join(' ‖ ')})`)).toEqual([]);
  }, 120_000);

  it('Mini-Übungen der Themenkarten: jede Antwort lässt sich eintippen', () => {
    const missing: string[] = [];
    for (const sheet of allSheets())
      for (const b of sheet.sections.flatMap((x) => x.blocks))
        if (b.kind === 'quiz')
          for (const q of b.items) {
            const ask = parseAsk(q.ask!);
            if (ask.kind !== 'value') continue;
            const names = [...new Set(ask.parts.flatMap((p) => (ask.base ? [] : [...variables(parseLatex(p.want))])))].sort();
            const can = typable(registry.module(sheet.moduleId)!.keypad, names);
            for (const p of ask.parts) for (const t of tokens(p.want)) if (!can.has(t)) missing.push(`${sheet.id}: ${t} in ${p.want}`);
          }
    expect(missing).toEqual([]);
  });
});
