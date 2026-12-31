/** Numerisch ableiten und integrieren, Euler, Heun und Runge-Kutta. */
import { shuffle } from '@core/learning/generator/choice';
import { nuBug as B, nuGen, nuSkill } from '../ids';
import { ALL, ask, choose, d, de, dp, type Field, each, fieldTex, fold, FOUR, m, nz, option, plus, rd, shrink, slope, type Spec, STEPS, sum, TOL, until, VALUES } from './common';

const S = (s: string) => [nuSkill(s)];

export const diffCentral: Spec = {
  id: nuGen('diff-central'), title: 'Steigung aus Messwerten', skills: S('num-diff'), difficulties: [1, 2, 3, 4], provokes: [B('single-h')], ...VALUES,
  makeCore(rng, l) {
    const h = l === 1 ? 1 : l === 2 ? rng.pick([0.5, 2]) : rng.pick([0.1, 0.2]);
    const x = rng.int(1, 6);
    const base = rng.int(20, 90); const g = nz(rng, -8, 9); const c = nz(rng, -3, 3);
    const f = (i: number) => rd(base / (l >= 3 ? 10 : 1) + (g * i) / (l >= 3 ? 10 : 1) + (c * i * i) / (l >= 3 ? 20 : 1), 4);
    const v = [-1, 0, 1].map(f);
    const [fw, bw, ce] = [rd((v[2]! - v[1]!) / h), rd((v[1]! - v[0]!) / h), rd((v[2]! - v[0]!) / (2 * h))];
    if (l === 4) {
      // Rand der Tabelle: einseitig, daneben zentral
      const w = rd(f(2)); const [a, b] = [rd((v[1]! - v[0]!) / h), rd((v[2]! - v[0]!) / (2 * h))];
      return ask({
        instruction: `Ein Tank wird ${each(h, 'Minute', 'Minuten')} abgelesen (in Litern): ${[...v, w].map((q) => de(q)).join('; ')}. Wie schnell ändert sich der Inhalt am Anfang (einseitig geschätzt), beim zweiten und beim dritten Wert (zentral geschätzt), in Litern je Minute?`,
        find: [{ name: '\\text{Anfang}', value: a }, { name: '\\text{2. Wert}', value: b, wrong: [[rd(b * 2), 'Von links nach rechts sind es zwei Schritte.', B('single-h')]] }, { name: '\\text{3. Wert}', value: rd((w - v[1]!) / (2 * h)), wrong: [[rd((w - v[1]!) / h), 'Von links nach rechts sind es zwei Schritte.', B('single-h')]] }],
        hints: ['Am Rand fehlt ein Nachbar. Dort nimmst du nur die eine Seite und teilst durch h.', `Innen: rechter Nachbar minus linker Nachbar, geteilt durch ${de(2 * h)}.`],
        solution: `${de(a)}, ${de(b)} und ${de((w - v[1]!) / (2 * h))} Liter je Minute.`,
      });
    }
    const one = l === 1;
    return ask({
      instruction: `Von einer Funktion kennst du nur ${m(`f(${d(x - h)})=${d(v[0]!)}`)}, ${m(`f(${x})=${d(v[1]!)}`)} und ${m(`f(${d(x + h)})=${d(v[2]!)}`)}. Schätz die Steigung bei ${m(`x=${x}`)}: ${one ? 'mit der zentralen Differenz' : 'einmal nur nach rechts, einmal zentral'}.`,
      find: [...(one ? [] : [{ name: '\\text{nach rechts}', value: fw, wrong: [[bw, 'Das ist die Steigung von links her.'] as const, [rd(v[2]! - v[1]!), `Teil noch durch ${de(h)}.`] as const] }]), { name: '\\text{zentral}', value: ce, wrong: [[rd(ce * 2), 'Von ganz links bis ganz rechts sind es zwei Schritte. Teil durch 2h.', B('single-h')], [rd(v[2]! - v[0]!), `Teil noch durch ${de(2 * h)}.`, B('single-h')], [fw, 'Hier fehlt der linke Nachbar.']] }],
      hints: ['Zentral: rechter Nachbar minus linker Nachbar, der Wert in der Mitte kommt nicht vor.', `${m(`\\frac{${d(v[2]!)}-${dp(v[0]!)}}{2\\cdot ${d(h)}}`)}.`],
      solution: `${one ? 'Zentral' : `Nach rechts ${de(fw)}, zentral`} ${de(ce)}. Die zentrale Differenz ist fast immer genauer, weil sich die Fehler von links und rechts zum Teil aufheben.`,
    });
  },
};
export const diffSecond: Spec = {
  id: nuGen('diff-second'), title: 'Zweite Ableitung aus Messwerten', skills: S('num-diff'), difficulties: [2, 3, 4], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const h = l === 2 ? 1 : l === 3 ? 0.5 : 0.1;
    // zwei Wegstücke vorwärts, deren Unterschied zu einer glaubhaften Beschleunigung passt
    const [unit, most] = l === 2 ? [1, 6] : l === 3 ? [0.5, 2] : [0.01, 0.09];
    const v = until(() => { const [p, a, b] = [rng.int(2, 40), rng.int(4, l === 4 ? 300 : 24), rng.int(4, l === 4 ? 300 : 24)]; return a === b || Math.abs(a - b) * unit > most ? null : [p, rd(p + a * unit), rd(p + (a + b) * unit)]; });
    const D = rd(v[0]! - 2 * v[1]! + v[2]!);
    return ask({
      instruction: `Ein Wagen wird ${each(h, 'Sekunde', 'Sekunden')} vermessen. Er steht bei ${v.map((q) => de(q)).join(' m, ')} m. Schätz seine Beschleunigung in der Mitte mit ${m("f''(x)\\approx\\frac{f(x-h)-2f(x)+f(x+h)}{h^2}")}.`,
      find: [{ name: '\\text{Zähler}', value: D, wrong: [[rd(v[2]! - v[0]!), 'Das ist der Zähler für die Steigung. Hier zählt die Mitte zweimal mit minus.'], [-D, 'Die Mitte bekommt das Minus, die beiden Ränder das Plus.']] }, { name: "f''", value: rd(D / h ** 2), tolerance: 0.006, wrong: [[rd(D / h), 'h steht im Quadrat.'], [rd(D / (2 * h)), 'Geteilt wird durch h², nicht durch 2h.']] }],
      hints: ['Ränder zusammenzählen, zweimal die Mitte abziehen.', `${m(`h^2=${d(h * h)}`)}.`],
      solution: `${m(`\\frac{${d(D)}}{${d(h * h)}}=${d(D / h ** 2)}`)} m/s². ${D > 0 ? 'Er wird schneller.' : 'Er wird langsamer.'}`,
    });
  },
};
export const diffError: Spec = {
  id: nuGen('diff-error'), title: 'Wie genau ist die Schätzung?', skills: S('num-diff'), difficulties: [3, 5], provokes: [B('single-h')], ...VALUES,
  makeCore(rng, l) {
    const [a, k, h] = [rng.int(1, 5), rng.int(1, 6), rng.pick([0.5, 0.2, 0.1])];
    const f = (x: number) => k * x ** 3;
    if (l === 3) {
      const [u, v] = [rd(f(a - h)), rd(f(a + h))]; const c = rd((v - u) / (2 * h));
      return ask({
        instruction: `Prüf die zentrale Differenz an ${m(`f(x)=${k === 1 ? '' : k}x^3`)} bei ${m(`x=${a}`)} mit ${m(`h=${d(h)}`)}. Was kommt heraus, und wie weit liegt es über dem genauen Wert ${m(`f'(${a})=${3 * k * a * a}`)}?`,
        find: [{ name: '\\text{zentral}', value: c, wrong: [[rd(2 * c), 'Teil durch 2h, nicht durch h.', B('single-h')]] }, { name: '\\text{Fehler}', value: rd(k * h * h), wrong: [[rd(2 * c - 3 * k * a * a), 'Teil durch 2h, nicht durch h.', B('single-h')], [c, 'Zieh noch den genauen Wert ab.']] }],
        hints: [`${m(`f(${d(a + h)})=${d(v)}`)} und ${m(`f(${d(a - h)})=${d(u)}`)}.`, `Unterschied geteilt durch ${de(2 * h)}.`],
        solution: `${m(`${d(c)}`)}, der Fehler ist nur ${de(k * h * h)}. Er wächst mit dem Quadrat von h.`,
      });
    }
    const [E, n] = [rng.int(1, 9) * rng.pick([0.08, 0.16, 0.32]), rng.pick([2, 4, 10])];
    const [one, two] = [rd(E / n), rd(E / n ** 2, 7)];
    return ask({
      instruction: `Mit einem bestimmten h hat die einseitige Differenz den Fehler ${m(d(E))} und die zentrale auch. Du machst h ${shrink(n)}. Wie groß sind die Fehler danach ungefähr? Auf vier Stellen.`,
      find: [{ name: '\\text{einseitig}', value: one, tolerance: 0.00011, wrong: [[two, 'Der einseitige Fehler wächst nur mit h, nicht mit h².']] }, { name: '\\text{zentral}', value: rd(two, 6), tolerance: 0.00006, wrong: [[one, 'Der zentrale Fehler schrumpft mit dem Quadrat.']] }],
      hints: ['Einseitig: Fehler wächst wie h. Zentral: Fehler wächst wie h².', `Einmal durch ${n}, einmal durch ${n * n}.`],
      solution: `Einseitig ${de(one)}, zentral ${de(two)}. Darum nimmt man wo immer möglich die zentrale Differenz.`,
    });
  },
};
export const diffStep: Spec = {
  id: nuGen('diff-step'), title: 'Welches h ist gut?', skills: S('num-diff'), difficulties: [2, 4], provokes: [B('smaller-better')], ...VALUES,
  makeCore(rng, l) {
    const n = rng.int(3, 6); const x = rng.int(1, 9);
    if (l === 2) {
      return choose({
        instruction: `Dein Rechner zeigt ${n + 4} Stellen. Du schätzt damit die Steigung einer Funktion bei ${m(`x=${x}`)} und machst h immer kleiner: 0,1, dann 0,001, am Ende ${m(`10^{-${n + 8}}`)}.`,
        question: 'Was passiert?',
        options: shuffle(rng, [
          option('Erst wird es genauer, dann wieder schlechter.', true, 'Richtig. Am Anfang schrumpft der Fehler der Formel, am Ende gewinnt der Rundungsfehler.'),
          option('Es wird immer genauer.', false, 'Auf dem Papier ja. Der Rechner zieht aber fast gleiche Zahlen ab, und dabei gehen die Ziffern verloren.', 'smaller-better'),
          option('Das Ergebnis ändert sich nicht.', false, 'Der Fehler der Formel hängt von h ab.'),
          option('Es wird von Anfang an schlechter.', false, 'Von 0,1 auf 0,001 gewinnst du zuerst.'),
        ]),
        explanation: `Bei ${m(`h=10^{-${n + 8}}`)} sind beide Funktionswerte für den Rechner gleich. Er zeigt dann die Steigung 0. Ein mittleres h ist am besten.`,
      });
    }
    // Tafel mit Fehlern je h: das kleinste ablesen, aber mit Begründung über Rundung
    const [A, r] = [rng.int(1, 9), rng.int(1, 9)];
    const hs = [0.1, 0.01, 0.001, 0.0001];
    const R = r * 1e-8;
    const total = hs.map((h) => A * h * h + R / h);
    const best = total.indexOf(Math.min(...total));
    return choose({
      instruction: `Beim zentralen Ableiten macht die Formel den Fehler ${m(`${A === 1 ? '' : A}h^2`)}, das Runden den Fehler ${m(`\\frac{${r}\\cdot 10^{-8}}{h}`)}.`,
      question: 'Mit welchem h ist die Summe am kleinsten?',
      options: hs.map((h, i) => option(m(d(h)), i === best, `Formel: ${de(A * h * h, 9)}, Runden: ${de(R / h, 9)}.${i === best ? ' Richtig.' : ''}`, i > best ? 'smaller-better' : undefined)),
      explanation: `Großes h: Die Formel ist ungenau. Kleines h: Das Runden wird durch eine winzige Zahl geteilt. Am besten ist hier ${m(`h=${d(hs[best]!)}`)}.`,
    });
  },
};

