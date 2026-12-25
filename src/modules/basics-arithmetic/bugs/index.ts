/** Fehlermuster Grundrechnen. Muster ohne Umformung (`mutate` leer) erkennt die App an typischen Fehlwerten. */
import { mutateEverywhere, type LocalMutation } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, isNum, isOp, mul, numR } from '@core/math/ast';
import * as Q from '@core/math/rational';
import { asLatex, type ExprNode, type Rational } from '@core/math/types';
import { grBug, grSkill } from '../ids';

const pattern = (slug: string, title: string, category: BugPattern['category'], misconception: string, wrong: string, right: string, skill: string, local?: (n: ExprNode) => readonly LocalMutation[]): BugPattern => ({
  id: grBug(slug),
  title,
  category,
  misconception,
  wrongLaw: asLatex(wrong),
  correctLaw: asLatex(right),
  applicableTo: ['expression'],
  remediationSkills: [grSkill(skill)],
  mutate: (ast) => (local ? mutateEverywhere(ast, grBug(slug), local) : []),
});

export const GR_BUG_PATTERNS: readonly BugPattern[] = [
  pattern('minus-minus', 'Zwei Minus nicht zu Plus gemacht', 'sign', 'Eine negative Zahl abzuziehen heißt, sie dazuzuzählen: Wer 5 € Schulden erlassen bekommt, hat 5 € mehr.', '4-(-5)=4-5', '4-(-5)=4+5', 'signed', (n) =>
    isOp(n, 'Negate') && isNum(n.args[0]!) && n.args[0].value.num < 0 ? [{ buggy: n.args[0], correct: numR(Q.neg(n.args[0].value)) }] : [],
  ),
  pattern('sign-product', 'Minus mal Minus als Minus gerechnet', 'sign', 'Jedes Minus dreht die Richtung um. Zweimal umgedreht zeigt wieder nach vorn, also ist das Ergebnis positiv.', '(-3)\\cdot(-6)=-18', '(-3)\\cdot(-6)=18', 'signed', (n) => {
    if (!isOp(n, 'Multiply') || !n.args.every(isNum)) return [];
    const xs = n.args.map((a) => a.value);
    if (xs.filter((x) => x.num < 0).length !== 2) return [];
    const v = xs.reduce(Q.mul, Q.ONE);
    return [{ buggy: numR(Q.neg(v)), correct: numR(v) }];
  }),
  pattern('left-to-right', 'Von links nach rechts statt Punkt vor Strich', 'order-of-operations', 'Mal und Geteilt kommen vor Plus und Minus, auch wenn sie weiter rechts stehen.', '20-2\\cdot 3=18\\cdot 3', '20-2\\cdot 3=20-6', 'order', (n) => {
    if (!isOp(n, 'Add') || n.args.length < 2 || !isNum(n.args[0]!)) return [];
    const [a, b, ...rest] = n.args as [typeof n.args[0] & { value: Rational }, ExprNode, ...ExprNode[]];
    const minus = isOp(b, 'Negate');
    const p = minus ? b.args[0]! : b;
    if (!isOp(p, 'Multiply') || !isNum(p.args[0]!)) return [];
    const first = Q.add(a.value, minus ? Q.neg(p.args[0].value) : p.args[0].value);
    const merged = mul(numR(first), ...p.args.slice(1));
    return [{ buggy: rest.length ? add(merged, ...rest) : merged }];
  }),
  pattern('gcd-lcm-swapped', 'ggT und kgV verwechselt', 'counting', 'Der ggT steckt in beiden Zahlen, er ist höchstens so groß wie die kleinere. Das kgV enthält beide Zahlen, es ist mindestens so groß wie die größere.', '\\text{ggT}(4,6)=12', '\\text{ggT}(4,6)=2', 'divisors'),
  pattern('decimal-places', 'Kommastellen falsch gezählt', 'counting', 'Beim Malnehmen zählen die Stellen hinter dem Komma beider Zahlen zusammen. Beim Teilen verschiebst du das Komma in beiden Zahlen gleich weit.', '0{,}4\\cdot 0{,}03=0{,}12', '0{,}4\\cdot 0{,}03=0{,}012', 'decimals'),
  pattern('longer-is-bigger', 'Lange Dezimalzahl für größer gehalten', 'counting', 'Es zählt die erste Stelle, an der sich die Zahlen unterscheiden. Mehr Stellen machen eine Zahl nicht größer.', '0{,}45>0{,}5', '0{,}45<0{,}5', 'decimals'),
  pattern('cut-off', 'Abgeschnitten statt gerundet', 'counting', 'Beim Runden entscheidet die nächste Ziffer: Ab 5 wird aufgerundet. Einfach abschneiden macht das Ergebnis zu klein.', '3{,}78\\approx 3{,}7', '3{,}78\\approx 3{,}8', 'rounding'),
  pattern('percent-shift', 'Komma bei Prozent falsch verschoben', 'counting', 'Prozent heißt Hundertstel. Das Komma wandert deshalb genau zwei Stellen.', '0{,}05=50\\,\\%', '0{,}05=5\\,\\%', 'fraction-percent'),
  pattern('percent-base', 'Prozent vom falschen Grundwert', 'counting', 'Der Rabatt bezog sich auf den alten Preis. Wer vom neuen Preis aus Prozente dazurechnet, nimmt den falschen Grundwert.', '85+15\\,\\%\\text{ von }85=97{,}75', '\\frac{85}{0{,}85}=100', 'percent'),
  pattern('percent-add', 'Prozente nacheinander einfach addiert', 'counting', 'Die zweite Änderung wirkt auf den schon geänderten Wert. Deshalb werden die Faktoren malgenommen, nicht die Prozente addiert.', '+20\\,\\%,\\ -20\\,\\%:\\ \\pm 0', '1{,}2\\cdot 0{,}8=0{,}96', 'percent'),
  pattern('inverse-proportion', 'Umgekehrten Zusammenhang wie einen gleichmäßigen gerechnet', 'counting', 'Frag zuerst: Wird es mehr oder weniger? Mehr Maschinen brauchen weniger Zeit, also wird geteilt statt malgenommen.', '3\\to 8,\\ 4\\to 10{,}67', '3\\to 8,\\ 4\\to 6', 'rule-of-three'),
  pattern('power-ten-sign', 'Hochzahl der Zehnerpotenz mit falschem Vorzeichen', 'power-laws', 'Eine kleine Zahl unter 1 hat eine negative Hochzahl, eine große eine positive.', '0{,}00025=2{,}5\\cdot 10^4', '0{,}00025=2{,}5\\cdot 10^{-4}', 'powers-of-ten'),
  pattern('unit-square', 'Fläche oder Volumen wie eine Länge umgerechnet', 'counting', 'Ein Quadratzentimeter ist 10 mm breit und 10 mm hoch, das sind 100 Quadratmillimeter. Bei Volumen kommt die Zehn dreimal vor.', '3\\,\\text{cm}^2=30\\,\\text{mm}^2', '3\\,\\text{cm}^2=300\\,\\text{mm}^2', 'units'),
];
