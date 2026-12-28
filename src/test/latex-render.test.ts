/**
 * Jede Formel, die die App anzeigt, muss MathLive kennen. Unbekannte Befehle
 * (z. B. \dots) erscheinen sonst als roter Rohtext mit Backslash.
 */
import { describe, expect, it } from 'vitest';
import { convertLatexToMarkup } from 'mathlive';
import { CORE_BUG_PATTERNS, CORE_SET_PATTERNS, CORE_VALUE_PATTERNS } from '@core/cas/bugs/library';
import { negatedLaw } from '@core/cas/verdict';
import { createRng } from '@core/learning/generator/rng';
import type { DifficultyLevel } from '@core/learning/types';
import { isKeySpec } from '@core/plugin/keypad';
import { registry } from '../app/registry';

/** Alle Bereiche, auch künftige. */
const MODULES = registry.modules();
const broken = (latex: string) => convertLatexToMarkup(latex).includes('ML__error');

describe('Alle angezeigten Formeln sind darstellbar', () => {
  it('Wissenskarten: Aussagen und Herleitungsschritte', () => {
    const bad = MODULES.flatMap((m) => m.laws ?? []).flatMap((l) => [l.statement, ...(l.derivation?.steps.map((s) => s.latex) ?? [])].filter(broken).map((x) => `${l.code}: ${x}`));
    expect(bad).toEqual([]);
  });

  it('Fehlermuster: falsche und richtige Regel (auch durchgestrichen)', () => {
    const pats = [...CORE_BUG_PATTERNS, ...CORE_SET_PATTERNS, ...CORE_VALUE_PATTERNS, ...MODULES.flatMap((m) => m.bugPatterns)];
    const bad = pats.flatMap((p) => [p.wrongLaw, p.correctLaw, negatedLaw(p.wrongLaw)].filter(broken).map((x) => `${p.id}: ${x}`));
    expect(bad).toEqual([]);
  });

  it('Regeln, Keypad-Beschriftungen und Zielstrukturen', () => {
    const bad: string[] = [];
    for (const m of MODULES) {
      for (const r of m.rules) if (broken(r.law)) bad.push(`${r.id}: ${r.law}`);
      for (const p of m.keypad.pages) for (const k of p.rows.flat()) if (isKeySpec(k) && k.labelIsLatex && broken(k.label)) bad.push(`${k.id}: ${k.label}`);
      for (const g of m.generators.filter((g) => g.modes.includes('target-challenge'))) {
        for (const d of g.difficulties) {
          const ex = g.generate({ rng: createRng(d * 31), mode: 'target-challenge', difficulty: d as DifficultyLevel, policy: g.policy?.(d as DifficultyLevel) ?? m.numberPolicy(d as DifficultyLevel) });
          if (ex.mode === 'target-challenge' && broken(ex.targetShape)) bad.push(`${g.id}: ${ex.targetShape}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it('Sachaufgaben: Formeln im Aufgabentext und Referenzwege', () => {
    const bad: string[] = [];
    for (const m of MODULES) {
      for (const g of m.generators.filter((g) => g.modes.includes('scratchpad'))) {
        for (const d of g.difficulties) {
          const ex = g.generate({ rng: createRng(d * 97 + 5), mode: 'scratchpad', difficulty: d as DifficultyLevel, policy: g.policy?.(d as DifficultyLevel) ?? m.numberPolicy(d as DifficultyLevel) });
          if (ex.mode !== 'scratchpad') continue;
          const c = ex.choice;
          const cells = ex.table?.cells.flat().flatMap((x) => ('answer' in x ? (x.mistakes ?? []).map((k) => k.text) : [])) ?? [];
          const said = [ex.instruction, ex.next ?? '', ex.table?.solution ?? '', ...(ex.table?.hints ?? []), ...cells, ...(c ? [c.question ?? '', c.explanation, ...c.options.flatMap((o) => [o.text, o.feedback])] : [])].join(' ');
          const inline = [...said.matchAll(/\\\((.+?)\\\)/g)].map((x) => x[1]!);
          for (const l of [...inline, ex.start.latex, ...ex.reference.map((r) => r.term.latex)]) if (broken(l)) bad.push(`${g.id}: ${l}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });
});
