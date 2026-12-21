/**
 * Maschinelle Prüfung der Wissensschicht – damit kein Tippfehler in der
 * Formelsammlung gelernt wird:
 *  - Aussage: linke ≡ rechte Seite auf dem Gültigkeitsbereich
 *  - Bedingung nötig: außerhalb (counterDomain) NICHT uneingeschränkt gleich
 *  - Herleitung: jeder Schritt ≡ Vorschritt; bei 'algebraic' auch Start ≡ links, Ende ≡ rechts
 */
import { parseLatex, parseProbExpr, parseRvExpr } from '../cas/adapter/latex-parser';
import { atomsOf, rvValues } from '../cas/prob/event-expr';
import * as Q from '../math/rational';
import { probability, randomSpace } from '../cas/prob/space';
import { evaluate, valuesEqual } from '../math/evaluate';
import { numR, substitute, variables } from '../math/ast';
import { checkEquivalence } from '../cas/equivalence';
import { findCounterexample } from '../cas/counterexample/counterexample';
import type { BugPattern, Counterexample } from '../cas/types';
import { isOp } from '../math/ast';
import type { DomainSpec, ExprNode } from '../math/types';
import type { Law } from './types';

export interface LawIssue {
  readonly lawId: string;
  readonly message: string;
}

export function splitEquation(latex: string): readonly [ExprNode, ExprNode] | undefined {
  try {
    const ast = parseLatex(latex);
    return isOp(ast, 'Equal') ? [ast.args[0]!, ast.args[1]!] : undefined;
  } catch {
    return undefined;
  }
}

/** Aussage „P \\iff Q“ bzw. „P \\implies Q“ an der obersten Ebene trennen. */
export function splitLogical(latex: string, sep: '\\iff' | '\\implies'): readonly [ExprNode, ExprNode] | undefined {
  let depth = 0;
  for (let i = 0; i < latex.length; i++) {
    const c = latex[i];
    if (c === '{' || c === '(') depth++;
    else if (c === '}' || c === ')') depth--;
    else if (depth === 0 && latex.startsWith(sep, i) && !/[a-zA-Z]/.test(latex[i + sep.length] ?? '')) {
      try {
        return [parseLatex(latex.slice(0, i)), parseLatex(latex.slice(i + sep.length))];
      } catch {
        return undefined;
      }
    }
  }
  return undefined;
}

/** Die beiden Seiten, die geprüft werden (aus verifyAs, sonst aus der Aussage). */
export function lawSides(law: Law, useInstance = true): readonly [ExprNode, ExprNode] | undefined {
  const src = (useInstance ? law.verifyAs : undefined) ?? law.statement;
  if (law.check === 'identity' || law.check === 'probability') return splitEquation(src);
  if (law.check === 'equivalence') return splitLogical(src, '\\iff');
  if (law.check === 'implication') return splitLogical(src, '\\implies');
  return undefined;
}

const sameTerms = (a: ExprNode, b: ExprNode, domain: DomainSpec): boolean => {
  const r = checkEquivalence(a, b, { domain, samples: 30 }).relation;
  return r === 'equivalent';
};

/**
 * Gilt a = b in 30 zufälligen endlichen W-Räumen? Alle Symbole müssen
 * Wahrscheinlichkeiten P(…) sein; bedingte mit P(Bedingung) = 0 werden übersprungen.
 */
export function holdsInRandomSpaces(a: ExprNode, b: ExprNode, trials = 30): boolean {
  const names = [...new Set([...variables(a), ...variables(b)])];
  // Zufallsgrößen: P(X\le 2), E(X), V(X) über einer zufälligen Verteilung auf 0 … 5
  const rvNames = names.filter((n) => parseRvExpr(n) || /^[EV]\([XYZ]\)$/.test(n));
  if (rvNames.length) return rvNames.length === names.length && holdsForRandomDistributions(a, b, rvNames, trials);
  const exprs = names.map((n) => [n, parseProbExpr(n)] as const);
  if (exprs.some(([, p]) => !p)) return false;
  const atoms = [...new Set(exprs.flatMap(([, p]) => [...atomsOf(p!.event), ...(p!.given ? atomsOf(p!.given) : [])]))].filter((x) => !x.startsWith('\\'));
  let seed = 12345;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  let checked = 0;
  for (let t = 0; t < trials * 3 && checked < trials; t++) {
    const space = randomSpace(atoms, next);
    const env: Record<string, ExprNode> = {};
    let ok = true;
    for (const [n, p] of exprs) {
      const v = probability(space, p!);
      if (!v) ok = false;
      else env[n] = numR(v);
    }
    if (!ok) continue;
    const va = evaluate(substitute(a, env), {});
    const vb = evaluate(substitute(b, env), {});
    if (!va || !vb) continue; // z. B. Division durch P(A) = 0: außerhalb des Gültigkeitsbereichs
    if (!valuesEqual(va, vb)) return false;
    checked++;
  }
  return checked > 0;
}

