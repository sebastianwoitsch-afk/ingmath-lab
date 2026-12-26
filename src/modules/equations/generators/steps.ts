/**
 * Auswahl „Welche Zeile folgt?“ (p30): Die erste Formel im Aufgabentext ist die Ausgangszeile, genau eine Antwort hat
 * dieselbe Lösungsmenge. `app/review-p30.test.ts` rechnet das nach.
 */
import { tx } from '@core/learning/generator/ask';
import { which, WHICH, type Line } from '@core/learning/generator/which';
import { prBug } from '../../powers-roots/ids';
import { eqBug as b, eqGen, eqSkill } from '../ids';
import { signed, type Spec } from './common';

const Q1 = 'Welche Zeile folgt daraus?';
const NONE = 'L=\\{\\}';
const minus = (n: number): string => (n < 0 ? `+${-n}` : `-${n}`);

/** v = v₀ + a·t und Verwandte: [Formel, gesucht, richtig, nur ein Summand geteilt, Vorzeichen, Text]. */
const NESTED = [
  ['v=v_0+a\\cdot t', 't', '\\frac{v-v_0}{a}=t', '\\frac{v}{a}=v_0+t', 'v+v_0=a\\cdot t', 'Ein Zug fährt schon mit v₀ und beschleunigt dann gleichmäßig.'],
  ['s=s_0+v\\cdot t', 't', '\\frac{s-s_0}{v}=t', '\\frac{s}{v}=s_0+t', 's+s_0=v\\cdot t', 'Ein Läufer startet mit dem Vorsprung s₀.'],
  ['K=F+p\\cdot n', 'n', '\\frac{K-F}{p}=n', '\\frac{K}{p}=F+n', 'K+F=p\\cdot n', 'Eine Druckerei verlangt den Festpreis F und dazu p Euro je Plakat.'],
  ['l=l_0+k\\cdot F', 'F', '\\frac{l-l_0}{k}=F', '\\frac{l}{k}=l_0+F', 'l+l_0=k\\cdot F', 'Eine Feder ist ohne Last l₀ lang und wird unter der Kraft F länger.'],
  ['T=T_0+a\\cdot h', 'h', '\\frac{T-T_0}{a}=h', '\\frac{T}{a}=T_0+h', 'T+T_0=a\\cdot h', 'Im Bohrloch wird es mit jeder Tiefe h gleichmäßig wärmer.'],
  ['p=p_0+c\\cdot h', 'h', '\\frac{p-p_0}{c}=h', '\\frac{p}{c}=p_0+h', 'p+p_0=c\\cdot h', 'Unter Wasser kommt zum Luftdruck p₀ der Druck durch die Tiefe h dazu.'],
] as const;
const PRODUCTS = [['U', 'R', 'I', 'Spannung ist Widerstand mal Strom.'], ['F', 'm', 'a', 'Kraft ist Masse mal Beschleunigung.'], ['s', 'v', 't', 'Weg ist Geschwindigkeit mal Zeit.'], ['W', 'F', 's', 'Arbeit ist Kraft mal Weg.'], ['P', 'U', 'I', 'Leistung ist Spannung mal Strom.'], ['m', 'c', 'V', 'Masse ist Konzentration mal Volumen.'], ['Q', 'I', 't', 'Ladung ist Strom mal Zeit.'], ['A', 'a', 'b', 'Die Fläche eines Rechtecks ist Länge mal Breite.']] as const;

