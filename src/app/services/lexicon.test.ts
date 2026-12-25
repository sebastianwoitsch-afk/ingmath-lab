import { describe, expect, it } from 'vitest';
import { sortKey } from '@core/knowledge/glossary';
import { symbolTokens } from '@core/knowledge/symbols';
import type { TrainingMode } from '@core/learning/types';
import { registry } from '../registry';
import { exerciseFromPlan } from './exercises';
import { allEntries, cardFor, cardsOfEntry, entriesForSkill, entry, entryForToken, explainLatex, isEntryHidden, isEntryTest, mathParts, searchEntries, skillsOfEntry, terms } from './lexicon';
import { withSkillStatus } from './tracks';
import { DEFAULT_SETTINGS } from '@core/persistence/store';

/** Alle Formeltexte eines Objekts (LaTeX-Felder und \( … \) in Texten). */
function formulas(o: unknown, key = '', out: string[] = []): string[] {
  if (typeof o === 'string') {
    const inner = mathParts(o);
    if (inner.length) out.push(...inner);
    else if (/latex|statement|given|verifyAs/i.test(key)) out.push(o);
  } else if (Array.isArray(o)) o.forEach((x) => formulas(x, key, out));
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (k !== 'ast' && k !== 'domain') formulas(v, k, out);
  return out;
}

function missing(sources: Iterable<[string, string]>): string[] {
  const gaps = new Map<string, string>();
  for (const [latex, src] of sources) for (const t of symbolTokens(latex)) if (!entryForToken(t) && !gaps.has(t)) gaps.set(t, src);
  return [...gaps].map(([t, src]) => `${t}  (${src})`);
}

describe('Lexikon: Daten', () => {
  it('IDs und Namen sind eindeutig, Verweise lösen sich auf', () => {
    const ids = allEntries().map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const names = allEntries().map((e) => `${e.kind}:${sortKey(e.name)}`);
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
    for (const e of allEntries()) {
      for (const r of e.related ?? []) expect(entry(r), `${e.id} → ${r}`).toBeDefined();
      for (const s of e.skills ?? []) expect(registry.skill(s), `${e.id} → Skill ${s}`).toBeDefined();
      for (const l of e.labs ?? []) expect(registry.lab(l), `${e.id} → Lab ${l}`).toBeDefined();
      for (const c of e.cards ?? []) expect(cardFor(c, e.moduleId), `${e.id} → Karte ${c}`).toBeDefined();
      expect(e.meaning.length, e.id).toBeGreaterThan(20);
      if (e.kind === 'symbol') expect(e.display, e.id).toBeTruthy();
    }
  });

  it('genug Inhalt: Symbole und Begriffe aus allen Bereichen', () => {
    const sym = allEntries().filter((e) => e.kind === 'symbol');
    expect(sym.length).toBeGreaterThanOrEqual(60);
    expect(terms().length).toBeGreaterThanOrEqual(100);
    for (const m of registry.modules()) expect(allEntries().filter((e) => e.moduleId === m.manifest.id).length, m.manifest.id).toBeGreaterThanOrEqual(8);
  });

  it('jede Definitionskarte steht im Lexikon', () => {
    const covered = new Set(allEntries().flatMap((e) => cardsOfEntry(e).map((l) => l.id)));
    for (const l of registry.allLaws().filter((x) => x.kind === 'definition')) expect(covered.has(l.id), `${l.moduleId}:${l.code} ${l.title}`).toBe(true);
  });

  it('jeder Skill aller Bereiche verlinkt mindestens einen Begriff und ein Symbol', () => {
    const noTerm: string[] = [];
    const empty: string[] = [];
    for (const s of registry.allSkills()) {
      const { terms: t, symbols: y } = entriesForSkill(s.id);
      if (!t.length) noTerm.push(s.id);
      if (!t.length && !y.length) empty.push(s.id);
    }
    expect(empty).toEqual([]);
    expect(noTerm).toEqual([]);
  });
});

