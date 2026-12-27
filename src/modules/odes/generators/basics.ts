/** Einordnen, Probe, Trennen vorbereiten, C bestimmen. */
import { askCore } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { dgBug as B, dgGen, dgSkill } from '../ids';
import { ALL, ex, frac, lead, m, nz, par, q, signed, type Spec, VALUES } from './common';

const OP = B('order-power');
const XN = B('x-nonlinear');
const prime = (n: number): string => `y${"'".repeat(n)}`;
export const classifyOrder: Spec = {
  id: dgGen('classify-order'), title: 'Welche Ordnung hat die Gleichung?', skills: [dgSkill('classify')], difficulties: ALL, provokes: [OP], ...VALUES,
  makeCore(rng, d) {
    const [a, b, c] = [rng.int(2, 9), nz(rng, -9, 9), rng.int(2, 9)];
    const [n, e] = [d === 1 ? rng.int(1, 3) : d === 2 ? rng.int(1, 2) : rng.int(1, 3), d === 1 ? 1 : rng.int(4, 5)];
    const top = n === 1 ? (d === 1 ? `${prime(1)}${signed(b, 'y')}` : `y'${signed(b, `y^${e}`)}`) : d === 1 ? `${prime(n)}${signed(b, "y'")}` : `${prime(n)}${signed(b, `(y')^${e}`)}`;
    const eq = d === 1 ? `${top}=${c}x` : d === 2 ? `${top}=${c}x` : d === 3 ? `${lead(a, 'x^7')}\\cdot ${prime(n)}${signed(b, n === 1 ? `y^${e}` : `(y')^${e}`)}=0` : d === 4 ? `(${prime(n)})^${e}${signed(b, 'y')}=${rng.pick(['\\sin(x)', 'x^6', 'e^x'])}` : `${lead(a, `(${prime(n)})^${e}`)}${signed(b, n > 1 ? `(${prime(n - 1)})^6` : 'y^6')}=x^${c}`;
    const high = d === 1 ? [] : [[e, 'Das ist eine Hochzahl. Die Ordnung zählt die Striche.', OP] as const];
    return askCore({
      instruction: `Welche Ordnung hat die Differenzialgleichung ${m(eq)}?`,
      find: [{ name: '\\text{Ordnung}', value: n, wrong: [...high, [n + e, 'Striche und Hochzahlen werden nicht zusammengezählt.', OP], [0, 'Sobald ein Strich vorkommt, ist die Ordnung mindestens 1.'], ...(d === 3 ? [[7, 'Die Hochzahl von x spielt keine Rolle.', OP] as const] : []), ...(d === 5 ? [[6, 'Die Hochzahl zählt nicht, nur die Striche.', OP] as const] : [])] }],
      hints: ['Such das y mit den meisten Strichen. Hochzahlen und x sind egal.', `Die meisten Striche hat ${m(prime(n))}.`],
      solution: `Höchste Ableitung ist ${m(prime(n))}, also Ordnung ${n}.`,
    });
  },
};
type Row = readonly [tex: string, why: string, bug?: typeof OP];
export const classifyKind: Spec = {
  id: dgGen('classify-kind'), title: 'Linear, homogen, trennbar?', skills: [dgSkill('classify')], difficulties: [1, 3, 5], provokes: [XN], ...VALUES,
  makeCore(rng, d) {
    const [a, b, c, n] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9), rng.int(2, 5)];
    const pick = (right: Row, wrong: readonly Row[], question: string, explanation: string) => choiceCore({
      instruction: 'Vier Differenzialgleichungen, eine Frage:', question, explanation,
      options: shuffle(rng, [{ text: m(right[0]), correct: true, feedback: `Richtig. ${right[1]}` }, ...wrong.map(([t, feedback, bug]) => ({ text: m(t), correct: false, feedback, ...(bug ? { bug } : {}) }))]),
    });
    if (d === 1) {
      const linear = rng.pick<Row>([[`y'+x^${n}\\cdot y=${c}`, 'x darf beliebig hoch stehen, nur y nicht.'], [`y'=\\sin(x)\\cdot y+${c}`, 'Der Sinus hängt nur an x.'], [`y'${signed(a, 'y')}=e^{${b}x}`, 'y und y′ kommen einzeln und in der ersten Potenz vor.']]);
      if (rng.chance(0.4)) return pick([`y'+${a}y^${n}=${c}x`, `Das y steht hoch ${n}.`], [[`y'+${b}x^${n}\\cdot y=0`, 'x hoch irgendetwas stört nicht. Entscheidend ist y, und das steht hier einzeln.', XN], [`y'+${c}y=\\sin(${b}x)`, 'Der Sinus hängt nur an x, das ist erlaubt.', XN], [`${a}y'-y=e^{${n}x}`, 'y und y′ kommen beide in der ersten Potenz vor.']], 'Welche ist nicht linear?', 'Linear heißt: y, y′, y″ kommen nur einzeln und in der ersten Potenz vor. x darf machen, was es will.');
      return pick(linear, [[`y'+${a}y^${n}=${c}x`, `Hier steht y hoch ${n}.`], [`y\\cdot y'=${b}x`, 'y und y′ sind miteinander malgenommen.'], [`y'=${a}\\sin(y)`, 'Der Sinus greift hier nach y, nicht nach x.']], 'Welche ist linear?', 'Linear heißt: y, y′, y″ kommen nur einzeln und in der ersten Potenz vor. x darf machen, was es will.');
    }
    if (d === 3) return pick(rng.pick<Row>([[`y'+${a}x^${n}\\cdot y=0`, 'Alle Summanden enthalten y oder y′.'], [`${b}y'=${a}y`, 'Nach links gebracht bleibt rechts 0.'], [`y'-\\cos(x)\\cdot y=0`, 'Alle Summanden enthalten y oder y′.']]), [[`y'+${a}y=${c}`, `Die ${c} steht ohne y da. Das ist ein Störglied.`], [`y'+x\\cdot y=${b}x`, `Rechts steht ${m(`${b}x`)} ohne y, also ein Störglied.`], [`y'+${b}y^${n}=0`, `Rechts steht zwar 0, aber wegen ${m(`y^${n}`)} ist die Gleichung nicht linear.`]], 'Welche ist linear und homogen?', 'Homogen heißt: kein Summand ohne y. Was ohne y übrig bleibt, heißt Störglied. Setz zur Kontrolle y = 0 ein, dann muss 0 = 0 dastehen.');
    return pick(rng.pick<Row>([[`y'=${a}x\\cdot y^${n}`, 'Rechts steht ein x-Teil mal einem y-Teil.'], [`y'=${a}x\\cdot(y-${b})`, 'Der x-Teil und die Klammer mit y sind malgenommen.'], [`y'=x^${n}\\cdot y+${c}y`, `Klammere y aus: ${m(`(x^${n}+${c})\\cdot y`)}. Dann ist es ein Produkt.`], [`y'=e^{x+${a}y}`, `${m(`e^{x+${a}y}=e^x\\cdot e^{${a}y}`)} ist ein Produkt.`]]), [[`y'=${a}x+${b}y`, 'Eine Summe aus x und y lässt sich nicht trennen.'], [`y'=x\\cdot y+${c}x^2`, `Klammerst du x aus, bleibt ${m(`y+${c}x`)}. Darin steckt noch beides.`], [`y'=\\sin(x+${b}y)`, 'Im Sinus hängen x und y fest zusammen.']], 'Bei welcher lassen sich die Variablen trennen?', 'Trennen geht, wenn die rechte Seite ein Produkt ist: ein Teil nur mit x mal ein Teil nur mit y. Manchmal muss man dafür erst ausklammern.');
  },
};