const trap = (v: readonly number[], h: number): number => rd(h * (sum(v) - (v[0]! + v.at(-1)!) / 2));
const simp = (v: readonly number[], h: number): number => (h / 3) * sum(v.map((x, i) => x * (i === 0 || i === v.length - 1 ? 1 : i % 2 ? 4 : 2)));
const FLOWS = [['Ein Bach führt', 'Kubikmeter je Stunde', 'Stunden', 'Wie viel Wasser fließt insgesamt vorbei?'], ['Ein Radfahrer fährt', 'km/h', 'Stunden', 'Wie viele Kilometer legt er zurück?'], ['Eine Pumpe fördert', 'Liter je Minute', 'Minuten', 'Wie viele Liter sind das zusammen?'], ['Ein Heizlüfter nimmt', 'Kilowatt', 'Stunden', 'Wie viele Kilowattstunden sind das?']] as const;
export const trapezoid: Spec = {
  id: nuGen('trapezoid'), title: 'Trapezregel aus einer Tabelle', skills: S('quadrature'), difficulties: [1, 2, 3, 4], provokes: [B('ends-full')], ...VALUES,
  makeCore(rng, l) {
    const n = l === 1 ? 2 : l === 2 ? 3 : rng.int(4, 5);
    const h = l === 1 ? 1 : l === 2 ? 2 : rng.pick([0.5, 0.25, 0.2]);
    const [who, unit, time, q] = rng.pick(FLOWS);
    const v = until(() => { const w = Array.from({ length: n + 1 }, () => rng.int(2, 24)); return new Set(w).size < 3 || w[0]! + w.at(-1)! === 0 ? null : w; });
    const T = trap(v, h);
    if (l === 4) {
      const i = rng.int(1, n - 1);
      return ask({
        instruction: `${who} alle ${de(h)} ${time} gemessen: ${v.map((x, j) => (j === i ? '?' : String(x))).join('; ')} (${unit}). Ein Wert ist verwischt. Die Trapezregel ergab ${de(T)}. Welcher Wert fehlt?`.replace(/ (führt|fährt|fördert|nimmt) alle/, ' wird alle'),
        find: [{ name: '?', value: v[i]!, wrong: [[rd(T / h - (sum(v) - v[i]!)), 'Die beiden Randwerte zählen nur halb.', B('ends-full')]] }],
        hints: [`Teil das Ergebnis zuerst durch ${de(h)}.`, `${m(`${d(T)}:${d(h)}=${d(T / h)}`)}. Davon gehen die halben Randwerte und die bekannten Werte innen weg.`],
        solution: `${m(`${d(T / h)}-${d((v[0]! + v.at(-1)!) / 2)}-${d(sum(v) - v[0]! - v.at(-1)! - v[i]!)}=${v[i]}`)}.`,
      });
    }
    return ask({
      instruction: `${who} (gemessen ${each(h, time === 'Stunden' ? 'Stunde' : 'Minute', time)}, in ${unit}): ${v.join('; ')}. ${q} Rechne mit der Trapezregel.`,
      find: [{ name: '\\text{Summe}', value: T, wrong: [[rd(h * sum(v)), 'Die Randwerte gehören nur zu einem Streifen und zählen halb.', B('ends-full')], [rd(T / h), `Nimm noch die Streifenbreite ${de(h)} mal.`], [rd(h * (sum(v) - v.at(-1)!)), 'Hier fehlt der letzte Wert. Beide Ränder zählen halb.']] }],
      hints: ['Randwerte halb, alle anderen ganz, dann mal Streifenbreite.', `${m(`${d(h)}\\cdot\\left(\\frac{${v[0]}}{2}+${v.slice(1, -1).join('+')}+\\frac{${v.at(-1)}}{2}\\right)`)}.`],
      solution: `${m(`${d(h)}\\cdot ${d(T / h)}=${d(T)}`)}.`,
    });
  },
};
export const simpson: Spec = {
  id: nuGen('simpson'), title: 'Simpsonregel', skills: S('quadrature'), difficulties: [2, 3, 4, 5], provokes: [B('simpson-weights')], ...VALUES,
  makeCore(rng, l) {
    if (l === 2) {
      const [a, b] = [rng.int(1, 6), rng.int(0, 4)]; const X = 2 * rng.int(1, 3); const f = (x: number) => a * x * x + b; const h = X / 2; const v = [0, h, X].map(f);
      const T = trap(v, h); const I = simp(v, h);
      return ask({
        instruction: `Berechne die Fläche unter ${m(`f(x)=${a === 1 ? '' : a}x^2${b ? `+${b}` : ''}`)} von 0 bis ${X} mit zwei Streifen: einmal mit der Trapezregel, einmal mit der Simpsonregel. Runde auf zwei Stellen.`,
        find: [{ name: '\\text{Trapez}', value: rd(T, 2), tolerance: 0.006, wrong: [[rd(h * sum(v), 2), 'Die Randwerte zählen halb.', B('ends-full')]] }, { name: '\\text{Simpson}', value: rd(I, 2), tolerance: 0.006, wrong: [[rd((h / 3) * (v[0]! + 2 * v[1]! + v[2]!), 2), 'Der Wert in der Mitte zählt viermal.', B('simpson-weights')], [rd(I * 2, 2), 'Vor der Klammer steht h durch 3.']] }],
        hints: [`Die Werte sind ${v.join(', ')}, die Streifenbreite ist ${h}.`, `Simpson: ${m(`\\frac{${h}}{3}\\cdot(${v[0]}+4\\cdot ${v[1]}+${v[2]})`)}.`],
        solution: `Trapez ${de(T, 2)}, Simpson ${de(I, 2)}. Simpson trifft bei Parabeln genau, denn er legt selbst Parabeln durch die Punkte.`,
      });
    }
    const n = l === 5 ? 6 : 4; const h = l === 3 ? 3 : l === 4 ? rng.pick([0.3, 0.6, 1.5]) : rng.pick([0.5, 0.3, 1.5, 2]);
    const v = until(() => { const w = Array.from({ length: n + 1 }, () => rng.int(1, 15)); const swap = w.map((x, i) => x * (i === 0 || i === n ? 1 : i % 2 ? 2 : 4)); return Math.abs(sum(swap) * h / 3 - simp(w, h)) < 0.05 ? null : w; });
    const I = rd(simp(v, h)); const odd = v.filter((_, i) => i % 2); const even = v.filter((_, i) => i && i < n && i % 2 === 0);
    return ask({
      instruction: `Ein Querschnitt wird alle ${de(h)} m gemessen: ${v.join('; ')} (in Quadratmetern). Wie groß ist das Volumen nach der Simpsonregel, in Kubikmetern?${l === 5 ? ' Gib auch die Trapezregel zum Vergleich an.' : ''}`,
      find: [{ name: '\\text{Simpson}', value: rd(I, 3), tolerance: 0.006, wrong: [[rd((h / 3) * (v[0]! + v.at(-1)! + 2 * sum(odd) + 4 * sum(even)), 3), 'Die 4 gehört zum zweiten, vierten, sechsten Wert, die 2 zu denen dazwischen.', B('simpson-weights')], [rd(I * 3, 3), 'Vor der Klammer steht h durch 3.'], [trap(v, h), 'Das ist die Trapezregel.']] }, ...(l === 5 ? [{ name: '\\text{Trapez}', value: trap(v, h), wrong: [[rd(h * sum(v)), 'Die Randwerte zählen halb.', B('ends-full')] as const] }] : [])],
      hints: [`Gewichte: ${v.map((_, i) => (i === 0 || i === n ? 1 : i % 2 ? 4 : 2)).join(', ')}.`, `${m(`\\frac{${d(h)}}{3}\\cdot(${v[0]}+4\\cdot(${odd.join('+')})+2\\cdot ${even.length > 1 ? `(${even.join('+')})` : even[0]}+${v.at(-1)})`)}.`],
      solution: `${m(`\\frac{${d(h)}}{3}\\cdot ${d((I * 3) / h, 3)}=${d(I, 3)}`)}.`,
    });
  },
};
export const quadHalve: Spec = {
  id: nuGen('quad-halve'), title: 'Schrittweite halbieren', skills: S('quadrature'), difficulties: [3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    if (l === 5) {
      const [I, e] = [rng.int(20, 90) / 10, (rng.int(1, 12) * 3) / 100];
      const [T1, T2] = [rd(I + 4 * e), rd(I + e)];
      return ask({
        instruction: `Die Trapezregel liefert mit h den Wert ${m(d(T1))} und mit halbem h den Wert ${m(d(T2))}. Ihr Fehler wird dabei auf ein Viertel kleiner. Schätz daraus einen besseren Wert mit ${m('\\frac{4\\,T_{h/2}-T_h}{3}')}, und gib an, wie groß der Fehler von ${m(d(T2))} noch war.`,
        find: [{ name: '\\text{besser}', value: I, wrong: [[rd((T1 + T2) / 2), 'Der Mittelwert ist schlechter als der zweite Wert allein. Nutz aus, dass der Fehler auf ein Viertel sinkt.'], [rd((4 * T1 - T2) / 3), 'Der genauere Wert zählt viermal.']] }, { name: '\\text{Fehler}', value: e, wrong: [[rd(T1 - T2), 'Das ist der Unterschied der beiden Werte, er ist dreimal so groß.']] }],
        hints: [`${m(`4\\cdot ${d(T2)}-${d(T1)}=${d(4 * T2 - T1)}`)}.`, 'Der Fehler ist der zweite Wert minus dem besseren.'],
        solution: `${m(`${d(4 * T2 - T1)}:3=${d(I)}`)}, der Fehler war ${de(e)}. Dahinter steckt genau die Simpsonregel.`,
      });
    }
    const E = rng.int(1, 20) * (l === 3 ? 0.16 : 0.32); const k = l === 3 ? 2 : 4;
    return ask({
      instruction: `Bei einer Fläche haben Trapezregel und Simpsonregel mit derselben Streifenbreite zufällig beide den Fehler ${m(d(E))}. Du nimmst ${fold(k)} so viele Streifen. Wie groß sind die Fehler danach ungefähr? Auf fünf Stellen.`,
      find: [{ name: '\\text{Trapez}', value: rd(E / k ** 2), tolerance: 0.00002, wrong: [[rd(E / k), 'Bei der Trapezregel schrumpft der Fehler mit dem Quadrat.']] }, { name: '\\text{Simpson}', value: rd(E / k ** 4), tolerance: 0.00002, wrong: [[rd(E / k ** 2), 'Bei der Simpsonregel schrumpft der Fehler mit der vierten Potenz.']] }],
      hints: ['Trapez: h im Quadrat. Simpson: h hoch 4.', `Einmal durch ${k ** 2}, einmal durch ${k ** 4}.`],
      solution: `Trapez ${de(E / k ** 2)}, Simpson ${de(E / k ** 4)}. Bei glatten Kurven lohnt sich Simpson fast immer.`,
    });
  },
};