export const formulaStepGen: Spec = {
  id: eqGen('formula-step'),
  title: 'Formel umstellen: der erste Schritt',
  skills: [eqSkill('formulas')],
  difficulties: [2, 4],
  provokes: [b('inner-before-outer'), b('move-without-sign'), b('divide-coefficient-wrong'), b('reverse-operation')],
  ...WHICH,
  makeCore(rng, d) {
    if (d <= 2) {
      const [p, x, y, text] = rng.pick(PRODUCTS);
      const [f, g] = rng.shuffle([x, y]) as [string, string];
      return which(rng, `${tx(`${p}=${x}\\cdot ${y}`)}. ${text} Gesucht ist ${tx(g)}.`, [`\\frac{${p}}{${f}}=${g}`, `${f} ist ein Faktor, also hilft Teilen.`],
        [[`${p}-${f}=${g}`, `Abziehen hilft nur gegen Plus. ${f} wird aber malgenommen.`, b('divide-coefficient-wrong')], [`${p}\\cdot ${f}=${g}`, 'Mal wird durch Geteilt rückgängig gemacht, nicht durch noch einmal Mal.', b('reverse-operation')]],
        'Schau, welche Rechnung die gesuchte Größe einpackt, und mach das Gegenteil.', Q1);
    }
    const [f, t, right, inner, sign, text] = rng.pick(NESTED);
    return which(rng, `${tx(f)}. ${text} Gesucht ist ${tx(t)}.`, [right, 'Erst den Summanden abziehen, dann teilen: von außen nach innen.'],
      [[inner, 'Beim Teilen muss jeder Summand geteilt werden. Der erste blieb hier ganz.', b('inner-before-outer')], [sign, 'Rechts wird addiert, also ziehst du auf beiden Seiten ab.', b('move-without-sign')]],
      'Pack von außen nach innen aus: Zuerst verschwindet das Plus, danach das Mal.', Q1);
  },
};

export const fractionStepGen: Spec = {
  id: eqGen('fraction-step'),
  title: 'Den Nenner loswerden',
  skills: [eqSkill('fractions')],
  difficulties: [1, 3],
  provokes: [b('reverse-operation'), b('denominator-skips-term')],
  ...WHICH,
  makeCore(rng, d) {
    const [n, k, c] = [rng.int(2, 6), rng.int(1, 9), rng.int(2, 9)];
    if (d <= 1)
      return which(rng, `${tx(`\\frac{x+${k}}{${n}}=${c}`)}. Die Rechnung wurde auf ${n} Leute aufgeteilt, jeder zahlt ${c} €.`, [`x+${k}=${n * c}`, `Zusammen sind es ${n} · ${c} = ${n * c} €.`],
        [[`x+${k}=\\frac{${c}}{${n}}`, `Hier wurde noch einmal geteilt. Du willst aber zurück zum Ganzen, also mal ${n}.`, b('reverse-operation')], [`x+${k * n}=${n * c}`, `Der Zähler steht als Ganzes über der ${n}. Mal ${n} hebt nur den Nenner auf.`]],
        'Geteilt nimmst du mit Mal zurück.', Q1);
    return which(rng, `${tx(`\\frac{x}{${n}}+${k}=${k + c}`)}. Beide Seiten werden mal ${n} genommen.`, [`x+${n * k}=${n * (k + c)}`, `Jeder Summand wird mal ${n} genommen, auch die ${k}.`],
      [[`x+${k}=${n * (k + c)}`, `Die ${k} steht ohne Bruch da, wird aber auch mal ${n} genommen.`, b('denominator-skips-term')], [`x+${k}=\\frac{${k + c}}{${n}}`, `Mal ${n} heißt: auch rechts mal, nicht geteilt.`, b('reverse-operation')]],
      'Mal Hauptnenner trifft jeden Summanden auf beiden Seiten.', Q1);
  },
};

