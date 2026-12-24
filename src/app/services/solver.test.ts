import { describe, expect, it } from 'vitest';
import { checkEquivalence } from '@core/cas/equivalence';
import { defaultDomain, type SolverGoal } from '@core/cas/solve/custom';
import { setToLatex } from '@core/cas/solve/notation';
import { toLatex } from '@core/math/latex';
import { registry } from '../registry';
import { joinSystem, parseInput, solveInput } from './solver';

function run(latex: string, goal?: SolverGoal, extra: { variable?: string; base?: number } = {}) {
  const p = parseInput(latex);
  if (!p.ok) throw new Error(p.message);
  const g = goal ?? p.options.goal;
  const variable = extra.variable ?? p.options.variable;
  const base = extra.base ?? p.options.base;
  return { options: p.options, s: solveInput({ ast: p.ast, goal: g, ...(variable ? { variable } : {}), ...(base ? { base } : {}) }) };
}
const final = (latex: string, goal?: SolverGoal, extra?: { variable?: string; base?: number }) => {
  const { s } = run(latex, goal, extra);
  expect(s.ways[0]?.reached, `${latex}: kein vollständiger Weg`).toBe(true);
  return toLatex(s.ways[0]!.final);
};

describe('Eigene Aufgabe: Ziel erkennen', () => {
  it('schlägt je nach Eingabe das passende Ziel vor', () => {
    expect(run('2x+3=11').options).toMatchObject({ goal: 'solve', variable: 'x' });
    expect(run('U=R\\cdot I').options).toMatchObject({ goal: 'rearrange', variables: ['I', 'R', 'U'] });
    expect(run('(x+1)^2').options.goals).toEqual(['simplify', 'expand', 'factor']);
    expect(run('\\frac{1}{2}+\\frac{1}{3}').options.goals).toEqual(['evaluate']);
    expect(run('45').options).toMatchObject({ goals: ['evaluate', 'convert'], base: 2 });
    expect(run('1011_2').options).toMatchObject({ goal: 'convert', base: 10, bases: [8, 10, 16] });
    expect(run(joinSystem('x+y=3', 'x-y=1')).options.goal).toBe('system');
    expect(run('3+4=7').options.goal).toBe('check');
  });

  it('meldet Eingabefehler verständlich', () => {
    expect(parseInput('').ok).toBe(false);
    expect(parseInput('2x+').ok).toBe(false);
  });
});

