/**
 * Bausteine für Stochastik-Generatoren. Eine Aufgabe ist eine Sachsituation mit
 * gebundenen Größen: Die gesuchte Größe (z. B. P(E)) hat ein Modell, aus dem der
 * Referenzweg entsteht; der Wert wird beim Bauen exakt nachgerechnet.
 */
import { parseProbExpr } from '@core/cas/adapter/latex-parser';
import { bindValues } from '@core/cas/equivalence';
import { not, probName, type EventExpr } from '@core/cas/prob/event-expr';
import { expandModels } from '@core/cas/value-line';
import type { TargetFormSpec } from '@core/cas/types';
import type { GeneratorSpec } from '@core/learning/generator/factory';
import type { DifficultyLevel, NumberPolicy, TaskCore } from '@core/learning/types';
import { sym } from '@core/math/ast';
import { evaluate } from '@core/math/evaluate';
import * as Q from '@core/math/rational';
import type { BoundQuantity, DomainSpec, ExprNode, Rational } from '@core/math/types';
import { stRule } from '../ids';
import { type ModelKind, strategyFor } from '../rules';

export const ALL: readonly DifficultyLevel[] = [1, 2, 3, 4, 5];
export type Spec = Omit<GeneratorSpec, 'moduleId'>;

/** Kopfrechen-Garantie: Zwischenwerte bis 7! = 5040, Nenner bis 1000; Tafelwerte mit 4 Stellen. */
export function stNumberPolicy(_d: DifficultyLevel): NumberPolicy {
  return { maxAbsCoefficient: 100, maxAbsIntermediate: 5040, maxDenominator: 1000, maxExponent: 10, allowNegative: false, decimalPlaces: 4 };
}

/** Exaktes Ergebnis verlangt (gekürzter Bruch, Dezimalzahl oder Prozent). */
export const EXACT: readonly TargetFormSpec[] = [{ id: 'numeric-value' }, { id: 'fully-reduced' }];
/** Große Werte: ein Term aus Zahlen reicht (z. B. 1-\left(\frac{5}{6}\right)^{10}). */
export const TERM: readonly TargetFormSpec[] = [{ id: 'st/numbers-only' }];

export class BindingError extends Error {}

/** Sammelt gebundene Größen und rechnet jeden Wert aus seinem Modell nach. */
export class Bindings {
  private readonly map: Record<string, BoundQuantity> = {};

  /** Gegebener Wert (Aufgabentext). */
  given(name: string, value: Rational): this {
    this.map[name] = { value };
    return this;
  }

  /** Viele gegebene Werte (z. B. Katalog eines W-Raums), ohne vorhandene zu überschreiben. */
  givenAll(values: Readonly<Record<string, BoundQuantity>>): this {
    for (const [k, v] of Object.entries(values)) this.map[k] ??= { value: v.value };
    return this;
  }

  /** Größe mit Ansatz; der Wert ergibt sich aus dem Modell. */
  model(name: string, model: ExprNode, why: ModelKind): this {
    const domain: DomainSpec = { variables: [], bindings: this.map };
    const v = evaluate(bindValues(expandModels(model, domain), domain), {});
    if (!v || !v.exact) throw new BindingError(`Modell für ${name} nicht exakt auswertbar`);
    this.map[name] = { value: v.value, model, why, ruleId: stRule(`model-${why}`) };
    return this;
  }

  /**
   * Größe mit Ansatz, deren Wert nicht rational ist (Poisson mit e): Der Ansatz selbst wird
   * beim Prüfen eingesetzt, `value` ist nur eine Näherung.
   */
  termModel(name: string, model: ExprNode, why: ModelKind): this {
    const domain: DomainSpec = { variables: [], bindings: this.map };
    const v = evaluate(bindValues(expandModels(model, domain), domain), {});
    if (!v) throw new BindingError(`Modell für ${name} nicht auswertbar`);
    const x = v.exact ? Q.toNumber(v.value) : v.value;
    this.map[name] = { value: Q.rat(Math.round(x * 1e6), 1e6), term: bindValues(expandModels(model, domain), domain), model, why, ruleId: stRule(`model-${why}`) };
    return this;
  }

