import { describe, expect, it } from 'vitest';
import { allSheets } from '../../app/services/sheets';
import { parseLatex } from '../cas/adapter/latex-parser';
import { evalFloat } from '../math/evaluate';
import { variables, isStatement } from '../math/ast';
import { checkAnswer, parseAsk, type QuizAsk } from './sheet-answer';

type Value = Extract<QuizAsk, { kind: 'value' }>;
const items = allSheets().flatMap((s) => s.sections.flatMap((x) => x.blocks.flatMap((b) => (b.kind === 'quiz' ? b.items.map((q, i) => ({ id: `${s.id} ${i + 1}`, q })) : []))));
const ask = (src: string) => parseAsk(src) as Value;
const run = (src: string, input: string, q = '') => checkAnswer(ask(src), ask(src).parts.map((_, i) => i), input, q);

describe('Alle Mini-Übungen', () => {
  it('jede Frage hat eine geprüfte Eingabe', () => {
    expect(items).toHaveLength(219);
    for (const { id, q } of items) {
      const a = parseAsk(q.ask!);
      if (a.kind === 'pick') {
        expect(a.options.length, id).toBeGreaterThanOrEqual(2);
        expect(new Set(a.options).size, id).toBe(a.options.length);
      } else expect(a.parts.every((p) => p.want.length > 0), id).toBe(true);
    }
  });

  it('die hinterlegte Antwort wird angenommen, falsche nicht, die abgeschriebene Aufgabe auch nicht', () => {
    for (const { id, q } of items) {
      const a = parseAsk(q.ask!);
      if (a.kind !== 'value') continue;
      let open = a.parts.map((_, i) => i);
      for (const [i, p] of a.parts.entries()) {
        expect(checkAnswer(a, open, p.want, q.q), `${id}: ${p.want}`).toEqual({ state: 'right', part: i });
        if (p.label) expect(checkAnswer(a, open, `${p.label}=${p.want}`, q.q).state, `${id}: ${p.label}=${p.want}`).toBe('right');
        if (!a.base && !isStatement(parseLatex(p.want))) {
          for (const bad of [`${p.want}+\\frac{5}{7}`, '12345']) expect(checkAnswer(a, open, bad, q.q).state, `${id}: ${bad}`).toBe('wrong');
          if (evalFloat(parseLatex(p.want), {}) !== 0) expect(checkAnswer(a, open, `-(${p.want})`, q.q).state, `${id}: Vorzeichen`).toBe(a.parts.length > 1 && a.anyOrder && Number(p.want) === -Number(a.parts[1 - i]?.want) && open.length > 1 ? 'right' : 'wrong');
        }
        if (a.base) expect(checkAnswer(a, open, `${p.want}0`, q.q).state, id).toBe('wrong');
        open = open.filter((k) => k !== i);
      }
      for (const m of q.q.matchAll(/\\\((.*?)\\\)/g)) {
        const text = m[1]!.replace(/=\\,\?$/, '');
        let r;
        try {
          r = checkAnswer(a, a.parts.map((_, i) => i), text, q.q);
        } catch {
          continue;
        }
        expect(r.state, `${id}: abgeschrieben ${text}`).not.toBe('right');
      }
    }
  });

  it('Eingabe und angezeigte Lösung sagen dasselbe', () => {
    const open: string[] = [];
    for (const { id, q } of items) {
      const a = parseAsk(q.ask!);
      if (a.kind !== 'value') continue;
      const shown = q.answer.split(/=|\\approx|,\\ |\\text\{[^}]*\}|:\\ /).map((t) => t.trim()).filter(Boolean);
      const same = (want: string) =>
        shown.some((t) => {
          if (a.base) return t.replace(/_\{?\d+\}?$/, '') === want;
          try {
            const [x, y] = [parseLatex(t), parseLatex(want)];
            if (isStatement(x) || isStatement(y)) return t === want;
            const env = Object.fromEntries([...variables(x), ...variables(y)].map((v, i) => [v, 1.7 + i / 3]));
            return Math.abs(evalFloat(x, env)! - evalFloat(y, env)!) < 1e-9;
          } catch {
            return false;
          }
        });
      for (const p of a.parts) if (!same(p.want)) open.push(`${id}: ${p.want} ↔ ${q.answer}`);
    }
    // von Hand verglichen: Schreibweisen mit ±, Punkten (x | y), Prozent und →
    expect(open.map((x) => x.split(':')[0])).toEqual(['gr/percent 1', 'eq/quadratic 1', 'eq/quadratic 1', 'st/normal 4', 'fn/linear-quadratic 2', 'fn/linear-quadratic 2', 'fn/linear-quadratic 3', 'fn/linear-quadratic 3', 'fn/transformations 2', 'fn/transformations 2', 'fn/transformations 3', 'fn/transformations 3', 'fn/limits 4']);
  });
});

