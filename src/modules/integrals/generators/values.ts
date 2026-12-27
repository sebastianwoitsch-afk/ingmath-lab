/** Werte und Auswahl: Stammfunktion durch einen Punkt, Hauptsatz, Fläche unter und zwischen Kurven. */
import { askCore } from '@core/learning/generator/ask';
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { itBug as B, itGen, itSkill } from '../ids';
import { ALL, evalPoly, frac, int, lead, m, nz, par, poly, polyArea, q, rat60, shownInt, signed, type Spec, tex, unit, VALUES } from './common';

export const powerPoint: Spec = {
  id: itGen('power-point'), title: 'Die Stammfunktion durch einen Punkt', skills: [itSkill('powers')], difficulties: [2, 3, 5], provokes: [B('constant-missing')], ...VALUES,
  makeCore(rng, d) {
    if (d === 2) {
      const [t, v, s] = [rng.int(2, 8), rng.int(1, 5), rng.int(5, 40)];
      return askCore({
        instruction: `In einem Tank sind am Anfang ${s} Liter. Der Zufluss wird immer stärker, nach t Minuten sind es ${m(`f(t)=${2 * v}t`)} Liter je Minute. Wie viel ist nach ${unit(t, 'Minute')} im Tank?`,
        find: [{ name: '\\text{Liter}', value: v * t * t + s, wrong: [[v * t * t, `Das ist nur dazugekommen. Am Anfang waren schon ${s} Liter da, das ist das C.`, B('constant-missing')], [2 * v * t, 'Das ist der Zufluss in dieser Minute, nicht die Menge.', B('derived')], [2 * v * t * t + s, 'Teile beim Integrieren durch die neue Hochzahl 2.', B('not-divided')]] }],
        hints: ['Aus dem Zufluss wird die Menge, wenn du integrierst. Das + C ist der Anfangsbestand.', `${m(`F(t)=${lead(v, 't^2')}+${s}`)}. Setz ${t} ein.`],
        solution: `${m(`${v}\\cdot ${t}^2+${s}=${v * t * t + s}`)} Liter.`,
      });
    }
    const f = d === 3 ? [2 * nz(rng, -4, 4), nz(rng, -6, 6)] : [3 * nz(rng, -2, 2), 2 * nz(rng, -4, 4), nz(rng, -5, 5)];
    const [p, C] = [nz(rng, -3, 3), nz(rng, -9, 9)];
    const F = [...f.map((c, i) => c / (f.length - i)), 0];
    const r = rng.int(1, 3) * (rng.chance(0.5) && p !== -1 ? -1 : 1);
    const y = evalPoly(F, p) + C;
    return askCore({
      instruction: `Gesucht ist die Stammfunktion F von ${m(`f(x)=${poly(f)}`)}, die durch den Punkt ${m(`(${p}\\mid ${y})`)} geht. Wie groß ist C${d === 5 ? `, und wie groß ist ${m(`F(${r})`)}` : ''}?`,
      find: [
        { name: 'C', value: C, wrong: [[y, `Das ist die Höhe bei ${p}. Zieh noch ab, was ${m(poly(F))} dort ergibt.`], [0, 'Ohne C geht die Kurve nicht durch den Punkt.', B('constant-missing')], [-C, 'Achte auf das Vorzeichen beim Umstellen.']] },
        ...(d === 5 ? [{ name: `F(${r})`, value: evalPoly(F, r) + C, wrong: [[evalPoly(F, r), 'Das C fehlt noch.', B('constant-missing')] as const, [evalPoly(f, r), 'Das ist f, nicht F.'] as const] }] : []),
      ],
      hints: [`Integriere erst: ${m(`F(x)=${poly(F)}+C`)}. Dann setzt du den Punkt ein.`, `${m(`${evalPoly(F, p)}+C=${y}`)}.`],
      solution: `${m(`C=${y}${signed(-evalPoly(F, p)) || '-0'}=${C}`)}${d === 5 ? `, und ${m(`F(${r})=${evalPoly(F, r)}${signed(C)}=${evalPoly(F, r) + C}`)}` : ''}.`,
    });
  },
};
export const elementaryChoice: Spec = {
  id: itGen('elementary-choice'), title: 'Welche Stammfunktion passt?', skills: [itSkill('elementary')], difficulties: [1, 3], provokes: [B('sine-sign'), B('low-integrated')], ...VALUES,
  makeCore(rng, d) {
    const k = rng.int(2, 20);
    const rows = {
      sin: { f: `${k}\\sin(x)`, F: `-${k}\\cos(x)`, bad: [[`${k}\\cos(x)`, 'Leite zur Probe ab: Daraus wird minus sin.', B('sine-sign')], [`-${k}\\sin(x)`, 'Aus sin wird beim Integrieren cos, mit Minus davor.']] },
      cos: { f: `${k}\\cos(x)`, F: `${k}\\sin(x)`, bad: [[`-${k}\\sin(x)`, 'So würdest du sin und cos vertauschen. Aus sin wird abgeleitet cos, ganz ohne Minus.', B('sine-sign')], [`-${k}\\cos(x)`, 'Aus cos wird beim Integrieren sin.']] },
      inv: { f: `\\frac{${k}}{x}`, F: `${k}\\ln|x|`, bad: [[`\\frac{${2 * k}}{x^2}`, 'Der Nenner allein lässt sich nicht integrieren.', B('low-integrated')], [`-\\frac{${k}}{x^2}`, 'Das ist die Ableitung. Gesucht ist der Rückweg.', B('derived')]] },
      exp: { f: `${k}e^x`, F: `${k}e^x`, bad: [[`${k}x\\cdot e^{x-1}`, 'Die Potenzregel gilt nur, wenn x unten steht.'], [`\\frac{${k}e^{x+1}}{x+1}`, 'Bei der e-Funktion steht x oben. Sie bleibt einfach stehen.', B('not-divided')]] },
    } as const;
    const key = d === 1 ? rng.pick(['sin', 'cos', 'inv', 'exp'] as const) : rng.pick(['sin', 'inv'] as const);
    const row = rows[key];
    const [n, c] = [rng.int(2, 9), rng.int(1, 9)];
    const [extra, up] = d === 3 ? [signed(2 * n, 'x'), signed(n, 'x^2')] : ['', ''];
    return choiceCore({
      instruction: `Du suchst eine Stammfunktion von ${m(`f(x)=${row.f}${extra}`)}.`,
      question: 'Welche stimmt? Leite zur Probe in Gedanken ab.',
      options: shuffle(rng, [
        { text: m(`F(x)=${row.F}${up}${d === 3 ? `+${c}` : ''}`), correct: true, feedback: d === 3 ? 'Richtig. Die Zahl am Ende stört nicht, sie fällt beim Ableiten weg.' : 'Richtig.' },
        ...row.bad.map(([t, feedback, bug]) => ({ text: m(`F(x)=${t}${up}`), correct: false, feedback, ...(bug ? { bug } : {}) })),
        ...(d === 3 ? [{ text: m(`F(x)=${row.F}+${2 * n}`), correct: false, feedback: `Aus ${m(`${2 * n}x`)} wird ${m(lead(n, 'x^2'))}.`, bug: B('derived') }] : []),
      ]),
      explanation: 'Die Probe ist immer dieselbe: Leite F ab. Kommt f heraus, stimmt es.',
    });
  },
};
export const definiteRules: Spec = {
  id: itGen('definite-rules'), title: 'Mit bekannten Integralen rechnen', skills: [itSkill('definite')], difficulties: [2, 3, 4], provokes: [B('bounds-swapped')], ...VALUES,
  makeCore(rng, d) {
    const a = rng.int(0, 3);
    const [b, c] = [a + rng.int(1, 4), a + rng.int(5, 8)];
    const [U, V] = [nz(rng, -9, 12), nz(rng, -9, 12)];
    const f = 'f(x)';
    const known = (x: number, y: number, v: number): string => m(`${int(x, y, f)}=${v}`);
    if (d === 2) return askCore({
      instruction: `Bekannt ist ${known(a, b, U)} und ${known(b, c, V)}. Wie groß ist ${shownInt(a, c, f)}, und wie groß ist ${shownInt(b, a, f)}?`,
      find: [
        { name: `\\int_{${a}}^{${c}}`, value: U + V, wrong: [[U - V, 'Die Stücke liegen nebeneinander, also zusammenzählen.'], [V - U, 'Die Stücke liegen nebeneinander, also zusammenzählen.']] },
        { name: `\\int_{${b}}^{${a}}`, value: -U, wrong: [[U, 'Vertauschte Grenzen drehen das Vorzeichen.', B('bounds-swapped')]] },
      ],
      hints: ['Zwei Stücke hintereinander ergeben das ganze Stück. Rückwärts gelaufen dreht sich das Vorzeichen.', `${m(`${U}${signed(V)}`)} und ${m(`-${par(U)}`)}.`],
      solution: `${m(`${U}${signed(V)}=${U + V}`)} und ${m(`${-U}`)}.`,
    });
    const k = rng.int(2, 6);
    if (d === 3) return askCore({
      instruction: `Bekannt ist ${known(a, c, U)}. Wie groß ist ${shownInt(a, c, `(${k}\\cdot f(x)+${b})`)}?`,
      find: [{ name: '\\text{Wert}', value: k * U + b * (c - a), wrong: [[k * U + b, `Auch die ${b} wird integriert: Höhe ${b} mal Breite ${c - a}.`], [k * U, `Der Streifen mit der Höhe ${b} fehlt.`], [U + b * (c - a), `Der Faktor ${k} fehlt.`]] }],
      hints: [`Teile auf: ${k}-mal das bekannte Integral und dazu ein Rechteck.`, `Das Rechteck ist ${m(`${b}\\cdot(${c}-${a})`)} groß.`],
      solution: `${m(`${k}\\cdot ${par(U)}+${b}\\cdot ${c - a}=${k * U + b * (c - a)}`)}.`,
    });
    return askCore({
      instruction: `Bekannt ist ${known(a, c, U)} und ${known(b, c, V)}. F ist eine Stammfunktion mit ${m(`F(${a})=${k}`)}. Wie groß ist ${shownInt(a, b, f)}, und wie groß ist ${m(`F(${b})`)}?`,
      find: [
        { name: `\\int_{${a}}^{${b}}`, value: U - V, wrong: [[U + V, 'Das eine Stück steckt schon im anderen. Zieh es ab.'], [V - U, 'Andersherum: ganzes Stück minus hinteres Stück.', B('bounds-swapped')]] },
        { name: `F(${b})`, value: k + U - V, wrong: [[U - V, `Das ist nur der Zuwachs. F startet bei ${k}.`], [U - V - k, `Zum Startwert ${k} kommt der Zuwachs dazu.`]] },
      ],
      hints: ['Zeichne die Stellen auf eine Linie. Welches Stück fehlt? Das Integral ist der Zuwachs von F.', `${m(`${U}-${par(V)}`)}, dann ${k} dazu.`],
      solution: `${m(`${U}${signed(-V)}=${U - V}`)} und ${m(`F(${b})=${k}${signed(U - V) || '+0'}=${k + U - V}`)}.`,
    });
  },
};
export const definiteBound: Spec = {
  id: itGen('definite-bound'), title: 'Welche obere Grenze?', skills: [itSkill('definite')], difficulties: [3, 5], provokes: [B('lower-forgotten')], ...VALUES,
  makeCore(rng, d) {
    const k = rng.int(1, 6);
    const a = rng.int(1, 4);
    const b = a + rng.int(1, 6);
    const [V, low] = [k * (b * b - a * a), k * a * a];
    if (d === 3) return askCore({
      instruction: `Eine Pumpe wird immer schneller, nach t Minuten fördert sie ${m(`${2 * k}t`)} Liter je Minute. Ab Minute ${a} läuft das Wasser in ein leeres Fass mit ${V} Litern. Was muss ${m(`F(t)=${lead(k, 't^2')}`)} zeigen, wenn es voll ist, und in welcher Minute b ist das?`,
      find: [
        { name: 'F(b)', value: V + low, wrong: [[V, `Bis Minute ${a} zeigt F schon ${low}. Diese Liter sind nicht im Fass.`, B('lower-forgotten')]] },
        { name: 'b', value: b, wrong: [[b - a, `So lange dauert es. Gefragt ist die Minute auf der Uhr, gestartet wurde bei ${a}.`], [b * b, 'Zieh noch die Wurzel.']] },
      ],
      hints: [`Es gilt ${m(`F(b)-F(${a})=${V}`)}.`, `${m(`F(${a})=${low}`)}, also ${m(`${lead(k, 'b^2')}=${V + low}`)}.`],
      solution: `${m(`F(b)=${V}+${low}=${V + low}`)}, also ${m(`b^2=${b * b}`)} und ${m(`b=${b}`)}.`,
    });
    const s = rng.int(1, 9);
    const F = [k, s, 0];
    const [lo, hi] = [evalPoly(F, a), evalPoly(F, b)];
    return askCore({
      instruction: `Für welches ${m(`b>${a}`)} ist ${m(`\\int_{${a}}^{b}(${poly([2 * k, s])})\\,dx=${hi - lo}`)}? Gib auch an, welchen Wert die Stammfunktion ${m(`F(x)=${poly(F)}`)} dort haben muss.`,
      find: [
        { name: 'F(b)', value: hi, wrong: [[hi - lo, `Die untere Grenze zählt mit: ${m(`F(${a})=${lo}`)}.`, B('lower-forgotten')]] },
        { name: 'b', value: b, wrong: [[b - a, `Das ist die Breite. Die obere Grenze liegt um ${a} weiter rechts.`]] },
      ],
      hints: [`${m(`F(b)-F(${a})=${hi - lo}`)}, und ${m(`F(${a})=${lo}`)}.`, `${m(`${poly(F, 'b')}=${hi}`)}.`],
      solution: `${m(`F(b)=${hi}`)}. Die quadratische Gleichung ${m(`${poly([k, s, -hi], 'b')}=0`)} hat die positive Lösung ${m(`b=${b}`)}.`,
    });
  },
};

