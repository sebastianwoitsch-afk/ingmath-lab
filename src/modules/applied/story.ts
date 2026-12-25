/**
 * Bausteine der Sachaufgaben. Eine Geschichte nennt die gesuchte Größe, die Gleichung, typische falsche
 * Ansätze und die passende Antwort. Daraus entstehen zwei Aufgabentypen: die ganze Aufgabe in vier
 * Schritten und „Welche Gleichung passt?“.
 */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { again, tx } from '@core/learning/generator/ask';
import { toTerm } from '@core/learning/generator/build';
import { sameEquation } from '@core/learning/guide/setup';
import { choiceCore } from '@core/learning/generator/choice';
import type { GeneratorSpec } from '@core/learning/generator/factory';
import type { BugPatternId, GeneratorId, ModuleId, SkillId } from '@core/ids';
import type { ChoiceOption, DifficultyLevel, NumberPolicy, Rng, TaskCore } from '@core/learning/types';
import { withDecimalDisplay } from '@core/math/latex';
import type { DomainSpec } from '@core/math/types';
import { EQ } from '../equations/ids';
import { EQ_STRATEGY } from '../equations/rules';

export type Spec = Omit<GeneratorSpec, 'moduleId'>;
export type Way = keyof typeof WAYS;

/** Lösungswege, zwischen denen eine Aufgabe wählt. */
export const WAYS = {
  linear: EQ_STRATEGY.linear,
  system: EQ_STRATEGY.system,
  pure: EQ_STRATEGY.pure,
  rational: EQ_STRATEGY.rational,
  exponential: EQ_STRATEGY.exponential,
  cubic: EQ_STRATEGY.cubic,
} as const;
const WAY_NAMES = Object.keys(WAYS) as Way[];
export const wayOf = (domain: DomainSpec) => WAYS[WAY_NAMES[Number(domain.params?.way ?? 0)]!];

export type Wrong = readonly [text: string, feedback: string, bug?: BugPatternId];

export interface Story {
  readonly text: string;
  /** Wofür x (und y) steht: richtige Antwort zuerst, dann falsche mit Rückmeldung. */
  readonly find: readonly [right: string, ...wrong: Wrong[]];
  readonly equation: string;
  readonly mistakes: readonly Wrong[];
  readonly hints: readonly [string, string];
  readonly answer: string;
  readonly noAnswer: readonly Wrong[];
  /** Warum die Antwort passt; erscheint am Ende. */
  readonly check: string;
  readonly way: Way;
  readonly decimal?: boolean;
}
export type Situation = (rng: Rng) => Story | null;
export type Situations = Readonly<Record<DifficultyLevel, readonly Situation[]>>;

const unknowns = (names: readonly string[], way: Way, decimal?: boolean): DomainSpec => ({
  variables: names.map((name) => ({ name, set: 'R' as const, role: 'unknown' as const })),
  params: { way: WAY_NAMES.indexOf(way), ...(decimal ? { decimals: 1 } : {}) },
});

const option = ([text, feedback, bug]: Wrong): ChoiceOption => ({ text, feedback, correct: false, ...(bug ? { bug } : {}) });
const options = (rng: Rng, right: ChoiceOption, wrong: readonly Wrong[]): ChoiceOption[] => rng.shuffle([right, ...wrong.map(option)]);

const STEPS = ['Gesucht', 'Ansatz', 'Rechnen', 'Antwort'] as const;
const LEVELS: readonly DifficultyLevel[] = [1, 2, 3, 4, 5];
/** Zahlen aus dem Leben dürfen größer sein, gerechnet wird trotzdem in glatten Schritten. */
const roomy = (): NumberPolicy => ({ maxAbsCoefficient: 20_000, maxAbsIntermediate: 60_000, maxDenominator: 1000, maxExponent: 12, allowNegative: true });