export const quadraticStepGen: Spec = {
  id: eqGen('quadratic-step'),
  title: 'Quadratische Gleichung: Was folgt?',
  skills: [eqSkill('pure-quadratic')],
  difficulties: [2, 3, 4],
  provokes: [b('coefficient-under-root'), b('and-for-or'), b('no-solution-denied'), b('zero-product-nonzero')],
  ...WHICH,
  makeCore(rng, d) {
    const [r, s] = rng.shuffle([1, 2, 3, 4, 5, 6]).slice(0, 2).sort((x, y) => x - y) as [number, number];
    if (d === 2) {
      const k = rng.pick([4, 9]);
      const w = Math.sqrt(k);
      const x = rng.int(2, 6);
      return which(rng, `${tx(`${k}x^2=${k * x * x}`)}. ${k} gleiche quadratische Platten bedecken zusammen ${k * x * x} dm².`, [`x=${x}\\lor x=-${x}`, `Erst durch ${k}: x² = ${x * x}. Dann die Wurzel, mit Plus und Minus.`],
        [[`${k}x=${w * x}\\lor ${k}x=-${w * x}`, `Die Wurzel aus ${k}x² ist ${w}x, nicht ${k}x.`, b('coefficient-under-root')], [`x=${x}`, `Als Länge passt nur ${x}. Die Gleichung selbst hat aber auch die Lösung −${x}.`, b('sqrt-one-root')]],
        'Erst die Zahl vor x² wegteilen, dann die Wurzel ziehen, dann ± schreiben.', Q1);
    }
    if (d === 3) {
      if (rng.chance(0.5))
        return which(rng, `${tx(`(x-${r})(x-${s})=0`)}. Ein Produkt ist null, wenn einer der Faktoren null ist.`, [`x=${r}\\lor x=${s}`, 'Jede der beiden Zahlen löst die Gleichung für sich allein.'],
          [[`x=${r}\\land x=${s}`, `Dieselbe Zahl kann nicht zugleich ${r} und ${s} sein. Es heißt „oder“.`, b('and-for-or')], [`x=-${r}\\lor x=-${s}`, `Setz −${r} ein: Die Klammer wird dann −${2 * r}, nicht 0.`]], 'Zwei Lösungen verbindest du mit „oder“ (∨).', Q1);
      const k = rng.int(2, 9);
      return which(rng, `${tx(`x^2+${k * k}=0`)}. Gerechnet wird mit reellen Zahlen.`, [NONE, `Es müsste x² = −${k * k} sein, aber ein Quadrat ist nie negativ.`],
        [[`x=-${k}`, `Probe: (−${k})² + ${k * k} = ${2 * k * k}, nicht 0.`, b('no-solution-denied')], [`x=${k}\\lor x=-${k}`, `Das wären die Lösungen von x² − ${k * k} = 0.`, b('no-solution-denied')]], 'Ein Quadrat ist nie negativ. „Keine Lösung“ ist dann die richtige Antwort.', Q1);
    }
    // (x − r)(x − s) = c mit ganzen Lösungen: Verschiebung der Parabel
    const [p, q, c] = rng.pick([[1, 2, 6], [2, 3, 2], [1, 3, 8], [2, 5, 4], [1, 4, 10], [3, 4, 12]] as const);
    const [sum, prod] = [p + q, p * q - c];
    return which(rng, `${tx(`(x-${p})(x-${q})=${c}`)}. Rechts steht keine Null.`, [prod === 0 ? `x^2-${sum}x=0` : `x^2-${sum}x${signed(prod)}=0`, 'Ausmultiplizieren und alles auf eine Seite, dann geht es mit der Null weiter.'],
      [[`x-${p}=${c}\\lor x-${q}=${c}`, `Ein Produkt kann ${c} sein, ohne dass ein Faktor ${c} ist, zum Beispiel ${c * 2} · ½.`, b('zero-product-nonzero')], [`x-${p}=0\\lor x-${q}=0`, `Dann wäre das Produkt 0 und nicht ${c}.`, b('zero-product-nonzero')]], 'Faktoren einzeln ansehen darfst du nur, wenn rechts 0 steht.', Q1);
  },
};

export const backSubstitutionGen: Spec = {
  id: eqGen('back-substitution'),
  title: 'Von z zurück zu x',
  skills: [eqSkill('substitution')],
  difficulties: [2, 3],
  provokes: [b('back-substitution')],
  ...WHICH,
  makeCore(rng, d) {
    const u = rng.int(2, 5);
    const v = rng.pick([2, 3, 5, 6, 7].filter((n) => Math.abs(u * u - n) > 1));
    if (d <= 2)
      return which(rng, `${tx(`x^4-${u * u + 1}x^2+${u * u}=0`)}. Mit z = x² ergab die pq-Formel z = 1 und z = ${u * u}.`, [`x=1\\lor x=-1\\lor x=${u}\\lor x=-${u}`, 'Aus jedem positiven z werden zwei Werte für x.'],
        [[`x=1\\lor x=${u * u}`, `Das sind die Werte von z. Setz x = ${u * u} ein: Links kommt nicht 0 heraus.`, b('back-substitution')], [`x=1\\lor x=${u}`, 'Beim Wurzelziehen fehlen die negativen Zahlen.', b('sqrt-one-root')]], 'z = x² rückwärts: x² = z lösen, mit Plus und Minus.', Q1);
    return which(rng, `${tx(`x^4${minus(u * u - v)}x^2-${u * u * v}=0`)}. Mit z = x² ergab die pq-Formel z = ${u * u} und z = −${v}.`, [`x=${u}\\lor x=-${u}`, `x² = −${v} hat keine Lösung, x² = ${u * u} hat zwei.`],
      [[`x=${u * u}\\lor x=-${v}`, 'Das sind die Werte von z, nicht von x.', b('back-substitution')], [`x=${u}\\lor x=-${u}\\lor x=-\\sqrt{${v}}`, `Aus x² = −${v} folgt nichts, denn ein Quadrat ist nie negativ.`, b('no-solution-denied')]], 'Ein negatives z liefert kein x.', Q1);
  },
};

