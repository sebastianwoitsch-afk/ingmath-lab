/** Steckbrief-Tafel: Grundfunktionen mit kleinem Graphen, D, W, Symmetrie und Grenzverhalten. */
import type { PlotSpec } from '@core/cas/plot';
import { asLatex } from '@core/math/types';
import { FunctionPlot } from '../math/FunctionPlot';
import { MathStatic } from '../math/MathStatic';

interface Profile {
  readonly name: string;
  readonly f: string;
  readonly plot: PlotSpec;
  readonly D: string;
  readonly W: string;
  readonly sym: string;
  readonly lim: string;
}

const P = (latex: string, x: [number, number], y: [number, number], extra: Partial<PlotSpec> = {}): PlotSpec => ({ curves: [{ latex: asLatex(latex) }], x, y, ...extra });

export const PROFILES: readonly Profile[] = [
  { name: 'Gerade Potenz', f: 'x^2', plot: P('x^2', [-3, 3], [-1, 5]), D: '\\mathbb{R}', W: '[0;\\infty[', sym: 'achsensymmetrisch zur y-Achse', lim: 'x\\to\\pm\\infty:\\ +\\infty' },
  { name: 'Ungerade Potenz', f: 'x^3', plot: P('x^3', [-3, 3], [-5, 5]), D: '\\mathbb{R}', W: '\\mathbb{R}', sym: 'punktsymmetrisch zum Ursprung', lim: 'x\\to-\\infty:\\ -\\infty,\\ x\\to\\infty:\\ +\\infty' },
  { name: 'Wurzel', f: '\\sqrt{x}', plot: P('\\sqrt{x}', [-1, 6], [-1, 3]), D: '[0;\\infty[', W: '[0;\\infty[', sym: 'keine', lim: 'x\\to\\infty:\\ +\\infty' },
  { name: 'Hyperbel', f: '\\frac{1}{x}', plot: P('\\frac{1}{x}', [-4, 4], [-4, 4], { asymptotes: [{ kind: 'v', at: 0 }, { kind: 'h', at: 0 }] }), D: '\\mathbb{R}\\setminus\\{0\\}', W: '\\mathbb{R}\\setminus\\{0\\}', sym: 'punktsymmetrisch zum Ursprung', lim: 'x\\to 0^{\\pm}:\\ \\pm\\infty,\\ x\\to\\pm\\infty:\\ 0' },
  { name: 'e-Funktion', f: 'e^{x}', plot: P('e^{x}', [-4, 2], [-1, 6], { asymptotes: [{ kind: 'h', at: 0 }] }), D: '\\mathbb{R}', W: ']0;\\infty[', sym: 'keine', lim: 'x\\to-\\infty:\\ 0,\\ x\\to\\infty:\\ +\\infty' },
  { name: 'Logarithmus', f: '\\ln x', plot: P('\\ln\\left(x\\right)', [-1, 6], [-3, 2], { asymptotes: [{ kind: 'v', at: 0 }] }), D: ']0;\\infty[', W: '\\mathbb{R}', sym: 'keine', lim: 'x\\to 0^{+}:\\ -\\infty,\\ x\\to\\infty:\\ +\\infty' },
  { name: 'Sinus', f: '\\sin x', plot: P('\\sin\\left(x\\right)', [0, 2 * Math.PI], [-1.5, 1.5], { piAxis: true }), D: '\\mathbb{R}', W: '[-1;1]', sym: 'punktsymmetrisch, Periode 2\\pi', lim: '\\text{kein Grenzwert für }x\\to\\pm\\infty' },
  { name: 'Kosinus', f: '\\cos x', plot: P('\\cos\\left(x\\right)', [0, 2 * Math.PI], [-1.5, 1.5], { piAxis: true }), D: '\\mathbb{R}', W: '[-1;1]', sym: 'achsensymmetrisch, Periode 2\\pi', lim: '\\text{kein Grenzwert für }x\\to\\pm\\infty' },
  { name: 'Tangens', f: '\\tan x', plot: P('\\tan\\left(x\\right)', [-Math.PI, Math.PI], [-4, 4], { piAxis: true, asymptotes: [{ kind: 'v', at: -Math.PI / 2 }, { kind: 'v', at: Math.PI / 2 }] }), D: '\\mathbb{R}\\setminus\\{\\frac{\\pi}{2}+k\\pi\\}', W: '\\mathbb{R}', sym: 'punktsymmetrisch, Periode \\pi', lim: 'x\\to\\frac{\\pi}{2}^{\\mp}:\\ \\pm\\infty' },
  { name: 'Sinus hyperbolicus', f: '\\sinh x', plot: P('\\sinh\\left(x\\right)', [-3, 3], [-5, 5]), D: '\\mathbb{R}', W: '\\mathbb{R}', sym: 'punktsymmetrisch zum Ursprung', lim: 'x\\to\\pm\\infty:\\ \\pm\\infty' },
  { name: 'Kosinus hyperbolicus', f: '\\cosh x', plot: P('\\cosh\\left(x\\right)', [-3, 3], [-1, 6]), D: '\\mathbb{R}', W: '[1;\\infty[', sym: 'achsensymmetrisch zur y-Achse', lim: 'x\\to\\pm\\infty:\\ +\\infty' },
];

export function FunctionProfiles() {
  return (
    <div className="grid gap-2">
      {PROFILES.map((p) => (
        <section key={p.name} className="rounded-xl bg-surface2 p-2" aria-label={`Steckbrief ${p.name}`}>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-[15px] font-medium">{p.name}</h3>
            <MathStatic latex={`f(x)=${p.f}`} />
          </div>
          <div className="mt-1">
            <FunctionPlot spec={p.plot} height={120} label={`Graph von ${p.name}`} />
          </div>
          <dl className="mt-1 grid grid-cols-[auto_1fr] items-baseline gap-x-2 gap-y-1 text-xs">
            <dt className="text-muted">D</dt>
            <dd>
              <MathStatic latex={p.D} />
            </dd>
            <dt className="text-muted">W</dt>
            <dd>
              <MathStatic latex={p.W} />
            </dd>
            <dt className="text-muted">Symmetrie</dt>
            <dd>{p.sym.replace(/\\pi/g, 'π')}</dd>
            <dt className="text-muted">Grenzverhalten</dt>
            <dd>
              <MathStatic latex={p.lim} />
            </dd>
          </dl>
        </section>
      ))}
    </div>
  );
}