function holdsForRandomDistributions(a: ExprNode, b: ExprNode, names: readonly string[], trials: number): boolean {
  let seed = 4242;
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let t = 0; t < trials; t++) {
    const raw = Array.from({ length: 6 }, () => 1 + Math.floor(next() * 9));
    const total = raw.reduce((x, y) => x + y, 0);
    const p = raw.map((r) => Q.rat(r, total));
    const mean = p.reduce((s, pk, k) => Q.add(s, Q.mul(Q.rat(k), pk)), Q.ZERO);
    const env: Record<string, ExprNode> = {};
    for (const n of names) {
      if (n.startsWith('E(')) env[n] = numR(mean);
      else if (n.startsWith('V(')) env[n] = numR(p.reduce((s, pk, k) => Q.add(s, Q.mul(Q.powInt(Q.sub(Q.rat(k), mean), 2)!, pk)), Q.ZERO));
      else env[n] = numR(rvValues(parseRvExpr(n)!, 5).reduce((s, k) => Q.add(s, p[k]!), Q.ZERO));
    }
    const va = evaluate(substitute(a, env), {});
    const vb = evaluate(substitute(b, env), {});
    if (!va || !vb || !valuesEqual(va, vb)) return false;
  }
  return true;
}

export function verifyLaw(law: Law): LawIssue[] {
  const issues: LawIssue[] = [];
  const same = (a: ExprNode, b: ExprNode, domain: DomainSpec): boolean =>
    law.check === 'probability' && variables(a).size + variables(b).size > 0 ? holdsInRandomSpaces(a, b) : sameTerms(a, b, domain);
  const add = (message: string) => issues.push({ lawId: law.id, message });

  if (law.howTo.length === 0) add('Kein „Wie“');
  if (law.mnemonics.length === 0) add('Keine Eselsbrücke');
  if (law.pitfalls.length + (law.mistakes?.length ?? 0) === 0) add('Kein typischer Fehler');
  if (!law.derivation && law.kind !== 'definition') add('Kein „Warum“');

  if (law.kind === 'shortcut' && !law.replaces) add('Abkürzung ohne „Ersetzt“');
  if (law.replaces) {
    const { shortWay, longWay } = law.replaces;
    if (shortWay.length === 0 || longWay.length === 0) add('Abkürzung: kurzer oder langer Weg fehlt');
    else if (shortWay.at(-1)!.replace(/\s+/g, '') !== longWay.at(-1)!.replace(/\s+/g, '')) {
      try {
        const a = parseLatex(shortWay.at(-1)!);
        const b = parseLatex(longWay.at(-1)!);
        const names = [...new Set([...variables(a), ...variables(b)])];
        const domain: DomainSpec = { variables: names.map((name) => ({ name, set: 'R' as const, role: 'unknown' as const })) };
        if (checkEquivalence(a, b, { domain, samples: 30 }).relation !== 'equivalent') add('Abkürzung: kurzer und langer Weg enden nicht beim selben Ergebnis');
      } catch {
        add('Abkürzung: Ergebniszeile nicht lesbar');
      }
    }
  }

  const sides = lawSides(law);
  if (law.check !== 'none') {
    if (!sides) add(`Aussage nicht lesbar: ${law.verifyAs ?? law.statement}`);
    else if (law.check === 'implication') {
      const r = checkEquivalence(sides[0], sides[1], { domain: law.conditions, samples: 30 }).relation;
      if (r !== 'implied') add(`Folgerung gilt nicht wie behauptet (Ergebnis: ${r})`);
    } else if (law.check === 'probability') {
      if (!holdsInRandomSpaces(sides[0], sides[1])) add('Aussage gilt nicht in allen Wahrscheinlichkeitsräumen');
    } else {
      if (!same(sides[0], sides[1], law.conditions)) add('Aussage gilt auf dem Gültigkeitsbereich nicht');
      if (law.counterDomain) {
        const r = checkEquivalence(sides[0], sides[1], { domain: law.counterDomain, samples: 30 }).relation;
        if (r === 'equivalent') add('Bedingung scheint unnötig: auch außerhalb uneingeschränkt gleich');
      }
    }
  }

  const steps = law.derivation?.steps ?? [];
  const asts: ExprNode[] = [];
  steps.forEach((s, i) => {
    try {
      asts.push(parseLatex(s.latex));
    } catch {
      add(`Herleitungsschritt ${i + 1} nicht lesbar: ${s.latex}`);
    }
  });
  if (asts.length === steps.length) {
    for (let i = 1; i < asts.length; i++) {
      if (!same(asts[i - 1]!, asts[i]!, law.conditions)) add(`Herleitungsschritt ${i + 1} folgt nicht aus Schritt ${i}`);
    }
    const shown = lawSides(law, false);
    if (law.derivation?.kind === 'algebraic' && shown && asts.length > 0) {
      if (!same(asts[0]!, shown[0], law.conditions)) add('Herleitung beginnt nicht bei der linken Seite');
      if (!same(asts.at(-1)!, shown[1], law.conditions)) add('Herleitung endet nicht bei der rechten Seite');
    }
  }
  return issues;
}

/** Zahlen-Gegenbeweis zur „falschen Regel im Kopf“ eines Fehlermusters. */
export function counterexampleForPattern(pattern: BugPattern): Counterexample | undefined {
  const sides = splitEquation(pattern.wrongLaw);
  return sides ? findCounterexample(sides[0], sides[1], { variables: [] }) : undefined;
}

/** Kann der Herleitungsmodus für dieses Gesetz angeboten werden? */
export const isDerivable = (law: Law): boolean => law.check === 'identity' && law.derivation?.kind === 'algebraic';