export const rationalStepGen: Spec = {
  id: eqGen('rational-step'),
  title: 'Kehrwert richtig nehmen',
  skills: [eqSkill('rational')],
  difficulties: [2, 4],
  provokes: [b('termwise-reciprocal')],
  ...WHICH,
  makeCore(rng, d) {
    const [m, n] = rng.pick([[2, 3], [3, 6], [4, 12], [2, 5], [6, 3], [3, 4], [10, 15], [4, 6]] as const);
    const story = rng.chance(0.5) ? `Zwei Pumpen brauchen allein ${m} und ${n} Stunden, zusammen x Stunden.` : `Zwei Widerstände mit ${m} Ω und ${n} Ω liegen parallel, der Gesamtwiderstand ist x.`;
    const [a, c] = [m + n, m * n];
    if (d <= 2)
      return which(rng, `${tx(`\\frac{1}{x}=\\frac{1}{${m}}+\\frac{1}{${n}}`)}. ${story}`, [`x=\\frac{${c}}{${a}}`, `Erst zusammenfassen: ${a}/${c}. Dann umdrehen.`],
        [[`x=${m}+${n}`, `Zusammen kann es nicht mehr sein als ${Math.min(m, n)}. Der Kehrwert gilt für die ganze Seite.`, b('termwise-reciprocal')], [`x=\\frac{${a}}{${c}}`, 'Das ist noch 1/x. Dreh den Bruch noch um.']], 'Erst die Summe zu einem Bruch machen, dann den Kehrwert nehmen.', Q1);
    const k = rng.int(1, 4);
    return which(rng, `${tx(`\\frac{1}{x+${k}}=\\frac{1}{${m}}+\\frac{1}{${n}}`)}. Rechts stehen zwei Brüche, links einer (x ist nicht −${k}).`, [`x+${k}=\\frac{${c}}{${a}}`, `Rechts erst zusammenfassen: ${a}/${c}. Dann beide Seiten umdrehen.`],
      [[`x+${k}=${m}+${n}`, 'Hier wurde jeder Bruch einzeln umgedreht. Das ändert die Summe.', b('termwise-reciprocal')], [`x+${k}=\\frac{${a}}{${c}}`, 'Links wurde umgedreht, rechts nicht.', b('one-side-only')]], 'Der Kehrwert gilt immer für eine ganze Seite.', Q1);
  },
};

