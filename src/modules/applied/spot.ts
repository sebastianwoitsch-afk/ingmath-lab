/** Trick-Blick: nur erkennen, welcher Trick passt. Gerechnet wird nicht. */
import type { SkillId } from '@core/ids';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import type { GeneratorSpec } from '@core/learning/generator/factory';
import type { DifficultyLevel, Rng } from '@core/learning/types';

const m = (s: string): string => `\\(${s}\\)`;
export interface Trick {
  readonly id: string;
  readonly name: string;
  /** Woran man ihn erkennt, als Satz. */
  readonly sign: string;
  /** Aufgabe als Text mit Formeln. */
  readonly task: (rng: Rng) => string;
  /** Tricks, die zur selben Aufgabe auch passen könnten; sie stehen nie zusammen zur Wahl. */
  readonly clash?: readonly string[];
}
const till = (rng: Rng, make: (g: Rng) => string | null): string => { for (;;) { const x = make(rng); if (x) return x; } };

export const NUMBER_TRICKS: readonly Trick[] = [
  { id: 'eleven', name: 'Ziffern auseinanderziehen, ihre Summe in die Mitte', sign: 'Eine der beiden Zahlen ist 11.', task: (g) => till(g, () => { const n = g.int(21, 89); return n % 10 && n % 11 && n % 5 ? m(`11\\cdot ${n}`) : null; }) },
  { id: 'square-five', name: 'Zehnerziffer mal ihren Nachfolger, dahinter 25', sign: 'Eine Zahl mit 5 am Ende wird quadriert.', task: (g) => m(`${10 * g.int(3, 11) + 5}^2`), clash: ['times-25'] },
  { id: 'near-100', name: 'Mal 100 nehmen und einmal die Zahl abziehen', sign: 'Eine der beiden Zahlen ist 99.', task: (g) => till(g, () => { const n = g.int(23, 88); return n % 10 && n % 11 && n % 5 ? m(`99\\cdot ${n}`) : null; }), clash: ['conjugate'] },
  { id: 'conjugate', name: 'Runde Mitte quadrieren, Abstand zum Quadrat abziehen', sign: 'Beide Zahlen liegen gleich weit von einer runden Zahl entfernt.', task: (g) => { const [M, b] = [10 * g.int(3, 8), g.pick([1, 2, 3, 4])]; return M === 10 ? m('47\\cdot 53') : m(`${M - b}\\cdot ${M + b}`); }, clash: ['nines', 'near-100'] },
  { id: 'times-25', name: 'Durch 4 teilen, dann mal 100', sign: 'Eine der beiden Zahlen ist 25, die andere ist durch 4 teilbar.', task: (g) => m(`25\\cdot ${4 * g.int(8, 24)}`), clash: ['square-five'] },
  { id: 'teens', name: 'Einer hinüberschieben, mal 10, Einer mal Einer dazu', sign: 'Beide Zahlen liegen zwischen 11 und 19.', task: (g) => till(g, () => { const [a, b] = [g.int(12, 19), g.int(12, 19)]; return a < b && a + b !== 30 && (a + b) % 2 ? m(`${a}\\cdot ${b}`) : null; }) },
  { id: 'percent-swap', name: 'Prozentsatz und Zahl vertauschen', sign: 'Der Prozentsatz ist krumm, aber die Zahl wäre als Prozentsatz bequem.', task: (g) => `${m(`${g.pick([8, 12, 14, 16, 18, 24, 28, 32, 44])}\\,\\%`)} von ${m(String(g.pick([25, 50])))}` },
  { id: 'mean', name: 'Runde Mitte schätzen, nur die Abweichungen mitteln', sign: 'Gesucht ist ein Mittelwert von Zahlen, die nah beieinanderliegen.', task: (g) => { const G = 10 * g.int(5, 30); return `Mittelwert von ${[-3, 4, 1, -6].map((v) => m(String(G + v + g.int(0, 1)))).join('; ')}`; } },
  { id: 'cross', name: 'Über Kreuz malnehmen und vergleichen', sign: 'Zwei Brüche sollen nur verglichen werden.', task: (g) => `Was ist größer: ${g.pick([['3', '7', '4', '9'], ['5', '8', '7', '11'], ['4', '7', '5', '9'], ['5', '6', '9', '11'], ['7', '9', '10', '13']]).reduce((t, x, i) => t + (i === 0 ? `\\(\\frac{${x}}` : i === 1 ? `{${x}}\\)` : i === 2 ? ` oder \\(\\frac{${x}}` : `{${x}}\\)`), '')}?` },
  { id: 'triples', name: 'Das Muster 3-4-5, 5-12-13 oder 8-15-17 erkennen', sign: 'Ein rechtwinkliges Dreieck mit ganzen Seiten.', task: (g) => { const [k, [a, b]] = [g.int(2, 5), g.pick([[3, 4], [5, 12], [8, 15]] as const)]; return `Kurze Seiten ${m(String(a * k))} und ${m(String(b * k))}, rechter Winkel dazwischen. Wie lang ist die lange Seite?`; } },
  { id: 'nines', name: 'Quersummen beider Seiten vergleichen', sign: 'Eine fertige Malaufgabe soll nur geprüft werden.', task: (g) => { const [a, b] = [g.int(113, 387), g.int(23, 78)]; return `Stimmt ${m(`${a}\\cdot ${b}=${a * b}`)}?`; }, clash: ['conjugate'] },
  { id: 'pairs', name: 'Gleiche Primfaktoren paarweise herausziehen', sign: 'Unter der Wurzel steht eine Zahl, die kein Quadrat ist.', task: (g) => m(`\\sqrt{${g.pick([72, 98, 108, 147, 180, 200, 252, 300])}}`) + ' vereinfachen' },
  { id: 'difference', name: 'Beide Wurzeln nehmen: Summe mal Differenz', sign: 'Quadrat minus Quadrat, ohne Mitte.', task: (g) => { const [a, b] = [g.int(2, 7), g.pick([3, 5, 7, 11])]; return a === b ? `${m('4x^2-81')} faktorisieren` : `${m(`${a * a}x^2-${b * b}`)} faktorisieren`; }, clash: ['middle', 'split'] },
  { id: 'middle', name: 'Mitte und Abstand der zwei gesuchten Zahlen ausrechnen', sign: 'Vor x² steht nichts, und die letzte Zahl hat viele Teiler oder ist unhandlich.', task: (g) => { const [M, d] = g.pick([[5, 12], [4, 13], [6, 11], [7, 12], [3, 14]] as const); return `${m(`x^2-${2 * M}x-${d * d - M * M}`)} faktorisieren`; }, clash: ['difference', 'split'] },
  { id: 'split', name: 'Den mittleren Teil aufteilen und paarweise ausklammern', sign: 'Vor x² steht eine Zahl, die sich nicht ausklammern lässt.', task: (g) => `${m(g.pick(['2x^2+7x+3', '3x^2+10x+8', '6x^2+7x+2', '2x^2+11x+5', '5x^2+13x+6']))} faktorisieren`, clash: ['middle', 'difference'] },
  { id: 'nested', name: 'Oben und unten mit demselben Hauptnenner malnehmen', sign: 'Im Zähler und im Nenner stehen selbst wieder Brüche.', task: (g) => { const [a, b, c] = g.pick([[2, 3, 6], [3, 4, 6], [2, 5, 4]] as const); return m(`\\frac{\\frac{1}{${a}}+\\frac{1}{${b}}}{\\frac{5}{${c}}}`); }, clash: ['cross'] },
];
export const HIGHER_TRICKS: readonly Trick[] = [
  { id: 'factor-out', name: 'x auf eine Seite holen und ausklammern', sign: 'Jedes Glied enthält x, eine Zahl allein gibt es nicht.', task: (g) => `${m(`x^2=${g.int(2, 12)}x`)} lösen` },
  { id: 'sum-zero', name: 'Vorzahlen zusammenzählen: Bei 0 ist 1 eine Lösung', sign: 'Die Vorzahlen ergeben zusammen 0.', task: (g) => { const [a, c] = [g.int(2, 6), g.int(7, 13)]; return `${m(`${a}x^2-${a + c}x+${c}=0`)} lösen`; } },
  { id: 'ladder', name: 'Die Leiter 0, 1, 2, 3, 4 unter der Wurzel, halbiert', sign: 'Sinus oder Kosinus eines Standardwinkels.', task: (g) => `${m(`\\${g.pick(['sin', 'cos'])} ${g.pick([30, 45, 60])}^{\\circ}`)} genau angeben` },
  { id: 'log-merge', name: 'Hochzahl hineinziehen, dann zu einem Logarithmus zusammenfassen', sign: 'Mehrere Logarithmen mit derselben Basis stehen als Summe da.', task: (g) => m(g.pick(['2\\cdot\\lg 5+\\lg 4', '\\lg 20+\\lg 5', '\\lg 8+3\\cdot\\lg 5', '\\lg 40+2\\cdot\\lg 5'])) },
  { id: 'highest', name: 'Nur die höchsten Potenzen oben und unten vergleichen', sign: 'x geht gegen unendlich, oben und unten stehen Polynome.', task: (g) => m(`\\lim_{x\\to\\infty}\\frac{${g.int(2, 9)}x^2+${g.int(1, 9)}}{${g.int(2, 9)}x^2-${g.int(2, 9)}x}`), clash: ['hospital'] },
  { id: 'hospital', name: 'Zähler und Nenner einzeln ableiten', sign: 'Beim Einsetzen kommt 0 durch 0 heraus.', task: (g) => m(g.pick([`\\lim_{x\\to 0}\\frac{\\sin(${g.int(2, 9)}x)}{x}`, `\\lim_{x\\to 0}\\frac{e^{${g.int(2, 9)}x}-1}{x}`])), clash: ['highest'] },
  { id: 'odd-zero', name: 'Ungerade Hochzahlen streichen', sign: 'Die Grenzen liegen gleich weit links und rechts von 0.', task: (g) => { const a = g.int(1, 5); return m(`\\int_{-${a}}^{${a}}\\left(x^${g.pick([3, 5, 7])}+${g.int(2, 9)}x\\right)dx`); } },
  { id: 'linear', name: 'Außen integrieren und durch die innere Vorzahl teilen', sign: 'Innen steht nur eine Zahl mal x plus eine Zahl.', task: (g) => m(`\\int(${g.int(2, 7)}x+${g.int(1, 9)})^${g.int(4, 8)}\\,dx`), clash: ['inner'] },
  { id: 'swap-table', name: 'Tauschtabelle: eine Spalte ableiten, eine integrieren', sign: 'x oder eine Potenz davon mal eine Funktion, deren Inneres nur ein Vielfaches von x ist.', task: (g) => m(`\\int x${g.pick(['', '^2', '^3'])}\\cdot ${g.pick(['e^x', '\\cos x', 'e^{2x}'])}\\,dx`) },
  { id: 'inner', name: 'Das Innere u nennen, denn seine Ableitung steht schon daneben', sign: 'Neben einer Verkettung steht genau die Ableitung vom Inneren.', task: (g) => m(g.pick(['\\int 2x\\cdot e^{x^2}\\,dx', '\\int 3x^2\\cdot\\cos(x^3)\\,dx', '\\int 2x\\cdot(x^2+1)^5\\,dx', '\\int 2x\\cdot\\sin(x^2)\\,dx'])), clash: ['linear'] },
];
type Pools = Readonly<Record<DifficultyLevel, readonly string[]>>;
export const NUMBER_POOLS: Pools = {
  1: ['eleven', 'square-five', 'near-100', 'teens', 'percent-swap'],
  2: ['eleven', 'square-five', 'near-100', 'conjugate', 'times-25', 'teens', 'percent-swap', 'mean'],
  3: ['mean', 'cross', 'triples', 'nines', 'pairs', 'times-25', 'conjugate', 'percent-swap'],
  4: ['cross', 'triples', 'pairs', 'difference', 'middle', 'split', 'nested'],
  5: NUMBER_TRICKS.map((t) => t.id),
};
export const HIGHER_POOLS: Pools = {
  1: ['factor-out', 'sum-zero', 'ladder', 'log-merge'],
  2: ['factor-out', 'sum-zero', 'ladder', 'log-merge', 'highest'],
  3: ['ladder', 'highest', 'hospital', 'linear', 'odd-zero', 'log-merge'],
  4: ['odd-zero', 'linear', 'swap-table', 'inner', 'highest', 'hospital'],
  5: HIGHER_TRICKS.map((t) => t.id),
};
const clashes = (a: Trick, b: Trick): boolean => !!a.clash?.includes(b.id) || !!b.clash?.includes(a.id);
/** Vier Tricks, von denen sich keine zwei auf dieselbe Aufgabe anwenden lassen. */
function four(rng: Rng, tricks: readonly Trick[], pool: readonly string[]): Trick[] {
  for (;;) {
    const out: Trick[] = [];
    for (const t of shuffle(rng, tricks.filter((x) => pool.includes(x.id)))) if (out.length < 4 && !out.some((o) => clashes(o, t))) out.push(t);
    if (out.length === 4) return out;
  }
}
type Spec = Omit<GeneratorSpec, 'moduleId'>;
export function spotGenerators(id: (slug: string) => GeneratorSpec['id'], skill: SkillId, tricks: readonly Trick[], pools: Pools): readonly Spec[] {
  const common = { skills: [skill], difficulties: [1, 2, 3, 4, 5] as const, provokes: [], modes: ['scratchpad'] as const, strategy: [], next: 'Nimm dir vor jeder Aufgabe drei Sekunden für diese Frage. Fällt dir ein Trick ins Auge, nimm ihn. Fällt dir keiner auf, rechnest du den normalen Weg, das ist nie falsch.' };
  return [
    {
      ...common,
      id: id('spot-trick'),
      title: 'Welcher Trick passt zur Aufgabe?',
      makeCore(rng, d) {
        const [right, ...others] = four(rng, tricks, pools[d]) as [Trick, ...Trick[]];
        return choiceCore({
          instruction: `Nur schauen, nicht rechnen: ${right.task(rng)}`,
          question: 'Welcher Trick passt?',
          options: shuffle(rng, [right, ...others].map((t) => ({ text: t.name, correct: t === right, feedback: t === right ? `Richtig. ${t.sign}` : `Den nimmst du bei anderen Aufgaben. Sein Zeichen: ${t.sign}` }))),
          explanation: `Das Zeichen dafür: ${right.sign}`,
        });
      },
    },
    {
      ...common,
      id: id('spot-task'),
      title: 'Zu welcher Aufgabe passt der Trick?',
      makeCore(rng, d) {
        const [right, ...others] = four(rng, tricks, pools[d]) as [Trick, ...Trick[]];
        return choiceCore({
          instruction: `Der Trick heißt: ${right.name}.`,
          question: 'Bei welcher Aufgabe hilft er?',
          options: shuffle(rng, [right, ...others].map((t) => ({ text: t.task(rng), correct: t === right, feedback: t === right ? `Richtig. ${t.sign}` : `Hier hilft ein anderer Trick: ${t.name}. Sein Zeichen: ${t.sign}` }))),
          explanation: `Das Zeichen dafür: ${right.sign}`,
        });
      },
    },
  ];
}
