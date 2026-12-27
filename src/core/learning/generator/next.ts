/** Texte „So geht es weiter“ je Aufgabentyp. Ein Text gilt für alle Stufen; eine Funktion rechnet mit den Zahlen der Aufgabe. */
import { add, isOp, isRelation, mul, num, variables } from '../../math/ast';
import { polyCoeffs } from '../../math/polynomial';
import * as Q from '../../math/rational';
import type { ExprNode } from '../../math/types';
import type { TaskCore } from '../types';
import { lead, signed, tx } from './ask';

export type NextText = string | ((core: TaskCore) => string);
/** Schlüssel ist der hintere Teil der Kennung: „pq“ für eq.pq. */
export type NextTexts = Readonly<Record<string, NextText>>;

export const nextFor = (texts: NextTexts | undefined, id: string): NextText | undefined => texts?.[id.slice(id.indexOf('.') + 1)];
export const nextOf = (text: NextText | undefined, core: TaskCore): string | undefined => (typeof text === 'function' ? text(core) : text);

/** ax² + bx + c aus einem Term oder einer Gleichung (linke minus rechte Seite), nur mit ganzen Nullstellen. */
function wholeRoots(start: ExprNode): { a: number; b: number; c: number; r: number; s: number } | undefined {
  const [x, ...more] = [...variables(start)];
  if (x !== 'x' || more.length) return undefined;
  const e = isRelation(start) && isOp(start, 'Equal') ? add(start.args[0]!, mul(num(-1), start.args[1]!)) : isRelation(start) ? undefined : start;
  const p = e && polyCoeffs(e, 'x');
  if (p?.length !== 3 || p.some((k) => k.den !== 1) || Q.isZero(p[2]!)) return undefined;
  const [c, b, a] = p.map((k) => k.num) as [number, number, number];
  const D = b * b - 4 * a * c;
  const w = Math.round(Math.sqrt(Math.max(D, 0)));
  if (D < 0 || w * w !== D) return undefined;
  const [r, s] = [(-b - w) / (2 * a), (-b + w) / (2 * a)].sort((u, v) => u - v) as [number, number];
  return Number.isInteger(r) && Number.isInteger(s) ? { a, b, c, r, s } : undefined;
}

const bracket = (r: number): string => (r === 0 ? 'x' : `\\left(x${signed(-r)}\\right)`);
const dec = (x: number): string => String(x).replace('.', ',');

/** Quadratische Terme und Gleichungen: mit den echten Nullstellen zu Klammern, Parabel und Scheitel; sonst der allgemeine Text. */
export const quadraticNext =
  (fallback: string): NextText =>
  (core) => {
    const q = core.table || core.choice ? undefined : wholeRoots(core.start);
    if (!q) return fallback;
    const { a, b, c, r, s } = q;
    const term = `${lead(a, 'x^2')}${signed(b, 'x')}${signed(c)}`;
    const solved = isRelation(core.start);
    const front = a === 1 ? '' : a === -1 ? '-' : `${a}`;
    if (r === s) return `Beide Klammern sind gleich: ${tx(`${term}=${front}${bracket(r)}^2`)}. Die Parabel berührt die x-Achse nur an einer Stelle, bei ${r}. Dort liegt auch ihr Scheitel.`;
    const form = tx(`${term}=${front}${s === 0 ? bracket(s) + bracket(r) : bracket(r) + bracket(s)}`);
    return solved
      ? `Alles auf eine Seite gebracht und als Produkt geschrieben: ${form}. An den Lösungen ${r} und ${s} schneidet die Parabel die x-Achse, und genau in der Mitte, bei ${dec((r + s) / 2)}, liegt ihr Scheitel. Kontrolle mit Vieta: Die Summe der Lösungen ist ${r + s}, ihr Produkt ${r * s}${a === 1 && b && c ? '. Das sind die Zahl vor x mit umgedrehtem Vorzeichen und die Zahl am Ende' : ''}.`
      : `Ein Produkt ist nur 0, wenn eine Klammer 0 ist. ${tx(`${term}=0`)} hat also die Lösungen ${r} und ${s}. Dort schneidet die Parabel die x-Achse. In einem Bruch kannst du gleiche Klammern jetzt kürzen.`;
  };