export const ineqQuadraticSetGen: Spec = {
  id: eqGen('ineq-quadratic-set'),
  title: 'Parabel: innen oder außen?',
  skills: [eqSkill('ineq-quadratic')],
  difficulties: [2, 4],
  provokes: [b('parabola-side'), b('ineq-square-root'), b('ineq-no-flip')],
  ...WHICH,
  makeCore(rng, d) {
    const [r, s] = rng.shuffle([-4, -3, -2, -1, 1, 2, 3, 4, 5]).slice(0, 2).sort((x, y) => x - y) as [number, number];
    const less = rng.chance(0.5);
    if (d <= 2) {
      const [inside, outside] = [`${r}\\le x\\le ${s}`, `x\\le ${r}\\lor x\\ge ${s}`];
      const [p, q] = [-(r + s), r * s];
      if (p === 0) return ineqQuadraticSetGen.makeCore(rng, d, 'scratchpad');
      return which(rng, `${tx(`x^2${p === 1 ? '+' : p === -1 ? '-' : signed(p)}x${signed(q)}${less ? '\\le ' : '\\ge '}0`)}. Die Nullstellen sind ${r} und ${s}, die Parabel ist nach oben offen.`, [less ? inside : outside, less ? 'Zwischen den Nullstellen liegt die Kurve unter der x-Achse.' : 'Links und rechts von den Nullstellen liegt die Kurve über der x-Achse.'],
        [[less ? outside : inside, `Setz eine Zahl ${less ? 'weit draußen' : 'aus der Mitte'} ein: Das Vorzeichen passt nicht.`, b('parabola-side')], [less ? `x\\le ${s}` : `x\\ge ${s}`, 'Die zweite Grenze fehlt.', b('ineq-square-root')]], 'Nach oben offen: innen negativ, außen positiv.', Q1);
    }
    const k = rng.int(2, 7);
    if (rng.chance(0.5))
      return which(rng, `${tx(`x^2<${k * k}`)}. Gesucht sind alle Zahlen, deren Quadrat kleiner als ${k * k} ist.`, [`-${k}<x<${k}`, `Auch −${k + 1} hat ein zu großes Quadrat, deshalb gibt es zwei Grenzen.`],
        [[`x<${k}`, `Setz x = −${k + 1} ein: Das Quadrat ist ${(k + 1) ** 2}.`, b('ineq-square-root')], [`x<-${k}\\lor x>${k}`, 'Setz 0 ein: 0 ist kleiner und müsste dabei sein.', b('parabola-side')]], 'Kleiner beim Quadrat heißt zwischen Minus und Plus.', Q1);
    return which(rng, `${tx(`-x^2+${k * k}>0`)}. Im nächsten Schritt sollen das Minus und die Zahl weg.`, [`x^2<${k * k}`, 'Mal −1 dreht das Zeichen um.'],
      [[`x^2>${k * k}`, 'Beim Malnehmen mit −1 dreht sich das Zeichen. Probe mit x = 0.', b('ineq-no-flip')], [`x^2<-${k * k}`, `Die ${k * k} wechselt nur einmal die Seite und wird dann auch mal −1 genommen.`, b('move-without-sign')]], 'Mal oder durch eine negative Zahl dreht das Zeichen um.', Q1);
  },
};

export const ineqAbsoluteSetGen: Spec = {
  id: eqGen('ineq-absolute-set'),
  title: 'Abstand: innen oder außen?',
  skills: [eqSkill('ineq-absolute')],
  difficulties: [2, 4],
  provokes: [b('distance-side'), b('ineq-no-flip')],
  ...WHICH,
  makeCore(rng, d) {
    const [m, r] = [rng.int(5, 12), rng.int(1, 4)];
    if (d <= 2) {
      const less = rng.chance(0.6);
      const [inside, outside] = [`${m - r}<x<${m + r}`, `x<${m - r}\\lor x>${m + r}`];
      return which(rng, `${tx(`\\left|x-${m}\\right|${less ? '<' : '>'}${r}`)}. ${less ? `Ein Bolzen darf weniger als ${r} mm von ${m} mm abweichen.` : `Aussortiert wird, was mehr als ${r} mm von ${m} mm abweicht.`}`, [less ? inside : outside, less ? `Weniger als ${r} von der ${m} entfernt heißt: dazwischen.` : `Mehr als ${r} von der ${m} entfernt heißt: außerhalb.`],
        [[less ? outside : inside, less ? `Setz x = ${m} ein: Der Abstand ist 0, das passt. Die ${m} muss also dabei sein.` : `Setz x = ${m} ein: Der Abstand ist 0, das ist nicht größer als ${r}.`, b('distance-side')], [less ? `x<${m + r}` : `x>${m + r}`, 'Der Abstand zählt in beide Richtungen, also gibt es zwei Grenzen.', b('abs-one-case')]], '|x − m| ist der Abstand von m.', Q1);
    }
    const [k, a, c] = [rng.int(2, 4), rng.int(1, 4), rng.int(1, 5)];
    return which(rng, `${tx(`-${k * a}<-${k}x\\land -${k}x<${k * c}`)}. Beide Ungleichungen werden durch −${k} geteilt.`, [`x<${a}\\land x>-${c}`, 'Durch eine negative Zahl geteilt, drehen sich beide Zeichen um.'],
      [[`x>${a}\\land x<-${c}`, `Keine Zahl ist zugleich größer als ${a} und kleiner als −${c}. Die Zeichen müssen sich drehen.`, b('ineq-no-flip')], [`x<-${a}\\land x>${c}`, `−${k * a} : (−${k}) ist +${a}.`, b('negative-divisor')]], 'Beim Teilen durch eine negative Zahl dreht sich jedes Zeichen um.', Q1);
  },
};

