/** Jagdaufgaben zu den Nebelwesen des Verkehrsviertels. */
import { defineTrap, type TrapSpec } from '@core/learning/generator/trap';
import { FN, fnBug, fnGen, fnSkill } from './ids';

const T: readonly TrapSpec[] = [
  {
    id: fnGen('trap-stretch-x-confused'),
    bug: fnBug('stretch-x-confused'),
    skill: fnSkill('transformations'),
    make: (r) => {
      const b = r.int(2, 5);
      const z = b * r.int(1, 4);
      return {
        ask: `Der Graph von f hat eine Nullstelle bei \\(x=${z}\\). Wo liegt sie bei \\(g(x)=f(${b}x)\\)?`,
        from: `\\frac{${z}}{${b}}`,
        right: `x=${z / b}`,
        wrong: `x=${z * b}`,
        also: [[`x=${z}`, 'Das wäre nur ohne die Zahl vor dem x so.']],
        slip: `Dann wäre der Graph ${b}-mal so breit. Mal ${b} im Inneren macht ihn aber schmaler: Alles passiert schon bei x geteilt durch ${b}.`,
        why: `${b}x muss ${z} ergeben, also x = ${z} : ${b} = ${z / b}.`,
      };
    },
  },
  {
    id: fnGen('trap-zero-vs-intercept'),
    bug: fnBug('zero-vs-intercept'),
    skill: fnSkill('linear'),
    make: (r) => {
      const a = r.int(2, 5);
      const z = r.int(1, 6);
      const zero = r.chance(0.5);
      const b = a * z;
      return {
        ask: `\\(f(x)=${a}x-${b}\\). ${zero ? 'Wo liegt die Nullstelle?' : 'Wo schneidet der Graph die y-Achse?'}`,
        right: zero ? `x=${z}` : `y=-${b}`,
        wrong: zero ? `x=-${b}` : `y=${z}`,
        also: zero ? [[`x=-${z}`, `Setz ein: ${a} · (−${z}) − ${b} ist nicht 0.`]] : a === z ? [] : [[`y=${a}`, 'Das ist die Steigung.']],
        slip: zero ? `Das ist f(0), also der y-Achsenabschnitt. Gesucht ist das x mit f(x) = 0.` : `Das ist die Nullstelle. Auf der y-Achse ist x = 0.`,
        why: zero ? `${a}x − ${b} = 0, also x = ${b} : ${a} = ${z}.` : `f(0) = ${a} · 0 − ${b} = −${b}.`,
      };
    },
  },
  {
    id: fnGen('trap-second-angle-missing'),
    bug: fnBug('second-angle-missing'),
    skill: fnSkill('trig-basics'),
    make: (r) => {
      const c = r.pick([
        { f: '\\sin', v: '\\frac{1}{2}', a: '\\frac{\\pi}{6}', b: '\\frac{5\\pi}{6}', no: '\\frac{11\\pi}{6}', w: 'π − π/6 = 5π/6', n: 'Beim Sinus' },
        { f: '\\sin', v: '\\frac{\\sqrt{2}}{2}', a: '\\frac{\\pi}{4}', b: '\\frac{3\\pi}{4}', no: '\\frac{7\\pi}{4}', w: 'π − π/4 = 3π/4', n: 'Beim Sinus' },
        { f: '\\cos', v: '\\frac{1}{2}', a: '\\frac{\\pi}{3}', b: '\\frac{5\\pi}{3}', no: '\\frac{2\\pi}{3}', w: '2π − π/3 = 5π/3', n: 'Beim Kosinus' },
        { f: '\\cos', v: '\\frac{\\sqrt{2}}{2}', a: '\\frac{\\pi}{4}', b: '\\frac{7\\pi}{4}', no: '\\frac{3\\pi}{4}', w: '2π − π/4 = 7π/4', n: 'Beim Kosinus' },
      ]);
      return {
        ask: `Löse \\(${c.f} x=${c.v}\\) in einer vollen Umdrehung, also von 0 bis unter 2π.`,
        right: `x=${c.a}\\ \\text{oder}\\ x=${c.b}`,
        wrong: `\\text{nur }x=${c.a}`,
        also: [[`x=${c.a}\\ \\text{oder}\\ x=${c.no}`, 'Dort hat der Wert das andere Vorzeichen. Schau auf den Einheitskreis.']],
        slip: 'Am Einheitskreis gibt es einen zweiten Winkel mit demselben Wert.',
        why: `${c.n} ist der Zwilling ${c.w}.`,
      };
    },
  },
];

export const FN_TRAPS = T.map((t) => defineTrap(FN, t));