describe('Formen und Schreibweisen', () => {
  it('gleicher Wert, andere Schreibweise', () => {
    for (const s of ['1{,}2', '\\frac{12}{10}', '1.2', '=\\frac{6}{5}']) expect(run('\\frac{6}{5}', s).state, s).toBe('right');
    expect(run('x: 7 ; -7', '-7')).toEqual({ state: 'right', part: 1 });
    expect(run('x: 7 ; y: 3', '3').state).toBe('wrong');
    expect(run('x>2', '2<x').state).toBe('right');
    expect(run('x>2', 'x\\geq2').state).toBe('wrong');
    expect(run('95 @% ~0.5', '95{,}4\\%').state).toBe('right');
    expect(run('60 @°', '60^{\\circ}').state).toBe('right');
    expect(run('10011 @2', '10011_{2}').state).toBe('right');
    expect(run('0{,}11 @2', '0{,}11').state).toBe('right');
    expect(run('FA @16', 'fa').state).toBe('right');
    expect(run('T: 5\\ln 2', '\\frac{\\ln 2}{0{,}2}').state).toBe('right');
  });
  it('gerundet ist erlaubt, falsch gerundet nicht', () => {
    expect(run('\\frac{1}{36}', '0{,}028')).toEqual({ state: 'right', part: 0, note: 'Richtig gerundet.' });
    expect(run('\\frac{1}{36}', '0{,}03').state).toBe('right');
    expect(run('\\frac{1}{36}', '0{,}027').state).toBe('wrong');
    expect(run('e^{-1}', '0{,}37').state).toBe('right');
    expect(run('70{,}16', '70{,}2').state).toBe('wrong');
  });
  it('richtiger Wert, aber noch nicht die gesuchte Form', () => {
    const form = (src: string, input: string, q = '') => expect(run(src, input, q).state, `${src} ← ${input}`).toBe('form');
    form('\\frac{3}{4} @lowest', '\\frac{9}{12}');
    form('4x-12 @sum', '4(x-3)');
    form('x-4 @sum', '-(4-x)');
    form('x^2-12x+36 @sum', 'x^2-6x-6x+36');
    form('5(3x-2) @product', '15x-10');
    form('7x(x+3) @product', '7(x^2+3x)');
    form('(x+7)^2 @product', 'x^2+14x+49');
    form('\\frac{\\sqrt{2}}{2} @rational', '\\frac{1}{\\sqrt{2}}');
    form('1000000 @pow', '10^3\\cdot 10^3');
    form('8', '2^3');
    form('16', '\\frac{2}{3}\\cdot 24');
    form('a^7', 'a^4\\cdot a\\cdot a^2');
    form('\\frac{16+x^2}{4x} @fraction', '\\frac{x}{4}+\\frac{4}{x}');
    for (const [src, input] of [['(x+7)^2 @product', '(x+7)(x+7)'], ['5(3x-2) @product', '(3x-2)\\cdot5'], ['1000000 @pow', '10^6'], ['(x-6)(x+6) @product', '(6+x)(x-6)'], ['4\\sqrt{2}', '\\sqrt{32}']] as const) expect(run(src, input).state, input).toBe('right');
  });
  it('Unlesbares und Leeres zählt nicht als Fehlversuch', () => {
    expect(run('5', '').state).toBe('unreadable');
    expect(run('5', '3+').state).toBe('unreadable');
    expect(run('1010 @2', '\\sqrt{2}').state).toBe('unreadable');
  });
});
