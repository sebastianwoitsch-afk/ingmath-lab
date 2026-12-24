/**
 * Kurzschreibweise für Themenkarten. Rechenzeilen stehen als Text „LaTeX # Begründung # Rundung“:
 *   '2x=8 # −3'            → Zeile mit Randnotiz ('… # # 0.54': nur gerundeter Wert)
 *   'x=\frac{\ln 5}{3} # :3 # 0.54'  → zusätzlich „≈ 0,54“ (wird geprüft)
 *   '⇒ …' folgernd, '→ …' nicht prüfen (Auswahl, Probe).
 * Abschnitte werden automatisch nummeriert.
 */
import type { LawId, ModuleId, SkillId } from '../ids';
import { asLatex } from '../math/types';
import type { SheetBlock, SheetDomain, SheetNumber, SheetSection, SheetStep, TopicSheet } from './sheet';

type Lines = readonly string[];
type Block<K extends SheetBlock['kind']> = Extract<SheetBlock, { kind: K }>;

const split = (s: string): string[] => s.split(/ #(?= )/).map((x) => x.trim());

export function line(src: string): SheetStep {
  const rel = src.startsWith('⇒') ? 'implies' : src.startsWith('→') ? 'skip' : undefined;
  const [latex, why, approx] = split(rel ? src.slice(1).trim() : src);
  return { latex: asLatex(latex!), ...(why ? { why } : {}), ...(approx ? { approx } : {}), ...(rel ? { rel } : {}) };
}

export const num = (src: string): SheetNumber => {
  const [expr, value] = split(src);
  return [asLatex(expr!), value!];
};

export const p = (text: string): SheetBlock => ({ kind: 'p', text });
export const h = (text: string): SheetBlock => ({ kind: 'h', text });
export const ul = (...items: string[]): SheetBlock => ({ kind: 'list', items });
export const ol = (...items: string[]): SheetBlock => ({ kind: 'list', items, ordered: true });
export const tip = (text: string): SheetBlock => ({ kind: 'note', tone: 'tip', text });
export const warn = (text: string): SheetBlock => ({ kind: 'note', tone: 'warn', text });
export const table = (head: readonly string[], ...rows: (readonly string[])[]): SheetBlock => ({ kind: 'table', head, rows });

/** Formel nur zur Anzeige, optional mit Wissenskarte. */
export const show = (latex: string, law?: LawId): SheetBlock => ({ kind: 'formula', latex: asLatex(latex), ...(law ? { law } : {}) });
/** Formel, die als Identität nachgerechnet wird (`as` = lesbare Instanz). */
export const law = (latex: string, id: LawId | undefined, domain?: SheetDomain, as?: string): SheetBlock => ({
  kind: 'formula',
  latex: asLatex(latex),
  check: 'identity',
  ...(id ? { law: id } : {}),
  ...(domain ? { domain } : {}),
  ...(as ? { verifyAs: asLatex(as) } : {}),
});

export const steps = (title: string, lines: Lines, domain?: SheetDomain): SheetBlock => ({ kind: 'steps', title, steps: lines.map(line), ...(domain ? { domain } : {}) });
export const faded = (title: string, task: string, hide: number, lines: Lines, domain?: SheetDomain): SheetBlock => ({ kind: 'faded', title, task, hide, steps: lines.map(line), ...(domain ? { domain } : {}) });
/** `right` wird nachgerechnet, `rightShow` stattdessen angezeigt. */
export const wrong = (bad: string, instance: string, counter: string, right: string, domain?: SheetDomain, rightShow?: string): SheetBlock => ({
  kind: 'wrong',
  ...(rightShow ? { rightShow: asLatex(rightShow) } : {}),
  wrong: asLatex(bad),
  instance: asLatex(instance),
  counter,
  right: asLatex(right),
  ...(domain ? { domain } : {}),
});
export const analogy = (title: string, picture: string, map: Block<'analogy'>['map'], limit: string): SheetBlock => ({ kind: 'analogy', title, picture, map, limit });
/** Mini-Übung: [Frage, Lösung, Prüfgleichung (oder ''), Eingabe]. */
export const quiz = (...items: (readonly [q: string, answer: string, check: string, ask: string])[]): SheetBlock => ({
  kind: 'quiz',
  items: items.map(([q, answer, check, ask]) => ({ q, answer: asLatex(answer), ask, ...(check ? { check: asLatex(check) } : {}) })),
});
export const box = (...lines: string[]): SheetBlock => ({ kind: 'box', lines: lines.map(asLatex) });

export interface LifeInput {
  readonly icon: string;
  readonly title: string;
  readonly situation: string;
  readonly model: string;
  readonly formula?: string;
  /** Eine Rechnung oder mehrere mit Überschrift. */
  readonly calc: Lines | Readonly<Record<string, Lines>>;
  readonly domain?: SheetDomain;
  readonly result: string;
  readonly insight: string;
  readonly numbers?: Lines;
}
export function life({ calc, formula, numbers, ...rest }: LifeInput): SheetBlock {
  const parts = Array.isArray(calc) ? [{ steps: (calc as Lines).map(line) }] : Object.entries(calc as Record<string, Lines>).map(([title, l]) => ({ title, steps: l.map(line) }));
  return { kind: 'life', ...rest, calc: parts, ...(formula ? { formula: asLatex(formula) } : {}), ...(numbers ? { numbers: numbers.map(num) } : {}) };
}

export interface SectionInput {
  readonly id: string;
  readonly title: string;
  readonly blocks: readonly SheetBlock[];
  readonly forSkills?: readonly SkillId[];
}
export const sec = (id: string, title: string, blocks: readonly SheetBlock[], ...forSkills: SkillId[]): SectionInput => ({ id, title, blocks, ...(forSkills.length ? { forSkills } : {}) });

export interface SheetInput extends Omit<TopicSheet, 'sections' | 'facts' | 'numbers' | 'moduleId'> {
  readonly moduleId: ModuleId;
  readonly sections: readonly SectionInput[];
  readonly everyday: readonly SheetBlock[];
  readonly engineering?: readonly SheetBlock[];
  readonly practice: readonly SheetBlock[];
  readonly quiz: SheetBlock;
  readonly summary: readonly SheetBlock[];
  readonly facts?: Lines;
  readonly numbers?: Lines;
}

/** Setzt die Pflichtabschnitte (Alltag, Schritt für Schritt, Mini-Übung, Auf einen Blick) an und nummeriert. */
export function sheet({ sections, everyday, engineering, practice, quiz: q, summary, facts, numbers, ...rest }: SheetInput): TopicSheet {
  const all: SectionInput[] = [
    ...sections,
    sec('life', engineering ? 'Im Alltag und in der Technik' : 'Im Alltag', [p('Zum Aufklappen, vom Leichten zum Schweren.'), h('Aus dem Alltag'), ...everyday, ...(engineering ? [h('Aus der Technik'), ...engineering] : [])]),
    sec('faded', 'Schritt für Schritt selbst', [p('Rechne die fehlenden Zeilen erst auf Papier, dann decke sie auf. Von Beispiel zu Beispiel fehlt mehr.'), ...practice]),
    sec('quiz', 'Mini-Übung', [q]),
    sec('summary', 'Auf einen Blick', summary),
  ];
  return {
    ...rest,
    sections: all.map((s, i): SheetSection => ({ ...s, title: `${i + 1}. ${s.title}` })),
    ...(facts ? { facts: facts.map(asLatex) } : {}),
    ...(numbers ? { numbers: numbers.map(num) } : {}),
  };
}