const HALF = B('check-half');
export const checkNumber: Spec = {
  id: dgGen('check-number'), title: 'Welche Zahl macht es zur Lösung?', skills: [dgSkill('check')], difficulties: ALL, provokes: [HALF], ...VALUES,
  makeCore(rng, d) {
    const [A, k] = [rng.int(2, 9), nz(rng, -9, 9)];
    if (d === 1) return askCore({
      instruction: `${m(`y=${A}${ex(k)}`)} soll ${m("y'=k\\cdot y")} lösen. Wie groß ist k?`,
      find: [{ name: 'k', value: k, wrong: [[1, 'So wäre es, wenn y beim Ableiten gleich bliebe. Die Zahl in der Hochzahl kommt aber nach vorn.', HALF], [A * k, `Die ${A} steckt auch in y. Vergleiche y′ mit y.`], [A, `Die ${A} steht auf beiden Seiten und kürzt sich weg.`]] }],
      hints: ['Leite y ab und schau, wievielmal y herauskommt.', `${m(`y'=${A * k}${ex(k)}`)}.`],
      solution: `${m(`y'=${k}\\cdot ${A}${ex(k)}=${k}\\cdot y`)}, also ${m(`k=${k}`)}.`,
    });
    if (d === 2) { const n = rng.int(2, 9); return askCore({
      instruction: `${m(`y=${A}x^${n}`)} soll ${m("x\\cdot y'=k\\cdot y")} lösen. Wie groß ist k?`,
      find: [{ name: 'k', value: n, wrong: [[1, 'Du hast y nicht abgeleitet.', HALF], [n - 1, 'Beim Ableiten sinkt die Hochzahl, das x davor hebt sie wieder an. Gefragt ist die Vorzahl.'], [A * n, `Die ${A} steckt auch in y.`]] }],
      hints: ['Leite ab, nimm mal x und vergleiche mit y.', `${m(`x\\cdot y'=x\\cdot ${A * n}x^{${n - 1}}`)}.`],
      solution: `${m(`x\\cdot y'=${A * n}x^${n}=${n}\\cdot y`)}.`,
    }); }
    if (d === 3) { const [a, b] = [rng.int(2, 6), nz(rng, -5, 5)]; return askCore({
      instruction: `Für welche Zahl S ist ${m(`y=${b}+${A}${ex(-a)}`)} eine Lösung von ${m(`y'+${a}y=S`)}?`,
      find: [{ name: 'S', value: a * b, wrong: [[b, `${a}y bringt ${a} mal ${par(b)}.`], [0, 'Nur der Teil mit der e-Funktion hebt sich weg.']] }],
      hints: ['Setz y und y′ links ein. Die Teile mit der e-Funktion heben sich weg.', `${m(`y'=${-a * A}${ex(-a)}`)}, und ${m(`${a}y=${a * b}+${a * A}${ex(-a)}`)}.`],
      solution: `Links bleibt ${m(`${a}\\cdot ${par(b)}=${a * b}`)}.`,
    }); }
    if (d === 4) { const r1 = nz(rng, -5, 4); let r2 = nz(rng, -4, 6); while (r2 === r1) r2 = nz(rng, -4, 6); const [lo, hi] = [Math.min(r1, r2), Math.max(r1, r2)]; return askCore({
      instruction: `${m('y=e^{rx}')} soll ${m(`y''${signed(-(r1 + r2), "y'")}${signed(r1 * r2, 'y')}=0`)} lösen. Welche beiden Zahlen r passen? Die kleinere zuerst.`,
      find: [{ name: 'r_1', value: lo, wrong: [[-hi, 'Achte auf die Vorzeichen.'], [hi, 'Die kleinere zuerst.']] }, { name: 'r_2', value: hi, wrong: [[-lo, 'Achte auf die Vorzeichen.'], [lo, 'Hier kommt die größere hin.']] }],
      hints: ['Einmal ableiten bringt ein r nach vorn, zweimal ableiten bringt r². Dann kürzt sich die e-Funktion.', `${m(`r^2${signed(-(r1 + r2), 'r')}${signed(r1 * r2)}=0`)}.`],
      solution: `Die quadratische Gleichung hat die Lösungen ${lo} und ${hi}.`,
    }); }
    const w = rng.int(2, 9); const [a, b] = [rng.int(1, 9), rng.int(1, 9)];
    return askCore({
      instruction: `${m(`y=${lead(a, `\\sin(${w}x)`)}+${lead(b, `\\cos(${w}x)`)}`)} soll ${m("y''+k\\cdot y=0")} lösen. Wie groß ist k?`,
      find: [{ name: 'k', value: w * w, wrong: [[w, 'Zweimal ableiten bringt die Zahl zweimal nach vorn.', HALF], [-w * w, 'Nach zweimal Ableiten steht ein Minus davor. Damit 0 herauskommt, muss k positiv sein.']] }],
      hints: ['Leite zweimal ab. Aus sin wird cos und dann minus sin.', `${m(`y''=-${w * w}\\cdot y`)}.`],
      solution: `${m(`y''=-${w * w}\\cdot y`)}, also ${m(`k=${w * w}`)}. So schwingt jede Feder.`,
    });
  },
};
export const checkChoice: Spec = {
  id: dgGen('check-choice'), title: 'Welche Funktion ist eine Lösung?', skills: [dgSkill('check')], difficulties: [1, 3, 5], provokes: [HALF], ...VALUES,
  makeCore(rng, d) {
    const [A, k, c] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
    const pick = (eq: string, right: Row, wrong: readonly Row[], explanation: string) => choiceCore({
      instruction: `Gegeben ist ${m(eq)}.`, question: 'Welche Funktion löst sie? Setz y und y′ ein.', explanation,
      options: shuffle(rng, [{ text: m(right[0]), correct: true, feedback: `Richtig. ${right[1]}` }, ...wrong.map(([t, feedback, bug]) => ({ text: m(t), correct: false, feedback, ...(bug ? { bug } : {}) }))]),
    });
    if (d === 1) return pick(`y'=${k}y`, [`y=${A}e^{${k}x}`, `${m(`y'=${k}\\cdot ${A}e^{${k}x}`)} ist genau ${k}-mal y.`], [[`y=${k}e^x`, `Abgeleitet bleibt das gleich. Dann wäre ${m("y'=y")}.`, HALF], [`y=e^{${k}x}+${c}`, `Abgeleitet fällt die ${c} weg, rechts steht sie aber noch: ${k} mal ${c}.`], [`y=${k}x+${c}`, `Die Ableitung ist immer ${k}, y wächst aber mit.`]], 'Eine Gerade wächst gleichmäßig. Hier ist die Steigung aber immer so groß wie ein Vielfaches der Höhe, das kann nur die e-Funktion.');
    if (d === 3) return pick(`y'+${k}y=${k * c}`, [`y=${c}+${A}e^{-${k}x}`, 'Die e-Teile heben sich weg, übrig bleibt die Zahl.'], [[`y=${k * c}+${A}e^{-${k}x}`, `Die Zahl wird links noch mit ${k} malgenommen, das ist zu viel.`], [`y=${c}+${A}e^{${k}x}`, 'Hier fehlt das Minus in der Hochzahl. Die e-Teile zählen sich zusammen, statt sich aufzuheben.'], [`y=${c}+${A}e^{-x}`, `Beim Ableiten kommt nur −1 nach vorn, gebraucht wird −${k}.`, HALF]], 'Der Teil mit der e-Funktion löst die Gleichung mit 0 rechts. Die feste Zahl sorgt für die rechte Seite.');
    const n = 2 * rng.int(1, 5);
    return pick(`y'=${n}x\\cdot y`, [`y=${A}e^{${lead(n / 2, 'x^2')}}`, `Die innere Ableitung ist ${m(`${n}x`)}.`], [[`y=${A}e^{${n}x}`, `Die innere Ableitung wäre ${n}, gebraucht wird ${m(`${n}x`)}.`], [`y=${lead(n / 2, 'x^2')}+${c}`, `Abgeleitet ergibt das ${m(`${n}x`)}, aber das y fehlt.`, HALF], [`y=e^{${lead(n / 2, 'x^2')}}+${A}`, `Das ${A} fällt beim Ableiten weg, rechts steht es aber noch.`, B('constant-late')]], 'Denk an die Kettenregel: Die Ableitung der Hochzahl kommt nach vorn, und dort muss genau der x-Teil stehen.');
  },
};

export const separateChoice: Spec = {
  id: dgGen('separate-choice'), title: 'Richtig getrennt?', skills: [dgSkill('separate')], difficulties: [1, 3], provokes: [B('not-separated'), B('constant-missing')], ...VALUES,
  makeCore(rng, d) {
    const [a, n] = [rng.int(2, d === 3 ? 40 : 9), rng.int(2, 6)];
    const I = (l: string, r: string) => m(`\\int ${l}\\,dy=\\int ${r}\\,dx`);
    if (d === 1) { const g = n === 2 ? `${a}x` : `${a}x^${n - 1}`; return choiceCore({
      instruction: `Du willst ${m(`y'=${g}\\cdot y`)} lösen.`, question: 'Welche Zeile ist richtig getrennt?',
      options: shuffle(rng, [
        { text: I('\\frac{1}{y}', g), correct: true, feedback: 'Richtig. Durch y geteilt, dann steht links nur y und rechts nur x.' },
        { text: I('y', g), correct: false, feedback: 'y muss durch Teilen hinüber, also kommt es in den Nenner.' },
        { text: I('1', `${g}\\cdot y`), correct: false, feedback: 'Rechts steht noch ein y. Das ist keine Zahl, es ändert sich mit x.', bug: B('not-separated') },
        { text: I('\\frac{1}{y}', `\\frac{1}{${g}}`), correct: false, feedback: 'Der x-Teil steht schon richtig, er bleibt im Zähler.' },
      ]),
      explanation: 'Schreib y′ als dy/dx, teil durch den y-Teil und nimm mal dx.',
    }); }
    const g = `${2 * a}x`;
    return choiceCore({
      instruction: `Beim Lösen von ${m(`y'=${g}\\cdot y`)} steht da: ${I('\\frac{1}{y}', g)}.`, question: 'Welche Lösung folgt daraus?',
      options: shuffle(rng, [
        { text: m(`y=C\\cdot e^{${a}x^2}`), correct: true, feedback: 'Richtig. Aus dem + C in der Hochzahl wird ein Faktor.' },
        { text: m(`y=e^{${a}x^2}+C`), correct: false, feedback: 'Das C entsteht vor dem Auflösen. In der Hochzahl wird aus Plus ein Mal.', bug: B('constant-late') },
        { text: m(`y=e^{${a}x^2}`), correct: false, feedback: 'Das ist nur eine von unendlich vielen Lösungen.', bug: B('constant-missing') },
        { text: m(`y=\\ln|${a}x^2|+C`), correct: false, feedback: 'Links steht ln|y|. Um den ln loszuwerden, brauchst du die e-Funktion.' },
      ]),
      explanation: `${m(`\\ln|y|=${a}x^2+C`)}, also ${m(`|y|=e^{${a}x^2}\\cdot e^C`)}. Die feste Zahl ${m('\\pm e^C')} heißt wieder C.`,
    });
  },
};
const SC = B('start-is-c');
export const initialConstant: Spec = {
  id: dgGen('initial-constant'), title: 'Wie groß ist C?', skills: [dgSkill('initial')], difficulties: [1, 3, 5], provokes: [SC], ...VALUES,
  makeCore(rng, d) {
    const [k, T] = [rng.int(1, 9), nz(rng, -9, 20)];
    if (d === 1) { const c = nz(rng, -9, 30); return askCore({
      instruction: `Alle Lösungen sind ${m(`y=C\\cdot ${ex(-k)}${signed(T)}`)}. Gesucht ist die mit ${m(`y(0)=${c + T}`)}. Wie groß ist C?`,
      find: [{ name: 'C', value: c, wrong: [[c + T, `Bei 0 steht da ${m(`C${signed(T)}`)}, nicht nur C.`, SC], [c + 2 * T, `Zieh ${par(T)} ab, statt es dazuzuzählen.`]] }],
      hints: ['Setz für x die 0 und für y den Startwert ein.', `${m('e^0=1')}, also ${m(`${c + T}=C${signed(T)}`)}.`],
      solution: `${m(`C=${c + T}${signed(-T)}=${c}`)}.`,
    }); }
    if (d === 3) { const [n, x, c] = [rng.int(1, 3), rng.int(2, 4), nz(rng, -6, 9)]; const p = n === 1 ? 'x' : `x^${n}`; const down = rng.chance(0.4); return down ? askCore({
      instruction: `Alle Lösungen sind ${m(`y=\\frac{C}{${p}}`)}. Gesucht ist die mit ${m(`y(${x})=${c}`)}. Wie groß ist C?`,
      find: [{ name: 'C', value: c * x ** n, wrong: [[c, `Bei ${x} steht C noch über ${x ** n}.`, SC], [q(c, x ** n), 'Malnehmen, nicht teilen.']] }],
      hints: ['Setz beide Zahlen ein und lös nach C auf.', `${m(`${c}=\\frac{C}{${x ** n}}`)}.`], solution: `${m(`C=${c}\\cdot ${x ** n}=${c * x ** n}`)}.`,
    }) : askCore({
      instruction: `Alle Lösungen sind ${m(`y=C\\cdot ${p}`)}. Gesucht ist die mit ${m(`y(${x})=${c * x ** n}`)}. Wie groß ist C?`,
      find: [{ name: 'C', value: c, wrong: [[c * x ** n, `Das ist der Wert bei ${x}. Dort steht vor dem Gleichheitszeichen aber ${x ** n}-mal C.`, SC]] }],
      hints: ['Setz beide Zahlen ein und lös nach C auf.', `${m(`${c * x ** n}=C\\cdot ${x ** n}`)}.`], solution: `${m(`C=${c * x ** n}:${x ** n}=${c}`)}.`.replace(/:(\d+)=/, '\\div $1='),
    }); }
    const [a, x, y] = [rng.int(1, 4), rng.int(1, 3), nz(rng, -5, 5)];
    return askCore({
      instruction: `Alle Lösungen sind ${m(`y=-\\frac{1}{${lead(a, 'x^2')}+C}`)}. Gesucht ist die durch ${m(`(${x}\\mid ${frac(1, y)})`)}. Wie groß ist C?`,
      find: [{ name: 'C', value: -y - a * x * x, wrong: [[y - a * x * x, 'Das Minus vor dem Bruch dreht das Vorzeichen.'], [q(1, y), 'Das ist der Wert von y, nicht C.', SC], [-y, `Zieh noch ${a * x * x} ab.`]] }],
      hints: ['Dreh auf beiden Seiten den Bruch um.', `${m(`${a * x * x}+C=${-y}`)}.`],
      solution: `${m(`C=${-y}-${a * x * x}=${-y - a * x * x}`)}.`,
    });
  },
};
export const BASIC_GENERATORS: readonly Spec[] = [classifyOrder, classifyKind, checkNumber, checkChoice, separateChoice, initialConstant];
