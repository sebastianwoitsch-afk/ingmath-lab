import { describe, expect, it } from 'vitest';
import { decimalLatex, dmsLatex, engLatex, engStart, exactLatex, factorLatex } from './display';
import { evaluateLine, memoriesIn, type CalcEnv } from './evaluate';
import { CalcError, int, type AngleUnit } from './exact';

const env = (unit: AngleUnit = 'D', more: Partial<CalcEnv> = {}): CalcEnv => ({ unit, ans: int(7), memory: {}, ...more });
const NORM = { kind: 'norm', n: 1 } as const;
const ex = (s: string, u: AngleUnit = 'D') => exactLatex(evaluateLine(s, env(u)));
const dec = (s: string, u: AngleUnit = 'D') => decimalLatex(evaluateLine(s, env(u)).v, NORM);
const err = (s: string) => { try { evaluateLine(s, env()); return 'ok'; } catch (e) { return (e as CalcError).kind; } };

describe('Rechner fx-87DE X: Eingabe auswerten', () => {
  it('rechnet Brüche, Wurzeln und π exakt', () => {
    const cases: [string, string][] = [
      ['\\frac{1}{2}+\\frac13', '\\frac{5}{6}'], ['0{,}1+0{,}2', '\\frac{3}{10}'], ['\\sqrt{72}', '6\\sqrt{2}'], ['\\frac{1}{\\sqrt2}', '\\frac{\\sqrt{2}}{2}'],
      ['\\frac{1}{1+\\sqrt5}', '\\frac{\\sqrt{5}-1}{4}'], ['(1+\\sqrt2)^2', '3+2\\sqrt{2}'], ['\\pi\\div2+\\pi', '\\frac{3}{2}\\pi'], ['2^{-3}', '\\frac{1}{8}'],
      ['8^{\\frac23}', '4'], ['\\sqrt[3]{-27}', '-3'], ['\\log_{4}(8)', '\\frac{3}{2}'], ['\\log(1000)', '3'], ['5!', '120'], ['\\left|-3\\right|+1', '4'], ['2\\cdot10^{3}', '2000'], ['50\\%', '\\frac{1}{2}'],
      ['5\\mathbf{C}2', '10'], ['5\\mathbf{P}2', '20'], ['\\mathrm{Ans}+1', '8'], ['\\operatorname{\\mathrm{Ans}}2', '14'], ['5\\operatorname{\\mathrm{C}}2', '10'], ['\\left(2+3\\right)\\times4', '20'], ['\\frac12\\times 4', '2'],
    ];
    for (const [s, want] of cases) expect(ex(s), s).toBe(want);
  });
  it('hält die Rangfolge des Geräts ein', () => {
    expect(ex('-2^2')).toBe('-4');
    expect(ex('(-2)^2')).toBe('4');
    expect(ex('6\\div2(1+2)')).toBe('1');
    expect(ex('1\\div2\\cdot10^{3}')).toBe('\\frac{1}{2000}');
    expect(ex('2+3\\times4')).toBe('14');
    expect(ex('10-4-3')).toBe('3');
    expect(ex('2^{3^{2}}')).toBe('512');
    expect(ex('2\\times-3')).toBe('-6');
  });
  it('Winkel in Grad, Bogenmaß und Gon', () => {
    expect(ex('\\sin\\left(30\\right)')).toBe('\\frac{1}{2}');
    expect(ex('\\sin(15)')).toBe('\\frac{\\sqrt{6}-\\sqrt{2}}{4}');
    expect(ex('\\cos\\left(\\frac{\\pi}{4}\\right)', 'R')).toBe('\\frac{\\sqrt{2}}{2}');
    expect(ex('\\sin(\\pi)', 'R')).toBe('0');
    expect(ex('\\tan(50)', 'G')).toBe('1');
    expect(ex('\\sin^{-1}\\left(\\frac12\\right)')).toBe('30');
    expect(ex('\\tan^{-1}(1)', 'R')).toBe('\\frac{1}{4}\\pi');
    expect(dec('\\sin(30)', 'R')).toBe('-0{,}9880316241');
    expect(ex('\\tan(210)')).toBe('\\frac{\\sqrt{3}}{3}');
    for (let k = -400; k <= 400; k += 7) for (const f of ['sin', 'cos', 'tan'] as const) if (f !== 'tan' || Math.abs(k % 180) !== 90) expect(evaluateLine(`\\${f}(${k})`, env()).v).toBeCloseTo(Math[f]((k * Math.PI) / 180), 9);
  });
  it('zeigt zehn Stellen und schaltet in die Zehnerpotenz', () => {
    expect(dec('1\\div3')).toBe('0{,}3333333333');
    expect(dec('\\frac{2000}{3}')).toBe('666{,}6666667');
    expect(dec('1\\div200')).toBe('5\\times10^{-3}');
    expect(dec('10^{10}')).toBe('1\\times10^{10}');
    expect(dec('\\pi')).toBe('3{,}141592654');
    expect(dec('e^{2}\\times1')).toBe('7{,}389056099');
    expect(dec('\\ln(e^2)')).toBe('2');
    expect(decimalLatex(2 / 3, { kind: 'fix', n: 2 })).toBe('0{,}67');
    expect(decimalLatex(12345, { kind: 'sci', n: 3 })).toBe('1{,}23\\times10^{4}');
    expect(ex('123456789\\div9876')).toBeUndefined();
  });
  it('meldet Fehler wie das Gerät', () => {
    for (const s of ['1\\div0', '\\sqrt{-1}', '\\ln(0)', '\\tan(90)', '70!', '(-1)!', '\\sin^{-1}(2)', '10^{100}']) expect(err(s), s).toBe('Math ERROR');
    for (const s of ['2+', '\\times3', '\\frac{1}{\\placeholder{}}', ')', '2\\div\\times3']) expect(err(s), s).toBe('Syntax ERROR');
  });
  it('Speicher, CALC, FACT, ENG, Grad-Minuten-Sekunden', () => {
    expect(memoriesIn('\\frac{-B+\\sqrt{B^2-4AC}}{2A}+\\cos(x)')).toEqual(['A', 'B', 'C', 'x']);
    expect(evaluateLine('2x^2+A', env('D', { memory: { x: int(3), A: int(1) } })).v).toBe(19);
    expect(factorLatex(int(1014))).toBe('2\\times 3\\times 13^{2}');
    expect(engLatex(12345, engStart(12345))).toBe('12{,}345\\times10^{3}');
    expect(engLatex(0.00021, engStart(0.00021))).toBe('210\\times10^{-6}');
    expect(dmsLatex(2.5125)).toBe("2^{\\circ}30'45''");
    expect(exactLatex(evaluateLine('\\frac73', env()), true)).toBe('2\\,\\frac{1}{3}');
  });
});