export const areaGen: Spec = {
  id: itGen('area-value'), title: 'Integral und Fläche', skills: [itSkill('area')], difficulties: ALL, provokes: [B('area-signed')], ...VALUES,
  makeCore(rng, d) {
    let [f, a, b, zeros]: [number[], number, number, number[]] = [[0], 0, 1, []];
    if (d === 1) { const n = rng.int(1, 9); [f, a, b] = [[-3 * n, 0, 0], rng.int(-2, 0), rng.int(1, 3)]; }
    else if (d === 2) { const [r, w, v, k] = [rng.int(1, 4), rng.int(1, 4), rng.int(1, 4), rng.int(1, 3)]; [f, a, b, zeros] = [[2 * k, -2 * k * r], r - w, r + v, [r]]; }
    else if (d === 3) { const r = rng.int(1, 3); const k = rng.int(1, 4); [f, a, b, zeros] = [[3 * k, 0, -3 * k * r * r], 0, r + rng.int(1, 3), [r]]; }
    else if (d === 4) { const r = rng.int(1, 3); const k = rng.pick([4, -4, 8, 12]); [f, a, b, zeros] = [[k, 0, -k * r * r, 0], rng.chance(0.4) ? -r : 0, r + rng.int(0, 2), [0, r]]; if (a === 0 && b === r) b = r + 1; }
    else { const [r, s] = [rng.int(1, 3), rng.int(4, 6)]; const k = rng.pick([1, 2, 3, -1]); [f, a, b, zeros] = [[k, -k * (r + s), k * r * s], 0, s + rng.int(0, 1), [r, s]]; }
    const cuts = [a, ...zeros.filter((z) => z > a && z < b), b];
    const parts = cuts.slice(1).map((x, i) => polyArea(f, cuts[i]!, x));
    const [I, A] = [parts.reduce((s, x) => s + x, 0), parts.reduce((s, x) => s + Math.abs(x), 0)];
    return askCore({
      instruction: `Wie groß ist ${shownInt(a, b, `(${poly(f)})`)}, und wie groß ist die Fläche A zwischen der Kurve und der x-Achse in diesem Bereich?`,
      find: [
        { name: '\\text{Integral}', value: rat60(I), wrong: [[rat60(A), 'Das ist die Fläche. Im Integral zählen Stücke unter der x-Achse negativ.', B('area-signed')], [rat60(-I), 'Obere Grenze minus untere Grenze.', B('bounds-swapped')]] },
        { name: 'A', value: rat60(A), wrong: [[rat60(I), 'Eine Fläche ist nie negativ, und Stücke dürfen sich nicht aufheben.', B('area-signed')], [rat60(Math.abs(I)), 'Nur das Minus wegzulassen reicht nicht. Teile an der Nullstelle.', B('area-signed')]] },
      ],
      hints: [cuts.length > 2 ? `Such zuerst die Nullstellen dazwischen: ${cuts.slice(1, -1).join(' und ')}. Dort teilst du.` : 'Die ganze Kurve liegt hier unter der x-Achse.', parts.length === 1 ? `Das Integral ist ${m(tex(I))}. Eine Fläche hat kein Minus.` : `Die Stücke haben die Integrale ${parts.map((x) => m(tex(x))).join(' und ')}.`],
      solution: parts.length === 1 ? `Integral ${m(tex(I))}, Fläche ${m(tex(A))}. Alles liegt unter der Achse, also dreht sich nur das Vorzeichen.` : `Integral: ${m(`${parts.map((x, i) => (i && x >= 0 ? `+${tex(x)}` : tex(x))).join('')}=${tex(I)}`)}. Fläche: ${m(`${parts.map((x) => tex(Math.abs(x))).join('+')}=${tex(A)}`)}.`,
    });
  },
};
export const areaMeaning: Spec = {
  id: itGen('area-meaning'), title: 'Was sagt das Integral hier?', skills: [itSkill('area')], difficulties: [1, 3], provokes: [B('area-signed')], ...VALUES,
  makeCore(rng, d) {
    const [p1, n, t] = [rng.int(3, 30), rng.int(1, 20), rng.int(4, 12)];
    // Stufe 3: hinter dem Stück unter der Achse folgt noch eins darüber
    const p2 = d === 3 ? rng.int(2, 15) : 0;
    const p = p1 + p2;
    const s = rng.pick([
      { f: 'Zufluss (plus) und Abfluss (minus) eines Tanks in Litern je Minute', net: (x: number) => `Es sind ${Math.abs(x)} Liter ${x < 0 ? 'weniger' : 'mehr'} im Tank als am Anfang.`, all: (x: number) => `Insgesamt sind ${x} Liter durch die Leitung geflossen, hinein und hinaus zusammen.` },
      { f: 'das Tempo eines Wagens in Metern je Sekunde, vorwärts plus, rückwärts minus', net: (x: number) => `Er steht ${Math.abs(x)} m ${x < 0 ? 'hinter' : 'vor'} dem Start.`, all: (x: number) => `Er ist insgesamt ${x} m gefahren, vor und zurück zusammen.` },
      { f: 'die Leistung eines Akkus in Kilowatt (t in Stunden), Laden plus, Entladen minus', net: (x: number) => `Der Akku enthält ${Math.abs(x)} kWh ${x < 0 ? 'weniger' : 'mehr'} als am Anfang.`, all: (x: number) => `Insgesamt sind ${x} kWh hinein- und herausgeflossen.` },
    ]);
    if (p === n) return areaMeaning.makeCore(rng, d, 'scratchpad');

    const net = d === 1 || rng.chance(0.4);
    return choiceCore({
      instruction: `Eine Kurve zeigt ${s.f}. ${d === 1 ? `Das Stück über der t-Achse hat die Fläche ${p}, das Stück darunter die Fläche ${n}.` : `Zuerst liegt sie über der t-Achse (Fläche ${p1}), dann darunter (Fläche ${n}), dann wieder darüber (Fläche ${p2}).`} Das Ganze geht von 0 bis ${t}.`,
      question: net ? `Was sagt ${m(`\\int_0^{${t}}f(t)\\,dt`)}?` : 'Was sagt die gesamte Fläche, also alle Stücke positiv gezählt?',
      options: shuffle(rng, [
        { text: s.net(p - n), correct: net, feedback: net ? `Richtig. ${d === 1 ? p : `${p1} plus ${p2}`} minus ${n}.` : 'Das wäre das Integral: Dort zählt das untere Stück negativ.', ...(net ? {} : { bug: B('area-signed') }) },
        { text: s.all(p + n), correct: !net, feedback: net ? 'Das wäre die gesamte Fläche. Im Integral zählt das untere Stück negativ.' : `Richtig. Alles zusammengezählt.`, ...(net ? { bug: B('area-signed') } : {}) },
        { text: s.net(-(p - n)), correct: false, feedback: 'Das Stück über der Achse ist der Zuwachs, das darunter der Verlust.' },
      ]),
      explanation: 'Das Integral ist die Bilanz am Ende. Die Fläche zählt jede Bewegung mit.',
    });
  },
};

