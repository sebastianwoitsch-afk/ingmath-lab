/** Tasten des Rechners: Erst-, SHIFT- und ALPHA-Belegung an denselben Plätzen wie auf dem fx-87DE X. */
import type { MemoryName } from '@core/calculator/evaluate';

export type CalcAct =
  | { readonly t: 'ins'; readonly latex: string; /** rechnet nach „=“ mit Ans weiter */ readonly onAns?: boolean }
  | { readonly t: 'fn'; readonly id: 'eq' | 'approx' | 'ac' | 'del' | 'sd' | 'mixed' | 'eng' | 'engBack' | 'dms' | 'fact' | 'sto' | 'recall' | 'mplus' | 'mminus' | 'menu' | 'setup' | 'optn' | 'calc' | 'close-paren' | 'reset' }
  /** Auf dem Gerät vorhanden, hier noch nicht. */
  | { readonly t: 'later'; readonly what: string };

export interface CalcKey {
  readonly id: string;
  /** LaTeX (beginnt mit $) oder Text. */
  readonly label: string;
  readonly aria: string;
  readonly act: CalcAct;
  readonly shift?: { readonly label: string; readonly aria: string; readonly act: CalcAct };
  /** Speicher in Rot über der Taste. */
  readonly alpha?: MemoryName | 'e';
  readonly tone?: 'digit' | 'op' | 'edit' | 'eq';
}
const ins = (latex: string, onAns = false): CalcAct => ({ t: 'ins', latex, ...(onAns ? { onAns } : {}) });
const fn = (id: Extract<CalcAct, { t: 'fn' }>['id']): CalcAct => ({ t: 'fn', id });
const later = (what: string): CalcAct => ({ t: 'later', what });
const digit = (d: string, more: Partial<CalcKey> = {}): CalcKey => ({ id: d, label: d, aria: d, act: ins(d), tone: 'digit', ...more });

/** Oberer Block: sechs Tasten je Reihe. */
export const TOP_KEYS: readonly (readonly CalcKey[])[] = [
  [
    { id: 'frac', label: '$\\frac{\\square}{\\square}$', aria: 'Bruch', act: ins('\\frac{#@}{#?}') },
    { id: 'sqrt', label: '$\\sqrt{\\square}$', aria: 'Wurzel', act: ins('\\sqrt{#?}'), shift: { label: '³√', aria: 'dritte Wurzel', act: ins('\\sqrt[3]{#?}') } },
    { id: 'sq', label: '$x^2$', aria: 'Quadrat', act: ins('#@^{2}', true), shift: { label: 'x³', aria: 'hoch drei', act: ins('#@^{3}', true) } },
    { id: 'pow', label: '$x^{\\square}$', aria: 'hoch', act: ins('#@^{#?}', true), shift: { label: 'ⁿ√', aria: 'n-te Wurzel', act: ins('\\sqrt[#?]{#?}') } },
    { id: 'logb', label: '$\\log_{\\square}\\!\\square$', aria: 'Logarithmus mit Basis', act: ins('\\log_{#?}\\left(#?\\right)'), shift: { label: '10ˣ', aria: 'zehn hoch', act: ins('10^{#?}') } },
    { id: 'ln', label: 'ln', aria: 'natürlicher Logarithmus', act: ins('\\ln\\left(#?\\right)'), shift: { label: 'eˣ', aria: 'e hoch', act: ins('e^{#?}') } },
  ],
  [
    { id: 'neg', label: '(−)', aria: 'Vorzeichen minus', act: ins('-'), shift: { label: 'log', aria: 'Zehnerlogarithmus', act: ins('\\log\\left(#?\\right)') }, alpha: 'A' },
    { id: 'dms', label: '°′″', aria: 'Grad Minuten Sekunden', act: fn('dms'), shift: { label: 'FACT', aria: 'Primfaktoren', act: fn('fact') }, alpha: 'B' },
    { id: 'inv', label: '$x^{-1}$', aria: 'Kehrwert', act: ins('#@^{-1}', true), shift: { label: 'x!', aria: 'Fakultät', act: ins('!', true) }, alpha: 'C' },
    { id: 'sin', label: 'sin', aria: 'Sinus', act: ins('\\sin\\left(#?\\right)'), shift: { label: 'sin⁻¹', aria: 'Umkehrung Sinus', act: ins('\\sin^{-1}\\left(#?\\right)') }, alpha: 'D' },
    { id: 'cos', label: 'cos', aria: 'Kosinus', act: ins('\\cos\\left(#?\\right)'), shift: { label: 'cos⁻¹', aria: 'Umkehrung Kosinus', act: ins('\\cos^{-1}\\left(#?\\right)') }, alpha: 'E' },
    { id: 'tan', label: 'tan', aria: 'Tangens', act: ins('\\tan\\left(#?\\right)'), shift: { label: 'tan⁻¹', aria: 'Umkehrung Tangens', act: ins('\\tan^{-1}\\left(#?\\right)') }, alpha: 'F' },
  ],
  [
    { id: 'sto', label: 'STO', aria: 'Speichern', act: fn('sto'), shift: { label: 'RECALL', aria: 'Speicher ansehen', act: fn('recall') } },
    { id: 'eng', label: 'ENG', aria: 'Technik-Schreibweise', act: fn('eng'), shift: { label: '←', aria: 'Technik-Schreibweise zurück', act: fn('engBack') } },
    { id: 'lp', label: '(', aria: 'Klammer auf', act: ins('\\left(#?\\right)'), shift: { label: 'Abs', aria: 'Betrag', act: ins('\\left|#?\\right|') } },
    { id: 'rp', label: ')', aria: 'Klammer zu', act: fn('close-paren'), alpha: 'x' },
    { id: 'sd', label: 'S⇔D', aria: 'Bruch und Dezimalzahl wechseln', act: fn('sd'), shift: { label: 'a b/c', aria: 'gemischte Zahl', act: fn('mixed') }, alpha: 'y' },
    { id: 'mplus', label: 'M+', aria: 'zum Speicher M addieren', act: fn('mplus'), shift: { label: 'M−', aria: 'vom Speicher M abziehen', act: fn('mminus') }, alpha: 'M' },
  ],
];