describe('Eigene Aufgabe: Lösungswege', () => {
  it('Gleichungen: Weg endet bei der exakten Lösungsmenge', () => {
    const cases: [string, string][] = [
      ['2x+3=11', '\\{4\\}'],
      ['3(x-2)=2x+5', '\\{11\\}'],
      ['x^2-5x+6=0', '\\{2, 3\\}'],
      ['x^2+4x-1=0', '\\{-2-\\sqrt{5}, -2+\\sqrt{5}\\}'],
      ['x^4-5x^2+4=0', '\\{-2, -1, 1, 2\\}'],
      ['\\sqrt{x+3}=x-3', '\\{6\\}'],
      ['\\frac{2}{x}+1=\\frac{5}{x}', '\\{3\\}'],
      ['|x-2|=5', '\\{-3, 7\\}'],
      ['x^2-4x+3<0', '(1, 3)'],
      ['-2x+4\\ge 10', '(-\\infty, -3]'],
    ];
    for (const [latex, set] of cases) {
      const { s } = run(latex);
      expect(s.ways[0]?.reached, latex).toBe(true);
      expect(setToLatex(s.solution!), latex).toBe(set);
    }
  });

  it('Wurzelgleichung: Folgerung wird markiert, die Probe streicht die Scheinlösung', () => {
    const { s } = run('\\sqrt{x+3}=x-3');
    const w = s.ways[0]!;
    expect(w.steps.some((st) => st.relation === 'implied')).toBe(true);
    expect(w.steps.at(-1)!.ruleId).toBe('core/probe');
    expect(toLatex(w.final)).toBe('x=6');
    expect(setToLatex(s.definition!)).toBe('[-3, \\infty)');
  });

  it('quadratische Gleichung: mehrere Verfahren als Alternativen, Faktorisieren vor pq-Formel', () => {
    const { s } = run('x^2-5x+6=0');
    expect(s.ways.map((w) => w.label)).toEqual(['Faktorisieren bzw. Wurzel ziehen', 'pq-Formel', 'Quadratische Ergänzung']);
    // ohne ganzzahlige Nullstellen bleibt die pq-Formel
    expect(run('x^2+4x-1=0').s.ways[0]!.label).toBe('pq-Formel');
  });

  it('„pq-Formel“ heißt nur so, wenn sie vorkommt', () => {
    const { s } = run('2x+3=11');
    expect(s.ways.map((w) => w.label)).toEqual(['Äquivalenzumformungen']);
  });

  it('keine reelle Lösung: leere Lösungsmenge und Teilweg', () => {
    const { s } = run('x^2+1=0');
    expect(s.solution).toEqual([]);
    expect(s.ways[0]?.reached).toBe(false);
  });

  it('Formeln umstellen und Systeme lösen', () => {
    expect(final('U=R\\cdot I', 'rearrange', { variable: 'I' })).toBe('I=\\frac{U}{R}');
    expect(final('v=\\frac{s}{t}', 'rearrange', { variable: 't' })).toBe('t=\\frac{s}{v}');
    const { s } = run(joinSystem('2x+y=7', 'x-y=2'));
    expect(s.ways[0]?.reached).toBe(true);
    expect(s.system?.solution).toMatchObject({ kind: 'point', x: { num: 3, den: 1 }, y: { num: 1, den: 1 } });
  });

  it('Terme: ausrechnen, vereinfachen, ausmultiplizieren, faktorisieren, kürzen', () => {
    expect(final('\\frac{3}{4}+\\frac{5}{6}')).toBe('\\frac{19}{12}');
    expect(final('\\sqrt{72}')).toBe('6\\sqrt{2}');
    expect(final('\\frac{1}{\\sqrt{2}}')).toBe('\\frac{\\sqrt{2}}{2}');
    expect(final('8^{\\frac{2}{3}}')).toBe('4');
    expect(final('\\binom{5}{2}\\cdot\\frac{1}{4}')).toBe('\\frac{5}{2}');
    expect(final('(a^2)^3\\cdot a^{-1}')).toBe('a^{5}');
    expect(final('(x+2)(x-5)', 'expand')).toBe('x^{2}-3x-10');
    expect(final('x^2-9', 'factor')).toBe('\\left(x-3\\right)\\left(x+3\\right)');
    expect(final('\\frac{x^2-9}{x+3}')).toBe('x-3');
    expect(final('\\frac{1}{x}+\\frac{2}{x+1}')).toBe('\\frac{3x+1}{x\\left(x+1\\right)}');
  });

  it('Φ-Werte aus der Tafel: Symmetrie und Differenz', () => {
    const { s } = run('\\Phi(1,5)-\\Phi(-2)');
    expect(s.ways[0]?.reached).toBe(true);
    expect(s.value).toMatchObject({ exact: true, value: { num: 569, den: 625 } }); // 0,9104
  });

  it('Phase 8a: Logarithmen, Exponentialgleichung, Gauß 3×3, Polynom, Beträge, Partialbrüche', () => {
    expect(final('\\lg 25+\\lg 4')).toBe('2');
    expect(final('\\log_{4}8')).toBe('\\frac{3}{2}');
    const exp = run('3e^{2x}=12');
    expect(exp.s.ways[0]?.reached).toBe(true);
    expect(run('x^3-2x^2-5x+6=0').s.ways.some((w) => w.reached && /factor-by-root/.test(JSON.stringify(w.steps)))).toBe(true);
    expect(run('|x-1|+|x+2|=5').s.ways[0]?.reached).toBe(true);
    const sys = run(joinSystem('x+y+z=6', '2x-y+z=3', 'x+2y-z=2'), 'system');
    expect(sys.s.ways[0]?.reached).toBe(true);
    expect(toLatex(sys.s.ways[0]!.final)).toBe('x=1\\land y=2\\land z=3');
    const pbz = run('\\frac{5x-1}{x^2-1}', 'simplify');
    expect(pbz.s.ways.some((w) => w.reached && w.label === 'Partialbruchzerlegung')).toBe(true);
  });

  it('Dezimalkomma aus der Tastatur wird gelesen', () => {
    const { s } = run('3,5+1,25');
    expect(s.value).toMatchObject({ exact: true, value: { num: 19, den: 4 } });
  });

  it('Zahlensysteme in jede Richtung', () => {
    expect(final('1011_2')).toBe('11');
    expect(final('45', 'convert', { base: 2 })).toBe('101101_{2}');
    expect(final('255', 'convert', { base: 16 })).toBe('\\mathrm{FF}_{16}');
    expect(final('2F_{16}', 'convert', { base: 2 })).toBe('101111_{2}');
  });

  it('variablenfreie Aussage wird geprüft', () => {
    expect(run('3+4=7').s.truth).toBe(true);
    expect(run('2\\cdot 3=5').s.truth).toBe(false);
  });

  it('jeder angezeigte Schritt ist äquivalent (oder als Folgerung markiert)', () => {
    const inputs = ['3(x-2)=2x+5', 'x^2=3x', '|x-1|<3', '(x+3)^2', '2(x+1)-3(x-4)', '\\frac{x^5}{x^2}', '\\sqrt{x}\\cdot x', '4x^2+8x'];
    for (const latex of inputs) {
      for (const goal of parseInput(latex).ok ? [undefined, 'factor' as const] : []) {
        const p = parseInput(latex);
        if (!p.ok || (goal && !p.options.goals.includes(goal))) continue;
        const input = { ast: p.ast, goal: goal ?? p.options.goal, ...(p.options.variable ? { variable: p.options.variable } : {}) };
        const s = solveInput(input);
        for (const w of s.ways) {
          let prev = p.ast;
          for (const st of w.steps) {
            const domain = w.assumption ? { variables: defaultDomain(input).variables.map((v) => ({ ...v, set: 'R+' as const })) } : defaultDomain(input);
            const rel = checkEquivalence(prev, st.ast, { domain, samples: 12 }).relation;
            expect(['equivalent', 'equivalent-restricted', 'implied', 'undecided'], `${latex}: ${toLatex(st.ast)}`).toContain(rel);
            prev = st.ast;
          }
        }
      }
    }
  });

  it('alle Rezept-IDs liegen im Namensraum ihres Moduls und die Registry bleibt gültig', () => {
    expect(registry.validate()).toEqual([]);
    for (const m of registry.modules()) for (const r of m.solvers ?? []) expect(r.id.startsWith(`${m.manifest.id}/`)).toBe(true);
  });
});

