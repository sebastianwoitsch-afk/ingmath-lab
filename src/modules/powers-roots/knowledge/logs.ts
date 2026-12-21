/** LG1–LG4: Logarithmus als Umkehrung der Potenz, Logarithmengesetze, Basiswechsel. */
import { labId } from '@core/ids';
import type { Law } from '@core/knowledge/types';
import { ruleId } from '@core/ids';
import { PR, prBug, prSkill } from '../ids';
import { dom, L, law, tex } from './helpers';

const LOG_LAB = labId(PR, 'log-scale');
const R = (slug: string) => ruleId(PR, slug);

export const LOG_LAWS: readonly Law[] = [
  law({
    id: L('def-log'),
    kind: 'definition',
    code: 'LG1',
    title: 'Logarithmus',
    statement: tex`\log_b x=y\iff b^y=x`,
    check: 'none',
    conditions: dom({ x: 'R+' }),
    conditionsText: 'b > 0, b ≠ 1, x > 0; ln = Basis e, lg = Basis 10; „log“ ohne Basis liest die App als lg',
    derivedFrom: [L('def-power')],
    derivation: {
      idea: 'Der Logarithmus fragt nach dem Exponenten: Mit welcher Hochzahl wird 2 zu 32?',
      kind: 'argument',
      steps: [
        { latex: tex`\log_2 32`, because: 'gesucht: 2 hoch wie viel ergibt 32?' },
        { latex: tex`\log_2\left(2^5\right)`, because: '32 = 2 · 2 · 2 · 2 · 2' },
        { latex: tex`5`, because: 'fünf Faktoren 2' },
      ],
    },
    howTo: ['Argument als Potenz der Basis schreiben.', 'Der Exponent ist das Ergebnis.', 'Kehrwerte geben negative Logarithmen: log₂(1/8) = −3; Wurzeln Brüche: log₄ 2 = 1/2.'],
    mnemonics: [{ text: 'Der Logarithmus ist der Exponent.', type: 'satz' }, { text: 'log_b 1 = 0 und log_b b = 1 – für jede Basis.', type: 'muster' }],
    pitfalls: [prBug('log-wrong-definition')],
    rules: [R('log-as-power'), R('log-of-base-power')],
    skills: [prSkill('log-definition')],
    visual: LOG_LAB,
  }),
  law({
    id: L('log-product'),
    kind: 'law',
    code: 'LG2',
    title: 'Logarithmus eines Produkts und eines Quotienten',
    statement: tex`\ln(xy)=\ln x+\ln y`,
    check: 'identity',
    conditions: dom({ x: 'R+', y: 'R+' }),
    conditionsText: 'x, y > 0; gilt für jede Basis, ebenso ln(x/y) = ln x − ln y',
    derivedFrom: [L('def-log'), L('product-same-base')],
    derivation: {
      idea: 'Potenzen gleicher Basis werden multipliziert, indem man die Exponenten addiert – der Logarithmus übersetzt das zurück.',
      kind: 'argument',
      steps: [
        { latex: tex`\log_2(8\cdot 4)`, because: '8 = 2³, 4 = 2²' },
        { latex: tex`\log_2\left(2^5\right)`, because: '2³ · 2² = 2⁵' },
        { latex: tex`3+2`, because: 'log₂ 8 + log₂ 4' },
      ],
    },
    howTo: ['Zusammenfassen: Summe → Produkt, Differenz → Quotient (gleiche Basis!).', 'Zerlegen: umgekehrt.', 'Eine Summe im Argument lässt sich NICHT zerlegen.'],
    mnemonics: [{ text: 'Mal wird Plus, geteilt wird Minus.', type: 'reim' }],
    pitfalls: [prBug('log-sum-of-arguments')],
    rules: [R('log-combine'), R('log-split')],
    skills: [prSkill('log-laws')],
    visual: LOG_LAB,
  }),
  law({
    id: L('log-power'),
    kind: 'law',
    code: 'LG3',
    title: 'Logarithmus einer Potenz',
    statement: tex`\ln\left(x^3\right)=3\ln x`,
    check: 'identity',
    conditions: dom({ x: 'R+' }),
    conditionsText: 'x > 0; allgemein log_b(xᵏ) = k · log_b x',
    derivedFrom: [L('log-product')],
    derivation: {
      idea: 'x³ = x · x · x: dreimal das Produktgesetz.',
      kind: 'argument',
      steps: [
        { latex: tex`\lg\left(10^3\right)`, because: 'Beispiel mit Basis 10' },
        { latex: tex`3\cdot\lg 10`, because: 'Exponent nach vorn' },
        { latex: tex`3`, because: 'lg 10 = 1' },
      ],
    },
    howTo: ['Exponent im Argument → Faktor vor dem Logarithmus.', 'Rückwärts: Faktor als Exponent ins Argument, dann zusammenfassen.', 'Exponentialgleichungen: so kommt x aus dem Exponenten.'],
    mnemonics: [{ text: 'Der Exponent klettert vom Dach nach vorn.', type: 'bild' }],
    pitfalls: [prBug('log-power-outside')],
    rules: [R('log-power-out'), R('log-power-in')],
    skills: [prSkill('log-laws')],
    visual: LOG_LAB,
  }),
  law({
    id: L('log-base-change'),
    kind: 'consequence',
    code: 'LG4',
    title: 'Basiswechsel',
    statement: tex`\log_2 x=\frac{\ln x}{\ln 2}`,
    check: 'identity',
    conditions: dom({ x: 'R+' }),
    conditionsText: 'x > 0; allgemein log_b x = log_c x / log_c b für jede Basis c',
    derivedFrom: [L('log-power')],
    derivation: {
      idea: 'Gemeinsame kleinere Basis suchen: 4 und 8 sind beide Potenzen von 2.',
      kind: 'argument',
      steps: [
        { latex: tex`\log_4 8`, because: 'beide Zahlen sind Potenzen von 2' },
        { latex: tex`\frac{\log_2 8}{\log_2 4}`, because: 'Basiswechsel zur Basis 2' },
        { latex: tex`\frac{3}{2}`, because: '2³ = 8, 2² = 4' },
      ],
    },
    howTo: ['Gemeinsame Basis wählen (2, 3, 5 oder e).', 'Zähler: Logarithmus des Arguments, Nenner: Logarithmus der alten Basis.', 'Der Bruch bleibt ein Bruch – keine Differenz daraus machen.'],
    mnemonics: [{ text: 'Neue Basis: oben das Argument, unten die alte Basis.', type: 'satz' }],
    pitfalls: [prBug('log-quotient-as-difference')],
    rules: [R('base-change')],
    skills: [prSkill('log-laws')],
    tags: ['formelsammlung', 'ingenieur'],
  }),
];