/** Zifferblock: fünf Tasten je Reihe. */
export const DIGIT_KEYS: readonly (readonly CalcKey[])[] = [
  [
    digit('7', { shift: { label: 'CONST', aria: 'Naturkonstanten', act: later('Die Naturkonstanten (CONST)') } }),
    digit('8', { shift: { label: 'CONV', aria: 'Einheiten umrechnen', act: later('Das Umrechnen von Einheiten (CONV)') } }),
    digit('9', { shift: { label: 'RESET', aria: 'Zurücksetzen', act: fn('reset') } }),
    { id: 'del', label: 'DEL', aria: 'Löschen', act: fn('del'), tone: 'edit' },
    { id: 'ac', label: 'AC', aria: 'Alles löschen', act: fn('ac'), tone: 'edit' },
  ],
  [
    digit('4'), digit('5'), digit('6'),
    { id: 'mul', label: '×', aria: 'mal', act: ins('\\times', true), shift: { label: 'nPr', aria: 'Variationen', act: ins('\\operatorname{P}', true) }, tone: 'op' },
    { id: 'div', label: '÷', aria: 'geteilt', act: ins('\\div', true), shift: { label: 'nCr', aria: 'Kombinationen', act: ins('\\operatorname{C}', true) }, tone: 'op' },
  ],
  [
    digit('1'), digit('2'), digit('3'),
    { id: 'add', label: '+', aria: 'plus', act: ins('+', true), shift: { label: 'Pol', aria: 'Polarkoordinaten', act: later('Polarkoordinaten (Pol)') }, tone: 'op' },
    { id: 'sub', label: '−', aria: 'minus', act: ins('-', true), shift: { label: 'Rec', aria: 'kartesische Koordinaten', act: later('Kartesische Koordinaten (Rec)') }, tone: 'op' },
  ],
  [
    digit('0', { shift: { label: 'Rnd', aria: 'Runden', act: later('Das Runden (Rnd)') } }),
    { id: 'dot', label: ',', aria: 'Komma', act: ins('{,}'), shift: { label: 'Ran#', aria: 'Zufallszahl', act: later('Die Zufallszahl (Ran#)') }, tone: 'digit' },
    { id: 'exp', label: '$\\times10^x$', aria: 'mal zehn hoch', act: ins('\\cdot10^{#?}', true), shift: { label: 'π', aria: 'Pi', act: ins('\\pi') }, alpha: 'e', tone: 'digit' },
    { id: 'ans', label: 'Ans', aria: 'letztes Ergebnis', act: ins('\\operatorname{Ans}'), shift: { label: '%', aria: 'Prozent', act: ins('\\%', true) }, tone: 'digit' },
    { id: 'eq', label: '=', aria: 'Ergebnis', act: fn('eq'), shift: { label: '≈', aria: 'Ergebnis als Dezimalzahl', act: fn('approx') }, tone: 'eq' },
  ],
];