export const ineqRationalCaseGen: Spec = {
  id: eqGen('ineq-rational-case'),
  title: 'Bruchungleichung: der negative Fall',
  skills: [eqSkill('ineq-rational')],
  difficulties: [2, 4],
  provokes: [b('ineq-no-flip')],
  ...WHICH,
  makeCore(rng, d) {
    const k = rng.int(2, 7);
    const c = rng.int(1, k);
    const p = d <= 2 ? 0 : rng.int(1, 6);
    const den = p ? `x-${p}` : 'x';
    const rhs = p ? `${k}(x-${p})` : `${k}x`;
    return which(rng, `Fall 2: Es gilt ${tx(`x<${p}`)}, der Nenner ist also negativ. ${tx(`\\frac{${c}}{${den}}<${k}`)} wird mit dem Nenner malgenommen.`, [`${c}>${rhs}`, 'Der Nenner ist negativ, darum dreht sich das Zeichen um.'],
      [[`${c}<${rhs}`, `Das gilt nur im Fall x > ${p}. Hier ist der Nenner negativ.`, b('ineq-no-flip')], [`${c}>${k}`, 'Auch die rechte Seite wird mit dem Nenner malgenommen.', b('one-side-only')]], 'Ist der Nenner negativ, dreht sich beim Malnehmen das Zeichen um.', 'Welche Zeile gilt in diesem Fall?');
  },
};

export const expStepGen: Spec = {
  id: eqGen('exp-step'),
  title: 'Exponentialgleichung: Was folgt?',
  skills: [eqSkill('exp-equations')],
  difficulties: [2, 4],
  provokes: [prBug('log-power-outside'), b('no-solution-denied'), b('ln-one-summand')],
  ...WHICH,
  makeCore(rng, d) {
    const [a, c] = [rng.int(2, 5), rng.pick([6, 7, 10, 11, 13, 20])];
    if (d <= 2)
      return which(rng, `${tx(`${a}^x=${c}`)}. Beide Seiten werden logarithmiert.`, [`x\\cdot\\ln(${a})=\\ln(${c})`, 'Die Hochzahl springt als Faktor vor den Logarithmus.'],
        [[`(\\ln(${a}))^x=\\ln(${c})`, 'Das x darf nicht als Hochzahl stehen bleiben, es wird zum Faktor.', prBug('log-power-outside')], [`x=\\frac{${c}}{${a}}`, `Die ${a} ist kein Faktor vor dem x, sie ist die Basis.`]], 'ln(aˣ) = x · ln a. So kommt das x herunter.', Q1);
    if (rng.chance(0.5))
      return which(rng, `${tx(`e^x+${a}=0`)}. Ein Term mit eˣ ist immer größer als 0.`, [NONE, `Es müsste eˣ = −${a} sein. eˣ ist aber immer positiv.`],
        [[`x=-\\ln(${a})`, `Probe: e hoch −ln ${a} ist 1/${a}, nicht −${a}.`, b('no-solution-denied')], ['x=0', `e⁰ ist 1, links stünde also ${a + 1}.`, b('no-solution-denied')]], 'eˣ ist nie 0 und nie negativ.', Q1);
    const k = rng.int(2, 4);
    return which(rng, `${tx(`${k}e^x=${k * c}`)}. Gesucht ist x.`, [`x=\\ln(${c})`, `Erst durch ${k} teilen: eˣ = ${c}.`],
      [[`\\ln(${k})+x=${k * c}`, 'Logarithmiert wurde nur links. Rechts fehlt der ln.', b('ln-one-summand')], [`x=\\frac{\\ln(${k * c})}{${k}}`, `Die ${k} ist ein Faktor vor der Potenz, keine Zahl in der Hochzahl. Teil zuerst durch ${k}.`]], 'Erst die e-Potenz allein stellen, dann ln auf beide Seiten.', Q1);
  },
};