  value(name: string): Rational {
    const b = this.map[name];
    if (!b) throw new BindingError(`${name} fehlt`);
    return b.value;
  }

  get all(): Readonly<Record<string, BoundQuantity>> {
    return this.map;
  }
}

export interface ValueTask {
  readonly target: string;
  readonly instruction: string;
  readonly bindings: Bindings;
  readonly quantity: NonNullable<DomainSpec['quantity']>;
  /** true: Ergebnis als Zahl; false: Zahlenterm genügt (Lotto, (5/6)^{10}). */
  readonly exact: boolean;
}

/**
 * Gegenereignis der gesuchten Wahrscheinlichkeit immer mitbinden: „1 − P(\overline{E})“
 * ist ein richtiger Ansatz, auch wenn die Musterlösung direkt rechnet.
 */
function withComplement(t: ValueTask): void {
  const p = parseProbExpr(t.target);
  if (!p || p.given) return;
  const name = probName({ event: not(p.event) });
  if (t.bindings.all[name]) return;
  t.bindings.given(name, Q.sub(Q.ONE, t.bindings.value(t.target)));
}

export function valueCore(t: ValueTask & { readonly approx?: number; readonly params?: Readonly<Record<string, number | string>>; readonly decimals?: boolean }): TaskCore {
  withComplement(t);
  return {
    start: sym(t.target),
    instruction: t.instruction,
    targetForms: t.exact ? EXACT : TERM,
    domain: {
      variables: [],
      bindings: t.bindings.all,
      quantity: t.quantity,
      ...(t.approx ? { approx: { abs: t.approx } } : {}),
      ...(t.params || t.decimals ? { params: { ...t.params, ...(t.decimals ? { decimals: 1 } : {}) } } : {}),
    },
  };
}

/** P(…) mit kanonischem Namen (Reihenfolge der Ereignisse egal). */
export const P = (event: EventExpr, given?: EventExpr): string => probName(given ? { event, given } : { event });
export const Psym = (event: EventExpr, given?: EventExpr): ExprNode => sym(P(event, given));

/** Gemeinsame Felder: Strategie aus den Bindungen der Aufgabe. */
export const base = {
  strategy: [],
  strategyFor,
} as const;

/* ───────────── Darstellung im Aufgabentext ───────────── */

/** 0,25 für 1/4; Brüche mit Nenner außerhalb 2^a·5^b als \frac. */
export function dec(r: Rational): string {
  for (let d = 0; d <= 4; d++) {
    if (10 ** d % r.den === 0) {
      const scaled = (r.num * 10 ** d) / r.den;
      if (d === 0) return String(scaled);
      const s = String(Math.abs(scaled)).padStart(d + 1, '0');
      return `${r.num < 0 ? '-' : ''}${s.slice(0, -d)}{,}${s.slice(-d)}`;
    }
  }
  return `\\frac{${r.num}}{${r.den}}`;
}

export const frac = (n: number, d: number): string => {
  const r = Q.rat(n, d);
  return r.den === 1 ? String(r.num) : `\\frac{${r.num}}{${r.den}}`;
};

/** Menge {2; 4; 6} als LaTeX. */
export const setTex = (xs: readonly number[]): string => (xs.length ? `\\{${xs.join(';\\,')}\\}` : '\\emptyset');

/** „1 rote Kugel“, „3 rote Kugeln“. */
export const balls = (n: number, color: string): string => `${n} ${color} Kugel${n === 1 ? '' : 'n'}`;

/** Mathe im Fließtext: \( … \). */
export const m = (latex: string): string => `\\(${latex}\\)`;