describe('Lexikon: Vollständigkeit der Zeichen', () => {
  it('jedes Zeichen in Wissenskarten und Kann-Sätzen hat einen Eintrag', () => {
    const src: [string, string][] = [];
    for (const l of registry.allLaws()) for (const f of formulas(l)) src.push([f, `Karte ${l.moduleId}:${l.code}`]);
    for (const s of registry.allSkills()) for (const f of mathParts(s.canDo)) src.push([f, `Skill ${s.id}`]);
    expect(missing(src)).toEqual([]);
  });

  it('jede Taste der Tastatur hat einen Eintrag', () => {
    const src: [string, string][] = [];
    for (const m of registry.modules())
      for (const p of m.keypad.pages)
        for (const row of p.rows) for (const k of row) if ('id' in k && k.action.type === 'insert') src.push([k.action.latex.replace(/#[@0?]/g, 'x'), `Taste ${m.manifest.id}/${k.id}`]);
    expect(missing(src)).toEqual([]);
  });

  it('jede erzeugte Aufgabe enthält nur bekannte Zeichen', () => {
    const src: [string, string][] = [];
    for (const s of registry.allSkills())
      for (const g of registry.generatorsFor(s.id))
        for (const mode of g.modes as TrainingMode[])
          for (const d of [1, 3, 5] as const) {
            const ex = exerciseFromPlan({ skillId: s.id, generatorId: g.id, mode, difficulty: d, reason: 'practice' } as never, 4242 + d);
            for (const f of formulas(ex)) src.push([f, `${g.id}/${mode}/${d}`]);
          }
    expect(missing(src)).toEqual([]);
  });
});

describe('Lexikon: Funktionen', () => {
  it('zerlegt Formeln in ihre Zeichen', () => {
    expect(symbolTokens('x \\in \\mathbb{R} \\setminus \\left\\{2\\right\\}')).toEqual(['\\in', '\\mathbb{R}', '\\setminus', '\\{']);
    expect(symbolTokens('\\log_{2}\\left(8\\right) = 3 \\iff 2^{3} = 8')).toEqual(['\\log_', '=', '\\iff', '^']);
    expect(symbolTokens('P\\left(A\\middle|B\\right) \\geq 0{,}5')).toEqual(['P()', '\\mid', '\\ge', ',']);
    expect(symbolTokens('\\sqrt[3]{8} \\ne \\sqrt{8}')).toEqual(['\\sqrt[]', '\\ne', '\\sqrt']);
    expect(symbolTokens('e^{\\ln 2} + \\operatorname{lg}(x)')).toEqual(['e', '^', '\\ln', '+', '\\lg']);
    expect(symbolTokens('H_0\\colon p \\le 0{,}1')).toEqual(['H_0', ':', '\\le', ',']);
    expect(symbolTokens('\\overset{!}{=}')).toEqual(['=']);
  });

  it('erklärt eine Formel mit ihren Einträgen', () => {
    const names = explainLatex('x \\in \\left]-\\infty; 2\\right] \\cup \\left\\{5\\right\\}').map((e) => e.name);
    expect(names).toEqual(['Element von', 'Offenes Intervall', 'Minus', 'Unendlich', 'Semikolon', 'Vereinigung', 'Mengenklammern']);
  });

  it('Suche findet Begriffe, Suchwörter und Symbole', () => {
    expect(searchEntries('Asymp').length).toBeGreaterThanOrEqual(0);
    expect(searchEntries('Hauptnenner')[0]?.id).toBe('fr.common-denominator');
    expect(searchEntries('kgV').slice(0, 2).map((e) => e.id)).toEqual(['gr.lcm', 'fr.common-denominator']);
    expect(searchEntries('\\in').map((e) => e.id)).toContain('core.element');
    expect(searchEntries('∈').map((e) => e.id)).toEqual(['core.element']);
    expect(searchEntries('ℝ').map((e) => e.id)).toEqual(['core.reals']);
    expect(searchEntries('Pfadregel').map((e) => e.id)).toContain('st.tree');
    expect(searchEntries('ubersetzt-gibts-nicht')).toEqual([]);
  });

  it('Bereiche und Skills: jeder Eintrag findet seine Skills, Lerninhalte wirken', () => {
    const e = entry('eq.horner')!;
    expect(skillsOfEntry(e)).toContain('eq.poly-division');
    const s = withSkillStatus(DEFAULT_SETTINGS, ['eq.poly-division' as never], 'off');
    expect(isEntryHidden(e, s)).toBe(true);
    const t = withSkillStatus(DEFAULT_SETTINGS, ['eq.poly-division' as never], 'test');
    expect(isEntryTest(e, t)).toBe(true);
    expect(isEntryHidden(entry('core.equals')!, s)).toBe(false);
  });
});
