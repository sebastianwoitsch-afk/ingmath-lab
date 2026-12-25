/** Geführte Aufgaben: selbst getippte Ansätze und die Nacharbeit zu jedem Schritt. */
import { describe, expect, it } from 'vitest';
import { exerciseFromPlan } from '../../app/services/exercises';
import { pickLine, setupLine } from '../../app/services/guide-lines';
import { missNote } from '../../app/services/misses';
import { parseLatex as P } from '@core/cas/adapter/latex-parser';
import { judgeSetup } from '@core/learning/guide/setup';
import type { ScratchpadExercise } from '@core/learning/types';

const find = (g: string, skill: string, d: number, has: string): ScratchpadExercise => {
  for (let s = 1; s < 80; s++) {
    const e = exerciseFromPlan({ skillId: skill, generatorId: g, mode: 'scratchpad', difficulty: d, reason: 'practice' } as never, s) as ScratchpadExercise;
    if (e.instruction.includes(has)) return e;
  }
  throw new Error(`${g}: ${has} nicht gefunden`);
};
const box = find('eq.word-quadratic', 'eq.word-quadratic', 4, 'Kasten');
const cards = find('eq.word-system', 'eq.word-system', 2, 'Karten');

describe('Ansatz prüfen', () => {
  const [, a, b, A] = /von (\d+) cm × (\d+) cm.*?(\d+) cm²/.exec(box.instruction)!.map(Number) as [number, number, number, number];
  it.each([
    ['wie in der Aufgabe', `(${a}-2x)(${b}-2x)=${A}`, 'done'],
    ['umgestellt', `${A}=(${b}-2x)\\cdot(${a}-2x)`, 'done'],
    ['ausmultipliziert', `4x^2-${2 * (a + b)}x+${a * b}=${A}`, 'done'],
    ['Rand nur einmal', `(${a}-x)(${b}-x)=${A}`, 'wrong'],
    ['nur ein Term', `(${a}-2x)(${b}-2x)`, 'note'],
    ['schon ein Ergebnis', 'x=5', 'note'],
    ['etwas anderes', `x+${a}=${A}`, 'wrong'],
  ])('%s: %s', (_, latex, kind) => expect(judgeSetup(box, P(latex)).kind).toBe(kind));
  it('nennt den Denkfehler', () => {
    const v = judgeSetup(box, P(`(${a}-x)(${b}-x)=${A}`));
    expect(v.kind === 'wrong' && v.bug).toBe('eq/edge-once');
  });

  it('nimmt zwei Gleichungen einzeln, in jeder Reihenfolge und Form', () => {
    const [, n, p, q, T] = /wurden (\d+) Karten.*?zahlen (\d+) €, Kinder (\d+) €.*?liegen (\d+) €/.exec(cards.instruction)!.map(Number) as [number, number, number, number, number];
    const money = P(`${T}=${p}x+${q}y`);
    expect(judgeSetup(cards, money).kind).toBe('part');
    expect(judgeSetup(cards, P(`${2 * p}x+${2 * q}y=${2 * T}`), [money]).kind).toBe('note');
    expect(judgeSetup(cards, P(`y=${n}-x`), [money]).kind).toBe('done');
    expect(judgeSetup(cards, P(`x+y=${n}\\land ${p}x+${q}y=${T}`)).kind).toBe('done');
    const v = judgeSetup(cards, P(`x+y=${T}`), [money]);
    expect(v.kind === 'wrong' && v.bug).toBe('eq/counts-as-values');
  });
});

describe('Nacharbeit zu geführten Aufgaben', () => {
  const note = (...lines: [string, 'equivalent' | 'not-equivalent', string?][]) =>
    missNote(box, { skillId: 'eq.word-quadratic' } as never, { solved: false, wrongSteps: 1, maxHintLevel: 0, bugs: [], startedAt: 0, finishedAt: 0, lines: lines.map(([latex, verdict, bug]) => ({ latex, verdict, bugs: bug ? [bug] : [], hintLevel: 0, at: 0 })) } as never)!;
  const wrongAt = (o: { correct: boolean }[]) => o.findIndex((x) => !x.correct);

  it('zeigt die falsche Benennung', () => {
    const i = wrongAt(box.guide!.before.options as never);
    const n = note([pickLine('before', i), 'not-equivalent']);
    expect(n.kind).toBe('pick');
    expect(n.yours?.text).toBe(box.guide!.before.options[i]!.text);
  });
  it('stellt den eigenen Ansatz neben den richtigen', () => {
    const n = note([setupLine('(60-x)(40-x)=1500'), 'not-equivalent', 'eq/edge-once']);
    expect(n.yours?.latex).toBe('(60-x)(40-x)=1500');
    expect(n.right?.latex).toBe(box.start.latex);
    expect(n.bug).toBe('eq/edge-once');
    expect(n.why).toMatch(/zweimal|vier/);
  });
  it('zeigt die falsche Rechenzeile und die unmögliche Antwort', () => {
    expect(note([pickLine('before', 0), 'equivalent'], ['x=99', 'not-equivalent']).kind).toBe('line');
    const i = wrongAt(box.guide!.after!.options as never);
    expect(note([pickLine('after', i), 'not-equivalent']).yours?.text).toBe(box.guide!.after!.options[i]!.text);
  });
});
