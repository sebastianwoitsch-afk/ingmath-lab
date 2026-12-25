/** p28: n-te Wurzel eintippen und Tipps, wenn die Unbekannte rechts steht (1000 = x³). */
import { describe, expect, it } from 'vitest';
import { hintFor } from '@core/cas/hints/hints';
import { isKeySpec, type KeypadSpec } from '@core/plugin/keypad';
import { toLatex } from '@core/math/latex';
import { asLatex, type ExprNode } from '@core/math/types';
import { adapter, engine, lookupTargetForm, registry } from './registry';
import { exerciseFromPlan } from './services/exercises';

const T = (s: string) => {
  const p = adapter.parse(asLatex(s));
  if (!p.ok) throw new Error(`nicht lesbar: ${s}`);
  return p.term;
};
const keys = (spec: KeypadSpec) => spec.pages.flatMap((p) => p.rows.flat()).filter(isKeySpec);
const inserts = (spec: KeypadSpec): string[] => keys(spec).flatMap((s) => [s.action, ...(s.longPress ? [s.longPress.action] : [])].flatMap((a) => (a.type === 'insert' ? [a.latex] : [])));

describe('Tastatur', () => {
  it('wo es eine Wurzeltaste gibt, gibt es auch die n-te Wurzel: lange drücken auf √', () => {
    for (const m of registry.modules())
      for (const s of keys(m.keypad)) if (s.action.type === 'insert' && s.action.latex === '\\sqrt{#0}') expect(s.longPress, `${m.manifest.id} ${s.id}`).toEqual({ action: { type: 'insert', latex: '\\sqrt[#?]{#0}' }, label: 'ⁿ√' });
  });
  it('bei Gleichungen und Potenzen hat die n-te Wurzel zusätzlich eine eigene Taste', () => {
    for (const id of ['eq', 'pr']) expect(inserts(registry.module(id as never)!.keypad)).toContain('\\sqrt[#?]{#0}');
  });
  it('Gleichungen: Was man zum Umkehren braucht, liegt auf der Tastatur', () => {
    const missing = new Set<string>();
    for (const s of registry.allSkills())
      for (const g of registry.generatorsFor(s.id)) {
        if (!g.modes.includes('scratchpad')) continue;
        for (const d of g.difficulties)
          for (let i = 1; i <= 4; i++) {
            const e = exerciseFromPlan({ skillId: s.id, generatorId: g.id, mode: 'scratchpad', difficulty: d, reason: 'practice' } as never, i * 71) as any;
            if (e.table || e.choice || e.start?.ast.op !== 'Equal') continue;
            const kit = e.guide?.kit ?? e.moduleId;
            const has = (part: string) => inserts(registry.module(kit)!.keypad).some((x) => x.includes(part));
            const need = (part: string) => !has(part) && missing.add(`${kit}: ${part} (${g.id}  ${e.start.latex})`);
            const vary = (n: ExprNode): boolean => [...walkAll(n)].some((x) => x.kind === 'sym' && x.name !== 'e');
            for (const n of walkAll(e.start.ast)) {
              if (n.kind !== 'op') continue;
              const [a, b] = n.args as [ExprNode, ExprNode];
              if (n.op === 'Power' && vary(a) && b.kind === 'num' && b.value.den === 1 && b.value.num >= 3) need('\\sqrt[');
              if (n.op === 'Power' && vary(b)) (a.kind === 'num' ? ['\\ln', '\\log_'] : ['\\ln']).forEach(need);
              if (n.op === 'Abs') need('|');
              if (n.op === 'Sin') need('\\arcsin');
              if (n.op === 'Cos') need('\\arccos');
              if (n.op === 'Tan') need('\\arctan');
            }
          }
      }
    expect([...missing].slice(0, 12)).toEqual([]);
  }, 120_000);
});

function* walkAll(n: ExprNode): Generator<ExprNode> {
  yield n;
  if (n.kind === 'op') for (const a of n.args) yield* walkAll(a);
}

describe('Tipps, wenn die Unbekannte rechts steht', () => {
  it('jede Gleichung lässt sich auch mit vertauschten Seiten bis zum Ziel führen', () => {
    const stuck: string[] = [];
    let n = 0;
    for (const s of registry.allSkills())
      for (const g of registry.generatorsFor(s.id)) {
        if (!g.modes.includes('scratchpad')) continue;
        for (const d of g.difficulties)
          for (let i = 1; i <= 5; i++) {
            const e = exerciseFromPlan({ skillId: s.id, generatorId: g.id, mode: 'scratchpad', difficulty: d, reason: 'practice' } as never, i * 131 + d) as any;
            if (e.table || e.choice || e.start?.ast.op !== 'Equal') continue;
            n++;
            const rules = g.strategyFor?.(e.domain) ?? g.strategy;
            const [l, r] = e.start.ast.args;
            let last = T(toLatex({ ...e.start.ast, args: [r, l] }));
            const path = [last.latex as string];
            let done = false;
            for (let k = 0; k < 20 && !done; k++) {
              const h = hintFor({ current: last.ast, level: 3, rules, targetForms: e.targetForms, lookup: lookupTargetForm });
              if (h.level !== 3) break;
              const next = (h as { nextStep: { latex: string } }).nextStep.latex;
              const ev = engine.evaluateStep({ previous: last, current: asLatex(next), lineIndex: k + 1, domain: e.domain, targetForms: e.targetForms, bugPatterns: [], rules: [], origin: e.start });
              if (!['equivalent', 'equivalent-restricted', 'implied', 'lost-solutions'].includes(ev.verdict)) {
                path.push(`✗ ${next} ${ev.verdict}`);
                break;
              }
              path.push(next);
              done = ev.targetForm.satisfied;
              last = T(next);
            }
            if (!done) stuck.push(`${g.id} S${d}: ${path.join(' ⟶ ')}`);
          }
      }
    expect(n).toBeGreaterThan(300);
    expect(stuck.slice(0, 15)).toEqual([]);
  }, 200_000);

  it('1000 = x³: alle drei Stufen helfen, und die Zeile mit der dritten Wurzel zählt', () => {
    const g = registry.generatorsFor(registry.allSkills().find((s) => s.title.includes('Potenzen und Wachstum'))!.id).find((x) => x.id === 'pr.word-growth')!;
    let e: any;
    for (let i = 1; i < 200 && !e; i++) {
      const x = exerciseFromPlan({ skillId: 'pr.word-growth', generatorId: g.id, mode: 'scratchpad', difficulty: 1, reason: 'practice' } as never, i) as any;
      if (/x\^\{3\}/.test(x.start.latex)) e = x;
    }
    const rules = g.strategyFor?.(e.domain) ?? g.strategy;
    const tip = (level: 1 | 2 | 3) => hintFor({ current: T('1000=x^3').ast, level, rules, targetForms: e.targetForms, lookup: lookupTargetForm });
    expect(tip(1).text).toContain('Dritte Wurzel ziehen');
    expect(tip(2).text).toContain('1000=x^{3}');
    expect((tip(3) as { nextStep: { latex: string } }).nextStep.latex).toBe('x=10');
    for (const line of [String.raw`x=\sqrt[3]{1000}`, String.raw`\sqrt[3]{1000}=x`]) {
      const ev = engine.evaluateStep({ previous: T('1000=x^3'), current: asLatex(line), lineIndex: 1, domain: e.domain, targetForms: e.targetForms, bugPatterns: [], rules: [] });
      expect(ev.verdict).toBe('equivalent');
      expect(ev.targetForm.satisfied).toBe(true);
    }
  });
});
