/** Fehlermuster Grundrechnen. Muster ohne Umformung (`mutate` leer) erkennt die App an typischen Fehlwerten. */
import { mutateEverywhere, type LocalMutation } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { add, isNum, isOp, mul, num, numR } from '@core/math/ast';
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
  pattern('right-to-left', 'Bei Minus oder Geteilt hinten angefangen', 'order-of-operations', 'Bei lauter Minus oder lauter Geteilt gehst du von links nach rechts. Du hast 10 €, gibst 3 € aus und danach noch 2 €: Es bleiben 5 €. Rechnest du 3 − 2 zuerst, hättest du insgesamt nur 1 € ausgegeben. Die Klammer, die das erlauben würde, steht nicht da.', '10-3-2=10-(3-2)', '10-3-2=7-2', 'order', (n) => {
    if (isOp(n, 'Divide') && isOp(n.args[0]!, 'Divide')) {
      const [a, b, c] = [...n.args[0].args, n.args[1]!] as [ExprNode, ExprNode, ExprNode];
      if (![a, b, c].every((x) => isNum(x) && x.value.den === 1 && x.value.num !== 0)) return [];
      const [p, q, r] = [a, b, c].map((x) => (x as { value: Rational }).value.num) as [number, number, number];
      return p % q === 0 && Math.abs(r) !== 1 ? [{ buggy: num(p * r, q), correct: num(p, q * r) }] : [];
    }
    if (!isOp(n, 'Add') || n.args.length < 3) return [];
    const v = (x: ExprNode): Rational | undefined => (isNum(x) ? x.value : isOp(x, 'Negate') && isNum(x.args[0]!) ? Q.neg(x.args[0].value) : undefined);
    return n.args.slice(1, -1).flatMap((x, k) => {
      const i = k + 1;
      const [b, c] = [v(x), v(n.args[i + 1]!)];
      if (!b || !c || b.num >= 0) return [];
      // a − b − c als a − (b − c), a − b + c als a − (b + c)
      return [{ buggy: add(...n.args.slice(0, i), numR(Q.add(b, Q.neg(c))), ...n.args.slice(i + 2)), correct: n }];
    });
  }),
  pattern('minutes-decimal', 'Stunden mit Komma als Minuten gelesen', 'counting', 'Hinter dem Komma stehen Zehntel einer Stunde, keine Minuten. 1,5 Stunden sind eine und eine halbe Stunde. Ein Film mit 1,5 h läuft also 1 h 30 min. Eine Stunde hat 60 Minuten und nicht 100, deshalb rechnest du 0,5 · 60 = 30.', '1{,}5\\,\\text{h}=1\\,\\text{h}\\ 50\\,\\text{min}', '1{,}5\\,\\text{h}=1\\,\\text{h}\\ 30\\,\\text{min}', 'units'),
  pattern('speed-direction', 'Bei km/h und m/s in die falsche Richtung gerechnet', 'counting', 'Mit 72 km/h fährt ein Auto über die Landstraße. In einer Sekunde kommt es 20 Meter weit, nicht 259 Meter. Eine Sekunde ist viel kürzer als eine Stunde, darum wird die Zahl von km/h nach m/s kleiner: durch 3,6. Zurück geht es mit mal 3,6.', '72\\,\\tfrac{\\text{km}}{\\text{h}}=259{,}2\\,\\tfrac{\\text{m}}{\\text{s}}', '72\\,\\tfrac{\\text{km}}{\\text{h}}=20\\,\\tfrac{\\text{m}}{\\text{s}}', 'units'),
  pattern('unit-direction', 'Einheit in die falsche Richtung umgerechnet', 'counting', 'Ein Werkstück bleibt gleich lang, egal womit du misst. Misst du in großen Schritten, brauchst du wenige, misst du in kleinen, brauchst du viele. 500 mm sind also 0,5 m. 500 000 m wären 500 km, weiter als von München nach Leipzig.', '500\\,\\text{mm}=500000\\,\\text{m}', '500\\,\\text{mm}=0{,}5\\,\\text{m}', 'units'),
  pattern('prefix-step', 'Falsche Stufe zwischen zwei Einheiten', 'counting', 'Von Millimeter zu Meter und von Mikrometer zu Millimeter sind es jeweils drei Stellen, also Faktor 1000. Die 100 gehört zu Zentimeter und Meter. Auf einem Meterstab siehst du es: 100 lange Zentimeterstriche, und jeder Zentimeter ist noch einmal in 10 Millimeter geteilt.', '1\\,\\text{m}=100\\,\\text{mm}', '1\\,\\text{m}=1000\\,\\text{mm}', 'units'),
  pattern('unit-mismatch', 'Formel passt nicht zur Einheit', 'counting', 'Einheiten rechnest du mit wie Zahlen: malnehmen, teilen, kürzen, quadrieren. Bleibt am Ende nicht die Einheit der gesuchten Größe übrig, ist die Formel falsch.', 't=v\\cdot s', 't=\\frac{s}{v}', 'unit-check'),
  pattern('implausible', 'Unmögliches Ergebnis nicht bemerkt', 'counting', 'Frag dich vor dem Abhaken: Muss es größer oder kleiner werden, und zwischen welchen Werten liegt es? Ein Mittelwert kann zum Beispiel nie größer sein als der größte Wert.', '0{,}8\\cdot 45=56{,}25', '0{,}8\\cdot 45=36', 'plausible'),
  /* Die fünf Riesen: Fehler, die erst bei großen Zahlen auftauchen */
  pattern('zero-lost', 'Beim Malnehmen eine Null verloren', 'counting', 'Jede Null der beiden Zahlen gehört auch ins Ergebnis. 30 Kisten mit je 1 200 Schrauben: 12 mal 3 ist 36, dazu zwei Nullen und eine Null, also 36 000. Bei 3 600 wären in jeder Kiste nur 120 Schrauben.', '1200\\cdot 30=3600', '1200\\cdot 30=36000', 'quick-times'),
  pattern('zeros-half', 'Beim Quadrieren die Nullen nicht verdoppelt', 'power-laws', 'Hoch 2 heißt mal sich selbst. Die Nullen kommen also zweimal vor. Ein Feld von 300 m mal 300 m hat 90 000 Quadratmeter. 900 Quadratmeter wären nur ein großer Garten.', '300^2=900', '300^2=90000', 'powers-of-ten'),
  pattern('quotient-gap', 'Beim Teilen die Null in der Mitte vergessen', 'counting', 'Passt der Teiler an einer Stelle nicht hinein, schreibst du dort eine 0 und nimmst die nächste Ziffer dazu. 3 612 Dübel auf 6 Kartons: 36 durch 6 ist 6, die 1 reicht nicht für 6, also 0, dann 12 durch 6 ist 2. In jeden Karton kommen 602.', '3612:6=62', '3612:6=602', 'divisors'),
  pattern('carry-lost', 'Den Übertrag vergessen', 'counting', 'Kommen an einer Stelle mehr als 9 zusammen, wandert eine 1 zur nächsten Stelle nach links. 6 Einer und 8 Einer sind 14: 4 bleiben stehen, ein Zehner wandert weiter.', '478+256=624', '478+256=734', 'signed'),
  pattern('round-early', 'Mitten in der Rechnung gerundet', 'counting', 'Jede Rundung unterwegs wird mitgerechnet und dabei größer. Zwei Drittel von 600 sind genau 400. Wer aus zwei Dritteln gleich 0,7 macht, landet bei 420. Gerundet wird erst das Ergebnis.', '\\frac{2}{3}\\cdot 600=0{,}7\\cdot 600=420', '\\frac{2}{3}\\cdot 600=400', 'rounding'),
];