export const absoluteStepGen: Spec = {
  id: eqGen('absolute-step'),
  title: 'Betrag: zwei Lösungen, eine oder keine?',
  skills: [eqSkill('absolute')],
  difficulties: [2, 4],
  provokes: [b('no-solution-denied'), b('abs-one-case')],
  ...WHICH,
  makeCore(rng, d) {
    const [m, r] = [rng.int(1, 6), rng.int(2, 7)];
    if (d >= 4 || rng.chance(0.5)) {
      const c = rng.int(1, 5);
      const shown = d >= 4 ? `\\left|x-${m}\\right|+${c + r}=${c}` : `\\left|x-${m}\\right|=-${r}`;
      return which(rng, `${tx(shown)}. Der Betrag ist der Abstand der Zahl x von ${m}.`, [NONE, d >= 4 ? `Umgestellt steht da |x − ${m}| = −${r}. Einen negativen Abstand gibt es nicht.` : 'Einen negativen Abstand gibt es nicht.'],
        [[`x=${m + r}\\lor x=${m - r}`, `Beide sind ${r} von der ${m} entfernt, nicht −${r}.`, b('no-solution-denied')], [`x=${m - r}`, `Probe: |${m - r} − ${m}| = ${r}, nicht −${r}.`.replace('|-', '|−'), b('no-solution-denied')]], 'Ein Betrag ist nie negativ. Steht rechts eine negative Zahl, gibt es keine Lösung.', Q1);
    }
    return which(rng, `${tx(`\\left|x-${m}\\right|=${r}`)}. Der Betrag ist der Abstand der Zahl x von ${m}.`, [`x=${m + r}\\lor x=${m - r}`, `Beide Zahlen sind genau ${r} von der ${m} entfernt.`],
      [[`x=${m + r}`, 'Es gibt auch eine Zahl auf der anderen Seite.', b('abs-one-case')], [`x=${m + r}\\land x=${m - r}`, 'Eine Zahl kann nicht beides zugleich sein. Es heißt „oder“.', b('and-for-or')]], 'Ein Abstand geht in zwei Richtungen.', Q1);
  },
};

export const absEqualGen: Spec = {
  id: eqGen('abs-equal'),
  title: 'Betrag gleich Betrag',
  skills: [eqSkill('abs-multiple')],
  difficulties: [2, 4],
  provokes: [b('abs-one-case')],
  ...WHICH,
  makeCore(rng, d) {
    const [p, q] = rng.shuffle([1, 2, 3, 4, 5, 6, 7]).slice(0, 2) as [number, number];
    const k = d <= 2 ? 1 : rng.int(2, 3);
    const kx = k === 1 ? 'x' : `${k}x`;
    const right: Line = [`${kx}-${p}=x+${q}\\lor ${kx}-${p}=-(x+${q})`, 'Gleicher Betrag heißt: Die Terme sind gleich, oder sie unterscheiden sich nur im Vorzeichen.'];
    return which(rng, `${tx(`\\left|${kx}-${p}\\right|=\\left|x+${q}\\right|`)}. Links und rechts steht je ein Betrag.`, right,
      [[`${kx}-${p}=x+${q}`, 'Der Fall mit verschiedenen Vorzeichen fehlt.', b('abs-one-case')], [`${kx}-${p}=-x+${q}`, `Das Minus gehört vor die ganze Klammer: −(x + ${q}).`]], 'Zwei gleiche Beträge: einmal gleich, einmal entgegengesetzt.', Q1);
  },
};

export const EQ_STEP_GENERATORS: readonly Spec[] = [formulaStepGen, fractionStepGen, quadraticStepGen, backSubstitutionGen, rationalStepGen, ineqQuadraticSetGen, ineqAbsoluteSetGen, ineqRationalCaseGen, expStepGen, absoluteStepGen, absEqualGen];