function storyCore(rng: Rng, s: Story): TaskCore {
  const pair = s.way === 'system';
  const domain = unknowns(pair ? ['x', 'y'] : ['x'], s.way, s.decimal);
  const [right, ...wrong] = s.find;
  return withDecimalDisplay(!!s.decimal, () => ({
    start: parseLatex(s.equation),
    instruction: s.text,
    targetForms: [{ id: 'isolated-variable' as const }],
    domain,
    guide: {
      labels: STEPS,
      kit: EQ as ModuleId,
      before: {
        question: pair ? `Wofür sollen ${tx('x')} und ${tx('y')} stehen?` : `Wofür soll ${tx('x')} stehen?`,
        options: options(rng, { text: right, correct: true, feedback: 'Genau. Größe und Einheit stehen fest.' }, wrong),
        explanation: 'Schreib dir das immer zuerst auf. Dann weißt du am Ende, was dein Ergebnis bedeutet.',
      },
      setup: {
        prompt: pair ? 'Schreib beide Gleichungen auf, eine nach der anderen.' : 'Übersetz die Geschichte in eine Gleichung.',
        hints: s.hints,
        mistakes: s.mistakes.map(([latex, text, bug]) => ({ equation: toTerm(parseLatex(latex)), text, ...(bug ? { bug } : {}) })),
      },
      after: { question: 'Welche Antwort passt zur Frage?', options: options(rng, { text: s.answer, correct: true, feedback: s.check }, s.noAnswer), explanation: 'Lies zum Schluss immer noch einmal die Frage: Ist genau das beantwortet, und kann es stimmen?' },
    },
  }));
}

function pickCore(rng: Rng, s: Story): TaskCore {
  const pair = s.way === 'system';
  const [right] = s.find;
  // Beim System zeigt jede falsche Antwort die ganze Zeile, in der ein Teil nicht stimmt
  const wrong = s.mistakes.map(([latex, text, bug]): Wrong => (bug ? [tx(latex), text, bug] : [tx(latex), text]));
  return choiceCore({
    instruction: s.text,
    question: pair ? `${right.replace(/\.$/, '')}. Welche Gleichung gehört dazu?` : `${tx('x')} ist ${right}. Welche Gleichung passt?`,
    options: options(rng, { text: tx(pair ? s.equation.split('\\land ').at(-1)! : s.equation), correct: true, feedback: s.hints[1] }, wrong),
    explanation: s.hints[0],
  });
}

/** Manche Zahlen machen einen falschen Ansatz zufällig richtig oder zwei Antworten gleich. Dann wird neu gewürfelt. */
function clear(s: Story): boolean {
  const texts = (xs: readonly Wrong[], right: string) => new Set([right, ...xs.map((x) => x[0])]).size === xs.length + 1;
  if (!texts(s.noAnswer, s.answer) || !texts(s.mistakes, s.equation)) return false;
  const domain = unknowns(s.way === 'system' ? ['x', 'y'] : ['x'], s.way);
  const right = s.equation.split('\\land ').map(parseLatex);
  const wrong = s.mistakes.map(([latex]) => parseLatex(latex));
  return wrong.every((w, i) => ![...right, ...wrong.slice(0, i)].some((e) => sameEquation(e, w, domain)));
}

interface WordSpec {
  readonly skill: SkillId;
  readonly story: GeneratorId;
  readonly pick: GeneratorId;
  readonly title: string;
  readonly bugs: readonly BugPatternId[];
  readonly situations: Situations;
}

/** Zwei Aufgabentypen aus einem Satz Situationen. */
export function wordGenerators(w: WordSpec): readonly Spec[] {
  const make = (core: (rng: Rng, s: Story) => TaskCore) => (rng: Rng, d: DifficultyLevel): TaskCore =>
    again((r) => {
      const s = r.pick(w.situations[d])(r);
      return s && clear(s) ? core(r, s) : null;
    })(rng);
  const base = { skills: [w.skill], modes: ['scratchpad'] as const, provokes: w.bugs };
  return [
    { ...base, id: w.story, title: w.title, difficulties: LEVELS, strategy: WAYS.linear, strategyFor: wayOf, policy: roomy, makeCore: make(storyCore) },
    { ...base, provokes: [], id: w.pick, title: 'Welche Gleichung passt?', difficulties: [1, 2, 3], strategy: [], makeCore: make(pickCore) },
  ];
}