const field = (rng: Parameters<Spec['makeCore']>[0], l: number): Field => (l <= 2 ? { a: 0, b: nz(rng, -3, 2), c: l === 1 ? 0 : rng.int(0, 6) } : { a: nz(rng, -2, 3), b: nz(rng, -2, 2), c: l >= 5 ? rng.int(-2, 4) : 0 });
export const eulerSteps: Spec = {
  id: nuGen('euler-steps'), title: 'Euler: Schritt für Schritt', skills: S('euler-heun'), difficulties: ALL, provokes: [B('step-forgotten')], ...VALUES,
  makeCore(rng, l) {
    const f = field(rng, l); const h = l === 1 ? 0.5 : rng.pick(STEPS);
    const [x0, y0] = [l >= 4 ? rng.int(0, 2) : 0, until(() => { const y = rng.int(1, 8); return slope(f, 0, y) === 0 ? null : y; })];
    const n = l === 1 ? 1 : l <= 3 ? 2 : 3;
    const ys = [y0]; const ks: number[] = [];
    for (let i = 0; i < n; i++) { const k = slope(f, x0 + i * h, ys[i]!); ks.push(k); ys.push(rd(ys[i]! + h * k, 9)); }
    return ask({
      instruction: `Es gilt ${m(fieldTex(f))} mit ${m(`y(${x0})=${y0}`)}. Geh mit dem Euler-Verfahren ${n === 1 ? 'einen Schritt' : `${n === 2 ? 'zwei' : 'drei'} Schritte`} der Weite ${m(`h=${d(h)}`)}.${n > 1 && h < 0.5 ? ` ${FOUR}` : ''} Wie groß ${n === 1 ? 'sind die Steigung am Anfang und der neue Wert' : 'sind die neuen Werte'}?`,
      find: [...(n === 1 ? [{ name: 'k', value: ks[0]! }] : []), ...ys.slice(1).map((y, i) => ({ name: `y_${i + 1}`, value: rd(y, 5), tolerance: TOL, wrong: [[rd(ys[i]! + ks[i]!, 5), `Du gehst nur ${de(h)} weit. Nimm die Steigung mal h.`, B('step-forgotten')] as const, [rd(h * ks[i]!, 5), 'Das ist nur die Änderung. Zähl sie zum alten Wert dazu.'] as const] }))],
      hints: ['Neuer Wert = alter Wert + h mal Steigung am alten Punkt.', `${m(`y_1=${y0}+${d(h)}\\cdot ${dp(ks[0]!)}=${d(ys[1]!, 5)}`)}.`],
      solution: `${ys.slice(1).map((y, i) => m(`y_${i + 1}=${d(y, 4)}`)).join(', ')}. Vor jedem Schritt rechnest du die Steigung neu aus.`,
    });
  },
};
export const heunStep: Spec = {
  id: nuGen('heun-step'), title: 'Heun: erst probieren, dann mitteln', skills: S('euler-heun'), difficulties: [2, 3, 4, 5], provokes: [B('heun-only-end')], ...VALUES,
  makeCore(rng, l) {
    const [f, x0, y0, h] = until(() => { const g = field(rng, l); const v = [l >= 4 ? rng.int(0, 2) : 0, rng.int(1, 8), rng.pick(l === 2 ? [0.5, 1] : STEPS)] as const; const k = slope(g, v[0], v[1]); return k === 0 || slope(g, v[0] + v[2], v[1] + v[2] * k) === k ? null : [g, ...v]; });
    const one = (x: number, y: number) => { const k1 = slope(f, x, y); const p = rd(y + h * k1, 9); const k2 = slope(f, x + h, p); return { k1, p, k2, y: rd(y + (h / 2) * (k1 + k2), 9) }; };
    const A = one(x0, y0); const Z = one(x0 + h, A.y);
    const end = { name: 'y_1', value: rd(A.y, 5), tolerance: TOL, wrong: [[rd(y0 + h * A.k2, 5), 'Nimm die Mitte aus beiden Steigungen.', B('heun-only-end')], [rd(A.p, 5), 'Das ist der Probeschritt von Euler.'], [rd(y0 + h * (A.k1 + A.k2), 5), 'Teil die Summe der Steigungen noch durch 2.']] as const };
    return ask({
      instruction: `Es gilt ${m(fieldTex(f))} mit ${m(`y(${x0})=${y0}`)}. Mach ${l >= 4 ? 'zwei Schritte' : 'einen Schritt'} nach Heun mit ${m(`h=${d(h)}`)}.${l >= 3 ? ` ${FOUR}` : ''} ${l >= 4 ? 'Wie groß sind die neuen Werte?' : 'Wie groß sind beide Steigungen und der neue Wert?'}`,
      find: l >= 4 ? [end, { name: 'y_2', value: rd(Z.y, 5), tolerance: TOL * 2, wrong: [[rd(A.y + h * Z.k2, 5), 'Nimm die Mitte aus beiden Steigungen.', B('heun-only-end')]] }] : [{ name: 'k_1', value: rd(A.k1, 5) }, { name: 'k_2', value: rd(A.k2, 5), tolerance: TOL, wrong: [[rd(slope(f, x0 + h, y0), 5), 'Setz den Probewert ein, nicht den alten y-Wert.'], [rd(slope(f, x0, A.p), 5), 'Am Ende des Schritts ist auch x größer.']] }, end],
      hints: [`Probeschritt: ${m(`${y0}+${d(h)}\\cdot ${dp(A.k1)}=${d(A.p, 5)}`)}. Dort misst du die zweite Steigung.`, `${m(`y_1=${y0}+\\frac{${d(h)}}{2}\\cdot(${plus([A.k1, A.k2], 5)})`)}.`],
      solution: `${m(`k_1=${d(A.k1, 4)}`)}, ${m(`k_2=${d(A.k2, 4)}`)}, ${m(`y_1=${d(A.y, 4)}`)}${l >= 4 ? `, dann ${m(`y_2=${d(Z.y, 4)}`)}` : ''}.`,
    });
  },
};
const METHODS = [['Euler', 1], ['Heun', 2], ['Runge-Kutta', 4]] as const;
export const stepOrder: Spec = {
  id: nuGen('step-order'), title: 'Was bringt ein kleinerer Schritt?', skills: S('runge-kutta'), difficulties: [2, 4], provokes: [], ...VALUES,
  makeCore(rng, l) {
    if (l === 2) {
      const k = rng.pick([2, 10]); const E = rng.int(1, 30) * (k === 2 ? 0.16 : 0.1);
      return ask({
        instruction: `Euler, Heun und Runge-Kutta starten zufällig alle mit dem Fehler ${m(d(E))}. Du machst die Schrittweite ${shrink(k)}. Wie groß ist der Fehler danach ungefähr? Auf fünf Stellen.`,
        find: METHODS.map(([n, p]) => ({ name: `\\text{${n}}`, value: rd(E / k ** p), tolerance: 0.00002, wrong: p > 1 ? [[rd(E / k), `Bei ${n} schrumpft der Fehler mit h hoch ${p}.`] as const] : [] })),
        hints: ['Euler: wie h. Heun: wie h². Runge-Kutta: wie h hoch 4.', `Teil durch ${k}, durch ${k ** 2} und durch ${k ** 4}.`],
        solution: `${METHODS.map(([n, p]) => `${n} ${de(E / k ** p)}`).join(', ')}.`,
      });
    }
    const X = rng.int(2, 12); const h = rng.pick([0.1, 0.2, 0.25, 0.5]);
    return ask({
      instruction: `Du rechnest von ${m('x=0')} bis ${m(`x=${X}`)}. Runge-Kutta reicht mit ${m(`h=${d(h)}`)} aus und braucht vier Steigungen je Schritt. Euler braucht für dieselbe Genauigkeit einen 100-mal kleineren Schritt, dafür nur eine Steigung. Wie viele Steigungen sind es jeweils?`,
      find: [{ name: '\\text{Runge-Kutta}', value: rd((4 * X) / h), wrong: [[rd(X / h), 'Das ist die Zahl der Schritte. Jeder braucht vier Steigungen.']] }, { name: '\\text{Euler}', value: rd((100 * X) / h), wrong: [[rd(X / h), 'Der Schritt ist hier 100-mal so klein.']] }],
      hints: [`Runge-Kutta macht ${m(`${X}:${d(h)}=${d(X / h)}`)} Schritte.`, 'Mal vier für Runge-Kutta, mal hundert für Euler.'],
      solution: `${de((4 * X) / h)} gegen ${de((100 * X) / h)}. Der genauere Weg ist hier 25-mal so schnell.`,
    });
  },
};
export const rkMix: Spec = {
  id: nuGen('rk-mix'), title: 'Vier Steigungen richtig mischen', skills: S('runge-kutta'), difficulties: [1, 2, 3], provokes: [B('rk-weights')], ...VALUES,
  makeCore(rng, l) {
    const h = l === 1 ? rng.pick([1, 2, 3]) : l === 2 ? rng.pick([0.5, 0.2, 0.1]) : rng.pick([0.3, 0.6, 1.2]);
    const y0 = rng.int(1, 20);
    const k = until(() => { const v = Array.from({ length: 4 }, () => (l === 3 ? rng.int(-60, 60) / 10 : rng.int(1, 12))); const s = v[0]! + 2 * v[1]! + 2 * v[2]! + v[3]!; return Math.abs(sum(v) / 4 - s / 6) < 0.05 || (l < 3 && s % 3) ? null : v; });
    const K = (k[0]! + 2 * k[1]! + 2 * k[2]! + k[3]!) / 6; const y = rd(y0 + h * K, 5);
    return ask({
      instruction: `Bei einem Runge-Kutta-Schritt mit ${m(`h=${d(h)}`)} ab ${m(`y_0=${y0}`)} hast du die Steigungen ${k.map((v, i) => m(`k_${i + 1}=${d(v)}`)).join(', ')} bekommen. Wie groß sind die gemittelte Steigung und der neue Wert?${l === 3 ? ' Auf drei Stellen.' : ''}`,
      find: [{ name: '\\text{Mittel}', value: rd(K, 5), tolerance: TOL, wrong: [[rd(sum(k) / 4, 5), 'Die beiden mittleren Steigungen zählen doppelt, geteilt wird durch 6.', B('rk-weights')], [rd((K * 6) / 4, 5), 'Es sind sechs Anteile: 1, 2, 2 und 1.']] }, { name: 'y_1', value: y, tolerance: TOL, wrong: [[rd(y0 + (h * sum(k)) / 4, 5), 'Die beiden mittleren Steigungen zählen doppelt, geteilt wird durch 6.', B('rk-weights')], [rd(y0 + K, 5), 'Nimm die Steigung noch mal h.', B('step-forgotten')]] }],
      hints: ['Gewichte 1, 2, 2, 1, zusammen 6.', `${m(`\\frac{${d(k[0]!)}+2\\cdot ${dp(k[1]!)}+2\\cdot ${dp(k[2]!)}+${dp(k[3]!)}}{6}`)}.`],
      solution: `Mittel ${de(K, 3)}, also ${m(`y_1=${y0}+${d(h)}\\cdot ${dp(K, 3)}${l === 3 ? '\\approx ' : '='}${d(y, 3)}`)}.`,
    });
  },
};
export const rkStep: Spec = {
  id: nuGen('rk-step'), title: 'Ein ganzer Runge-Kutta-Schritt', skills: S('runge-kutta'), difficulties: [3, 4, 5], provokes: [B('rk-full-step')], ...VALUES,
  makeCore(rng, l) {
    const h = l === 3 ? 1 : l === 4 ? 0.5 : rng.pick([0.2, 0.4]);
    const f: Field = l === 3 ? { a: 0, b: nz(rng, -2, 2), c: rng.int(0, 4) } : { a: nz(rng, -2, 3), b: nz(rng, -2, 2), c: l === 5 ? rng.int(-2, 3) : 0 };
    const y0 = until(() => { const y = rng.int(1, 8); return slope(f, 0, y) === 0 ? null : y; });
    const g = (x: number, y: number) => slope(f, x, y);
    const k1 = g(0, y0); const k2 = g(h / 2, y0 + (h / 2) * k1); const k3 = g(h / 2, y0 + (h / 2) * k2); const k4 = g(h, y0 + h * k3);
    const y = y0 + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
    return ask({
      instruction: `Es gilt ${m(fieldTex(f))} mit ${m(`y(0)=${y0}`)}. Mach einen Runge-Kutta-Schritt mit ${m(`h=${d(h)}`)}. ${FOUR}`,
      find: [
        { name: 'k_1', value: rd(k1, 5), tolerance: TOL },
        { name: 'k_2', value: rd(k2, 5), tolerance: TOL, wrong: [[rd(g(h / 2, y0 + h * k1), 5), 'Bis zur Mitte gehst du nur den halben Schritt.', B('rk-full-step')], [rd(g(h, y0 + h * k1), 5), 'Das wäre die Steigung am Ende. Hier geht es um die Mitte.', B('rk-full-step')]] },
        { name: 'k_3', value: rd(k3, 5), tolerance: TOL, wrong: [[rd(g(h / 2, y0 + h * k2), 5), 'Auch hier gehst du nur den halben Schritt.', B('rk-full-step')], [rd(k2, 5), 'Geh noch einmal zur Mitte, diesmal mit der Steigung k₂.']] },
        { name: 'k_4', value: rd(k4, 5), tolerance: TOL * 1.5, wrong: [[rd(g(h, y0 + (h / 2) * k3), 5), 'Zum Schluss gehst du den ganzen Schritt.']] },
        { name: 'y_1', value: rd(y, 5), tolerance: TOL, wrong: [[rd(y0 + (h / 4) * (k1 + k2 + k3 + k4), 5), 'Gewichte 1, 2, 2, 1 und durch 6.', B('rk-weights')]] },
      ],
      hints: ['k₁ am Anfang, k₂ und k₃ in der Mitte, k₄ am Ende. Zur Mitte gehst du h halbe.', `${m(`k_2`)} misst du bei ${m(`x=${d(h / 2)}`)} und ${m(`y=${d(y0 + (h / 2) * k1, 5)}`)}.`],
      solution: `${m(`k_1=${d(k1, 4)}`)}, ${m(`k_2=${d(k2, 4)}`)}, ${m(`k_3=${d(k3, 4)}`)}, ${m(`k_4=${d(k4, 4)}`)}, also ${m(`y_1\\approx ${d(y, 4)}`)}.`,
    });
  },
};
export const STEP_GENERATORS: readonly Spec[] = [diffCentral, diffSecond, diffError, diffStep, trapezoid, simpson, quadHalve, eulerSteps, heunStep, rkMix, rkStep, stepOrder];