describe('Eigene Aufgabe: Funktionen', () => {
  const label = (latex: string, goal?: SolverGoal) => run(latex, goal).s.ways.map((w) => w.label);

  it('Scheitelpunktform als eigenes Verfahren', () => {
    const { s } = run('x^2+6x+5', 'simplify');
    const w = s.ways.find((x) => x.label.startsWith('Scheitelpunktform'));
    expect(w?.reached).toBe(true);
    expect(toLatex(w!.final)).toBe('\\left(x+3\\right)^{2}-4');
  });

  it('Werte am Einheitskreis, Additionstheorem und cosh(ln a)', () => {
    expect(final('2\\sin\\left(\\frac{5\\pi}{6}\\right)+\\cos\\left(\\pi\\right)')).toBe('0');
    expect(label('\\sin\\left(\\frac{\\pi}{3}+\\frac{\\pi}{6}\\right)')).toContain('Additionstheorem');
    expect(final('\\cosh\\left(\\ln 2\\right)')).toBe('\\frac{5}{4}');
  });

  it('Umkehrfunktion: y = 2x + 4 nach x', () => {
    expect(label('y=2x+4', 'rearrange')).toContain('Umkehrfunktion: nach x auflösen');
  });

  it('Polynomdivision zeigt die schiefe Asymptote', () => {
    const { s } = run('\\frac{x^2+1}{x-1}', 'simplify');
    const w = s.ways.find((x) => x.label.startsWith('Polynomdivision'));
    expect(w && toLatex(w.final)).toBe('x+1+\\frac{2}{x-1}');
  });

  it('Definitionsmenge als Ziel bei Nenner, Wurzel, ln', () => {
    const { options, s } = run('\\frac{\\sqrt{x+2}}{x-1}', 'domain');
    expect(options.goals).toContain('domain');
    expect(setToLatex(s.definition!, 'paren')).toBe('[-2, 1)\\cup (1, \\infty)');
  });
});

describe('Eigene Aufgabe: neue Bereiche aus p16', () => {
  it('Bruchungleichung, Partialbruch-Sonderfälle, Dualzahlen mit Komma', () => {
    expect(final('\\frac{1}{x}<2')).toBe('x<0\\lor x>\\frac{1}{2}');
    expect(final('\\frac{x+1}{x-2}\\ge 0')).toBe('x\\le -1\\lor x>2');
    const ways = (l: string) => run(l, 'simplify').s.ways.map((w) => toLatex(w.final));
    expect(ways('\\frac{5x^2+x}{(x-1)(x^2+1)}')).toContain('\\frac{3}{x-1}+\\frac{2x+3}{x^{2}+1}');
    expect(ways('\\frac{x^2+1}{x^2-1}')).toContain('1-\\frac{1}{x+1}+\\frac{1}{x-1}');
    expect(final('1011_2+110_2')).toBe('10001_{2}');
    expect(final('1011_2+110_2', 'convert', { base: 10 })).toBe('17');
    expect(run('0{,}625').options.goals).toEqual(['evaluate', 'convert']);
    expect(run('0{,}1').options.goals).toEqual(['evaluate']);
    expect(final('0{,}101_2', 'convert')).toMatch(/0\{,\}625|\\frac\{5\}\{8\}/);
    expect(final('0{,}625', 'convert', { base: 2 })).toBe('0{,}101_{2}');
  });
});