export const betweenGen: Spec = {
  id: itGen('between-area'), title: 'Fläche zwischen zwei Kurven', skills: [itSkill('between')], difficulties: ALL, provokes: [B('between-flipped')], ...VALUES,
  makeCore(rng, d) {
    const lo = d === 1 ? 0 : d === 2 ? -rng.int(1, 6) : rng.int(-3, 1);
    const hi = d === 1 ? rng.int(1, 6) : d === 2 ? -lo : lo + rng.int(1, 6);
    const w = hi - lo;
    const k = d === 1 ? rng.int(1, 4) : d <= 3 ? rng.int(1, 3) : rng.int(2, 3);
    // untere Kurve minus obere = k(x − lo)(x − hi)
    const diff = [k, -k * (lo + hi), k * lo * hi];
    const g = d === 1 ? [0, diff[1]! * -1, 0] : d === 2 ? [0, 0, -diff[2]!] : d === 3 ? [0, nz(rng, -4, 4), rng.int(-5, 5)] : [d === 4 ? 1 : -1, nz(rng, -3, 3), rng.int(-5, 5)];
    const f = g.map((c, i) => c + diff[i]!);
    const swap = rng.chance(0.5);
    const [one, two] = swap ? [g, f] : [f, g];
    const T = (c: readonly number[]) => poly(c);
    if (d === 5) return askCore({
      instruction: `${m(`f(x)=${T(one)}`)} und ${m(`g(x)=${T(two)}`)} schließen eine Fläche ein. Wie groß ist sie, und wie weit liegen die Kurven an der Stelle ${m(`x=${frac(lo + hi, 2)}`)} auseinander, genau in der Mitte?`,
      find: [{ name: 'A', value: q(k * w ** 3, 6), wrong: [[q(-k * w ** 3, 6), 'Obere Kurve minus untere Kurve.', B('between-flipped')]] }, { name: '\\text{Abstand}', value: q(k * w * w, 4), wrong: [[q(-k * w * w, 4), 'Ein Abstand ist nie negativ.', B('between-flipped')]] }],
      hints: [`Sie schneiden sich bei ${lo} und ${hi}. Integriere den Abstand der beiden.`, `Obere minus untere: ${m(poly(diff.map((c) => -c)))}.`],
      solution: `${m(`A=${frac(k * w ** 3, 6)}`)}, in der Mitte ist der Abstand ${m(frac(k * w * w, 4))}. Kontrolle: Die Fläche ist zwei Drittel von Breite mal größtem Abstand.`,
    });
    return askCore({
      instruction: `Wo schneiden sich ${m(`f(x)=${T(one)}`)} und ${m(`g(x)=${T(two)}`)}? Gib die kleinere Stelle zuerst an. Wie groß ist die Fläche dazwischen?`,
      find: [
        { name: 'x_1', value: lo, wrong: [[hi, 'Die kleinere Stelle zuerst.']] },
        { name: 'x_2', value: hi, wrong: [[lo, 'Hier kommt die größere Stelle hin.']] },
        { name: 'A', value: q(k * w ** 3, 6), wrong: [[q(-k * w ** 3, 6), 'Eine Fläche ist nie negativ: obere Kurve minus untere Kurve.', B('between-flipped')]] },
      ],
      hints: [`Setz beide gleich: ${m(`${poly(diff)}=0`)}.`, `Zwischen ${lo} und ${hi} liegt ${m(T(g))} oben. Integriere ${m(poly(diff.map((c) => -c)))}.`],
      solution: `Schnittstellen ${lo} und ${hi}, Fläche ${m(`${shown(diff, lo, hi)}=${frac(k * w ** 3, 6)}`)}.`,
    });
  },
};
const shown = (diff: readonly number[], a: number, b: number): string => `\\int_{${a}}^{${b}}(${poly(diff.map((c) => -c))})\\,dx`;
export const betweenSetup: Spec = {
  id: itGen('between-setup'), title: 'Welches Integral gibt die Fläche?', skills: [itSkill('between')], difficulties: [1, 3], provokes: [B('between-flipped')], ...VALUES,
  makeCore(rng, d) {
    const k = rng.int(2, 9);
    const c = rng.int(1, 5);
    const [top, low, a, b] = d === 1 ? [lead(k, 'x'), 'x^2', 0, k] : [`${k * k + c}-x^2`, String(c), -k, k];
    const I = (t: string, x: number, y: number) => m(`\\int_{${x}}^{${y}}(${t})\\,dx`);
    return choiceCore({
      instruction: `Gesucht ist die Fläche zwischen ${m(`y=${low}`)} und ${m(`y=${top}`)}.`,
      question: 'Welcher Ansatz stimmt?',
      options: shuffle(rng, [
        { text: I(d === 1 ? `${top}-${low}` : `${top}-${low}`, a, b), correct: true, feedback: 'Richtig. Obere minus untere Kurve, von Schnittstelle zu Schnittstelle.' },
        { text: I(d === 1 ? `${low}-${top}` : `${low}-(${top})`, a, b), correct: false, feedback: 'Setz eine Stelle dazwischen ein: Diese Kurve liegt unten. Das Ergebnis wäre negativ.', bug: B('between-flipped') },
        { text: I(d === 1 ? `${top}+${low}` : `${top}+${low}`, a, b), correct: false, feedback: 'Der Abstand zweier Kurven ist ein Unterschied, keine Summe.' },
        { text: I(`${top}-${low}`, d === 1 ? 1 : 0, b), correct: false, feedback: `Die Kurven schneiden sich schon bei ${a}. Dort beginnt die Fläche.` },
      ]),
      explanation: 'Schnittstellen suchen, dann den Abstand der Kurven integrieren.',
    });
  },
};
export const VALUE_GENERATORS: readonly Spec[] = [powerPoint, elementaryChoice, definiteRules, definiteBound, areaGen, areaMeaning, betweenGen, betweenSetup];
