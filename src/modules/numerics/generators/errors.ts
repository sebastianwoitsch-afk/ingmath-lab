/** Rundungsfehler, absoluter und relativer Fehler, Fehlerfortpflanzung. */
import { shuffle } from '@core/learning/generator/choice';
import { nuBug as B, nuGen, nuSkill } from '../ids';
import { ask, choose, d, de, flip, m, option, rd, type Spec, sum, until, VALUES } from './common';

const S = (s: string) => [nuSkill(s)];
const pc = (v: number): string => `${de(v, 3)} %`;

/** Erste n Dualstellen durch Verdoppeln. */
export const bits = (x: number, n: number): number[] => { const out: number[] = []; let r = x; for (let i = 0; i < n; i++) { r = rd(r * 2, 9); const b = r >= 1 ? 1 : 0; out.push(b); r = rd(r - b, 9); } return out; };
export const binaryDigits: Spec = {
  id: nuGen('binary-store'), title: 'Eine Kommazahl im Dualsystem speichern', skills: S('digits'), difficulties: [1, 2, 3], provokes: [B('period-stop')], ...VALUES,
  makeCore(rng, l) {
    if (l === 1) {
      const n = rng.int(3, 4); const x = (2 * rng.int(0, 2 ** (n - 1) - 1) + 1) / 2 ** n; const b = bits(x, n);
      return ask({
        instruction: `Schreib ${m(d(x))} im Dualsystem. Welche Ziffern stehen an den ersten ${n} Stellen nach dem Komma?`,
        find: b.map((v, i) => ({ name: `\\text{Stelle }${i + 1}`, value: v, wrong: [[1 - v, 'Verdopple noch einmal. Kommt 1 oder mehr heraus, ist die Ziffer 1, sonst 0.'] as const] })),
        hints: ['Immer wieder verdoppeln. Was vor dem Komma steht, ist die nächste Ziffer. Nimm dann nur den Teil nach dem Komma weiter.', `${m(`${d(x)}\\cdot 2=${d(2 * x)}`)}, die erste Ziffer ist ${b[0]}.`],
        solution: `${m(`${d(x)}=0{,}${b.join('')}_2`)}. Die Stellen sind Halbe, Viertel, Achtel und so weiter. Hier geht es genau auf.`,
      });
    }
    // Speicher mit n Stellen: abgeschnitten wird, was nicht mehr hineinpasst
    const n = l === 2 ? 4 : 6;
    const x = until(() => { const v = l === 2 ? rng.int(1, 19) / 20 : rng.int(1, 99) / 100; return Number.isInteger(v * 2 ** n) ? null : v; });
    const kept = Math.floor(rd(x * 2 ** n, 6)) / 2 ** n;
    return ask({
      instruction: `Ein einfacher Rechner speichert nur ${n} Dualstellen nach dem Komma, der Rest wird abgeschnitten. Welche Zahl steht nach dem Speichern von ${m(d(x))} wirklich drin, und wie groß ist der Fehler? Schreib beides als Dezimalzahl, auf sechs Stellen.`,
      find: [{ name: '\\text{gespeichert}', value: rd(kept), tolerance: 0.00005, wrong: [[x, 'Diese Zahl geht im Dualsystem nie auf. Es bleibt immer ein Rest.', B('period-stop')], [rd(kept + 1 / 2 ** n), 'Hier wird abgeschnitten, nicht aufgerundet.']] }, { name: '\\text{Fehler}', value: rd(x - kept), tolerance: 0.00005, wrong: [[0, 'Der Bruch hat im Nenner eine 5. Er geht im Dualsystem nie auf.', B('period-stop')]] }],
      hints: [`Der kleinste Schritt ist ${m(`\\frac{1}{${2 ** n}}`)}. Wie oft passt er hinein?`, `${m(`${d(x)}\\cdot ${2 ** n}=${d(x * 2 ** n)}`)}, davon zählt nur der ganze Teil.`],
      solution: `Gespeichert wird ${m(`\\frac{${kept * 2 ** n}}{${2 ** n}}=${d(kept)}`)}, es fehlen ${m(d(x - kept))}. Mehr Stellen machen den Fehler kleiner, aber nie null.`,
    });
  },
};
export const binaryFinite: Spec = {
  id: nuGen('binary-finite'), title: 'Was speichert der Rechner genau?', skills: S('digits'), difficulties: [1, 2], provokes: [B('period-stop')], ...VALUES,
  makeCore(rng, l) {
    const den = l === 1 ? rng.pick([4, 8]) : rng.pick([16, 32]);
    const good = (2 * rng.int(0, den / 2 - 1) + 1) / den;
    const bad = shuffle(rng, l === 1 ? [0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9] : [0.15, 0.35, 0.55, 0.05, 0.65, 0.85, 0.12, 0.24, 0.36, 0.48]).slice(0, 3);
    return choose({
      instruction: 'Ein Computer rechnet mit Dualzahlen.',
      question: 'Welche dieser Zahlen kann er ganz genau speichern?',
      options: shuffle(rng, [option(m(d(good)), true, `Richtig: ${m(`${d(good)}=\\frac{${good * den}}{${den}}`)}, der Nenner ist eine Zweierpotenz.`), ...bad.map((x) => { const h = Math.round(x * 100); let [a, b] = [h, 100]; for (const p of [2, 5]) while (a % p === 0 && b % p === 0) { a /= p; b /= p; } return option(m(d(x)), false, `${m(`${d(x)}=\\frac{${a}}{${b}}`)}. Im Nenner steckt eine 5, also hört die Dualzahl nie auf.`, 'period-stop'); })]),
      explanation: `Kürz jede Zahl als Bruch. Nur bei ${m(`\\frac{${good * den}}{${den}}`)} ist der Nenner eine Zweierpotenz. Alle anderen haben unendlich viele Dualstellen und werden gerundet.`,
    });
  },
};
export const roundEarly: Spec = {
  id: nuGen('round-early'), title: 'Zu früh gerundet', skills: S('digits'), difficulties: [2, 3, 5], provokes: [B('round-early')], ...VALUES,
  makeCore(rng, l) {
    if (l === 5) {
      const [e, n] = [rng.pick([0.05, 0.005, 0.0005]), rng.pick([12, 20, 24, 30, 40, 50, 60, 80, 120, 200])];
      return ask({
        instruction: `Du rundest eine Länge auf ${de(-Math.log10(2 * e), 0)} ${e === 0.05 ? 'Stelle' : 'Stellen'} nach dem Komma. Danach nimmst du sie mal ${n}. Wie groß kann der Fehler im Ergebnis höchstens werden?`,
        find: [{ name: '\\text{Fehler}', value: rd(e * n), wrong: [[e, 'So groß ist er direkt nach dem Runden. Er wird mit malgenommen.', B('round-early')], [rd(2 * e * n), 'Beim Runden liegst du höchstens eine halbe Stelle daneben.']] }],
        hints: ['Beim Runden liegst du höchstens eine halbe Einheit der letzten Stelle daneben.', `Das sind ${m(d(e))}. Der Fehler wird mitvergrößert.`],
        solution: `${m(`${d(e)}\\cdot ${n}=${d(e * n)}`)}. Aus einem winzigen Rundungsfehler wird durch Malnehmen ein sichtbarer.`,
      });
    }
    const [a, b, n] = until(() => { const [x, y, k] = [rng.int(2, 40), rng.pick(l === 2 ? [3, 6, 9] : [7, 11, 13]), rng.int(2, 12) * (l === 2 ? 10 : 1)]; return x % y && (y % 3 || x % 3) && rd(rd(x / y, 1) - x / y, 9) ? [x, y, l === 2 ? k * (y / 3) : k * y] : null; });
    const early = rd(rd(a / b, 1) * n); const exact = rd((a * n) / b);
    return ask({
      instruction: `Du sollst ${m(`\\frac{${a}}{${b}}\\cdot ${n}`)} ausrechnen. Einmal rundest du den Bruch zuerst auf eine einzige Stelle nach dem Komma, einmal rechnest du ohne Zwischenrunden. Was kommt jeweils heraus?`,
      find: [{ name: '\\text{früh gerundet}', value: early, wrong: [[exact, 'Das ist der genaue Wert. Hier soll der Bruch zuerst gerundet werden.']] }, { name: '\\text{genau}', value: exact, wrong: [[early, 'Das ist der Wert mit früher Rundung. Rechne erst mal und dann geteilt.', B('round-early')]] }],
      hints: [`${m(`\\frac{${a}}{${b}}\\approx ${d(a / b, 3)}`)}, auf eine Stelle gerundet ${m(d(rd(a / b, 1)))}.`, `Ohne Runden: erst ${m(`${a}\\cdot ${n}=${a * n}`)}, dann durch ${b}.`],
      solution: `${m(`${d(rd(a / b, 1))}\\cdot ${n}=${d(early)}`)}, genau sind es ${m(d(exact))}. Der kleine Fehler wurde ${n}-mal so groß.`,
    });
  },
};
export const cancellation: Spec = {
  id: nuGen('cancellation'), title: 'Fast gleiche Zahlen abziehen', skills: S('digits'), difficulties: [3, 4, 5], provokes: [B('cancellation')], ...VALUES,
  makeCore(rng, l) {
    const head = rng.int(11, 98);
    const [p, q] = until(() => { const [x, y] = [rng.int(100, 9900), rng.int(100, 9900)]; const [u, v] = [head + x / 1e4, head + y / 1e4]; const gap = Math.abs(x - y); return x > y && gap > (l === 3 ? 400 : 15) && gap < (l === 3 ? 1500 : 400) && rd(u, 2) !== rd(v, 2) && Math.abs(rd(rd(u, 2) - rd(v, 2)) - rd(u - v)) > 0.001 && x % 10 && y % 10 ? [u, v] : null; });
    const [P, Q] = [rd(p, 2), rd(q, 2)]; const [stored, exact] = [rd(P - Q), rd(p - q)];
    const rel = (Math.abs(stored - exact) / exact) * 100;
    if (l === 5) return ask({
      instruction: `Ein Rechner behält nur vier geltende Ziffern. Er soll ${m(`${d(p)}-${d(q)}`)} ausrechnen. Um wie viel Prozent liegt sein Ergebnis daneben? Runde auf ganze Prozent.`,
      find: [{ name: '\\text{Fehler in \\%}', value: Math.round(rel), tolerance: 0.6, wrong: [[0, 'Jede Zahl für sich ist fast genau. Der Unterschied ist es nicht.', B('cancellation')], [Math.round((Math.abs(stored - exact) / stored) * 100), 'Verglichen wird mit dem wahren Unterschied, nicht mit dem falschen.']] }],
      hints: [`Gespeichert sind ${m(d(P))} und ${m(d(Q))}, der Unterschied ist dort ${m(d(stored))}.`, `Genau sind es ${m(d(exact))}.`],
      solution: `${m(`\\frac{|${d(stored)}-${d(exact)}|}{${d(exact)}}\\approx ${d(rel / 100, 3)}`)}, das sind rund ${Math.round(rel)} %. Beide Zahlen waren auf besser als 0,1 % genau.`,
    });
    return ask({
      instruction: `Ein Rechner behält von jeder Zahl nur vier geltende Ziffern. Er soll ${m(`${d(p)}-${d(q)}`)} ausrechnen. Was zeigt er an, und was wäre richtig?`,
      find: [{ name: '\\text{Anzeige}', value: stored, wrong: [[exact, 'Das wäre genau. Runde vorher beide Zahlen auf vier Ziffern.']] }, { name: '\\text{richtig}', value: exact, wrong: [[stored, 'Das ist die Anzeige. Rechne mit allen Ziffern.', B('cancellation')]] }],
      hints: [`Vier geltende Ziffern: ${m(d(P))} und ${m(d(Q))}.`, 'Zieh einmal die gerundeten und einmal die genauen Zahlen voneinander ab.'],
      solution: `Anzeige ${m(d(stored))}, richtig ${m(d(exact))}. Die vorderen Ziffern heben sich weg, übrig bleibt fast nur der Rundungsfehler. Das heißt Auslöschung.`,
    });
  },
};

const THINGS = [['Ein Bolzen soll', 'mm', 'lang sein'], ['Ein Sack soll', 'kg', 'wiegen'], ['Ein Netzteil soll', 'V', 'liefern'], ['Ein Tank soll', 'Liter', 'fassen'], ['Ein Ofen soll', '°C', 'haben']] as const;
export const errorSize: Spec = {
  id: nuGen('error-size'), title: 'Absoluter und relativer Fehler', skills: S('error'), difficulties: [1, 2, 3], provokes: [B('wrong-base')], ...VALUES,
  makeCore(rng, l) {
    const [who, unit, verb] = rng.pick(THINGS);
    if (l === 3) {
      const [t, p] = [rng.pick([20, 40, 50, 60, 80, 120, 150, 200, 250, 400]), rng.pick([0.5, 1, 1.5, 2, 2.5, 4, 5])];
      const a = rd((t * p) / 100);
      return ask({
        instruction: `${who} ${t} ${unit} ${verb}. Erlaubt sind ${de(p)} % Abweichung. Wie groß darf der Fehler höchstens sein (in ${unit}), und was ist der kleinste erlaubte Messwert?`,
        find: [{ name: '\\text{Fehler}', value: a, wrong: [[p, 'Das ist die Prozentzahl. Nimm sie vom Sollwert.']] }, { name: '\\text{kleinster Wert}', value: rd(t - a), wrong: [[rd(t + a), 'Das ist der größte erlaubte Wert.'], [t - p, 'Die Prozentzahl darfst du nicht direkt abziehen.']] }],
        hints: [`${de(p)} % heißt: ${m(d(p / 100))} mal den Sollwert.`, `${m(`${d(p / 100)}\\cdot ${t}=${d(a)}`)}.`],
        solution: `Erlaubt sind ${de(a)} ${unit} nach oben und unten, also ab ${de(t - a)} ${unit}.`,
      });
    }
    const t = l === 1 ? rng.pick([10, 20, 50, 100, 200]) : rng.pick([25, 40, 80, 125, 160, 250, 400, 500]);
    const e = rd((t * rng.pick(l === 1 ? [1, 2, 3, 4, 5, 10] : [0.4, 0.8, 1.2, 1.6, 2.4, 3.2, 6])) / 100);
    const x = rd(t + flip(rng) * e);
    return ask({
      instruction: `${who} ${t} ${unit} ${verb}. Du misst ${de(x)} ${unit}. Wie groß sind der absolute Fehler (in ${unit}) und der relative Fehler (in Prozent)?`,
      find: [{ name: '\\text{absolut}', value: e, wrong: [[-e, 'Für die Größe des Fehlers zählt das Vorzeichen nicht.']] }, { name: '\\text{relativ in \\%}', value: rd((e / t) * 100), tolerance: 0.004, wrong: [[rd((e / x) * 100, 3), 'Du hast durch den Messwert geteilt. Verglichen wird mit dem wahren Wert.', B('wrong-base')], [rd(e / t), 'Das ist die Dezimalzahl. Für Prozent nimm noch mal 100.'], [e, 'Das ist der absolute Fehler. Teil ihn durch den Sollwert.']] }],
      hints: ['Absolut: Messwert minus wahrer Wert, ohne Vorzeichen.', `Relativ: ${m(`\\frac{${d(e)}}{${t}}`)}, dann mal 100.`],
      solution: `Absolut ${de(e)} ${unit}, relativ ${m(`\\frac{${d(e)}}{${t}}`)}, das sind ${pc((e / t) * 100)}.`,
    });
  },
};
export const errorSum: Spec = {
  id: nuGen('error-sum'), title: 'Fehler beim Zusammenzählen und Abziehen', skills: S('error'), difficulties: [2, 3, 4], provokes: [B('errors-cancel')], ...VALUES,
  makeCore(rng, l) {
    const [ea, eb] = until(() => { const [x, y] = [rng.int(1, 9) / 10, rng.int(1, 9) / 10]; return x === y ? null : [x, y]; });
    const [a, b] = [rng.int(40, 99), rng.int(10, 35)];
    if (l === 4) {
      const D = a - b;
      const e = rd(ea + eb);
      return ask({
        instruction: `Eine Wandstärke wird aus Außenmaß ${m(`${a}\\pm ${d(ea)}`)} mm minus Innenmaß ${m(`${b}\\pm ${d(eb)}`)} mm bestimmt. Wie groß ist der größte Fehler in mm, und wie viel Prozent sind das vom Ergebnis? Runde auf eine Stelle.`,
        find: [{ name: '\\text{Fehler in mm}', value: e, wrong: [[rd(Math.abs(ea - eb)), 'Fehler heben sich nicht verlässlich auf. Zähl sie zusammen.', B('errors-cancel')]] }, { name: '\\text{in \\%}', value: rd((e / D) * 100, 1), tolerance: 0.06, wrong: [[rd((Math.abs(ea - eb) / D) * 100, 1), 'Fehler heben sich nicht verlässlich auf. Zähl sie zusammen.', B('errors-cancel')], [rd((e / a) * 100, 1), 'Vergleich mit dem Ergebnis, nicht mit dem Außenmaß.']] }],
        hints: ['Auch beim Abziehen werden die Fehler zusammengezählt.', `Das Ergebnis ist ${D} mm, der Fehler ${m(`${d(ea)}+${d(eb)}`)} mm.`],
        solution: `${de(e)} mm von ${D} mm, das sind ${pc(rd((e / D) * 100, 1))}. Je kleiner der Unterschied, desto schlimmer der relative Fehler.`,
      });
    }
    const minus = l === 3 || rng.chance(0.5);
    const third = l === 3 ? rng.int(1, 9) / 10 : 0; const c = rng.int(2, 8);
    const v = minus ? a - b - (third ? c : 0) : a + b;
    const e = sum([ea, eb, third]);
    return ask({
      instruction: `Gemessen sind ${m(`a=${a}\\pm ${d(ea)}`)} cm und ${m(`b=${b}\\pm ${d(eb)}`)} cm${third ? ` und ${m(`c=${c}\\pm ${d(third)}`)} cm` : ''}. Wie groß ist ${m(`a${minus ? '-' : '+'}b${third ? '-c' : ''}`)}, und wie groß kann der Fehler höchstens sein (in cm)?`,
      find: [{ name: '\\text{Wert}', value: v, wrong: [[a + b, 'Achte auf das Vorzeichen zwischen den Größen.']] }, { name: '\\text{Fehler}', value: e, wrong: [[rd(Math.abs(ea - eb - third)), 'Im schlimmsten Fall wirken alle Fehler in dieselbe Richtung.', B('errors-cancel')], [Math.max(ea, eb, third), 'Es zählt nicht nur der größte, sondern alle zusammen.']] }],
      hints: ['Mit den Werten rechnest du wie gewohnt.', 'Die Fehler werden immer zusammengezählt, auch bei minus.'],
      solution: `${m(`${v}\\pm ${d(e)}`)} cm.`,
    });
  },
};
const FORMULAS = [
  { tex: 'V=a^3', what: 'Ein Würfel hat das Volumen', parts: [['a', 'Kante', 3]] },
  { tex: 'A=\\frac{\\pi}{4}d^2', what: 'Ein Kreis hat die Fläche', parts: [['d', 'Durchmesser', 2]] },
  { tex: 'P=\\frac{U^2}{R}', what: 'Ein Heizdraht hat die Leistung', parts: [['U', 'Spannung', 2], ['R', 'Widerstand', 1]] },
  { tex: 'E=\\frac{1}{2}mv^2', what: 'Ein Wagen hat die Bewegungsenergie', parts: [['m', 'Masse', 1], ['v', 'Tempo', 2]] },
  { tex: 'V=\\frac{\\pi}{4}d^2h', what: 'Ein Zylinder hat das Volumen', parts: [['d', 'Durchmesser', 2], ['h', 'Höhe', 1]] },
  { tex: 'I=\\frac{b\\,h^3}{12}', what: 'Ein Balken hat das Flächenträgheitsmoment', parts: [['b', 'Breite', 1], ['h', 'Höhe', 3]] },
] as const;
export const errorProduct: Spec = {
  id: nuGen('error-product'), title: 'Fehler beim Malnehmen und Hochnehmen', skills: S('error'), difficulties: [3, 4, 5], provokes: [B('power-once')], ...VALUES,
  makeCore(rng, l) {
    const f = rng.pick(l === 3 ? FORMULAS.slice(0, 2) : FORMULAS.slice(2));
    const e = f.parts.map(() => rng.int(1, 12) / 4);
    const total = sum(f.parts.map(([, , n], i) => n * e[i]!));
    const once = sum(e);
    const given = f.parts.map(([s, name], i) => `${name} ${m(s)} auf ${de(e[i]!)} %`).join(' und ');
    if (l === 5) {
      const i = f.parts.findIndex(([, , n]) => n > 1); const [s, name, n] = f.parts[i]!; const [s2, name2] = f.parts[1 - i]!;
      return ask({
        instruction: `${f.what} ${m(f.tex)}. Das Ergebnis soll auf ${de(total)} % genau sein. ${name2} ${m(s2)} kennst du auf ${de(e[1 - i]!)} %. Auf wie viel Prozent genau musst du ${name} ${m(s)} messen?`,
        find: [{ name: `\\text{Fehler von }${s}\\text{ in \\%}`, value: e[i]!, wrong: [[rd(total - e[1 - i]!), `Dieser Fehler zählt ${n}-mal, weil ${m(s)} die Hochzahl ${n} hat. Teil noch durch ${n}.`, B('power-once')], [total, 'Ein Teil des erlaubten Fehlers ist schon verbraucht.']] }],
        hints: ['Zieh zuerst ab, was die andere Größe schon verbraucht.', `Es bleiben ${de(total - e[1 - i]!)} %. ${m(s)} steht hoch ${n}.`],
        solution: `${m(`(${d(total)}-${d(e[1 - i]!)}):${n}=${d(e[i]!)}`)}. Größen mit hoher Hochzahl musst du besonders genau messen.`,
      });
    }
    return ask({
      instruction: `${f.what} ${m(f.tex)}. Du kennst ${given} genau. Auf wie viel Prozent genau ist das Ergebnis im schlimmsten Fall ungefähr?`,
      find: [{ name: '\\text{Fehler in \\%}', value: total, wrong: [[once, 'Die Hochzahl fehlt. Eine Größe hoch 2 bringt ihren Fehler zweimal mit.', B('power-once')], [Math.max(...e), 'Alle Fehler zählen, nicht nur der größte.']] }],
      hints: ['Beim Malnehmen und Teilen werden die relativen Fehler zusammengezählt.', 'Steht eine Größe hoch n, zählt ihr Fehler n-mal.'],
      solution: `${m(`${f.parts.map(([, , n], i) => `${n > 1 ? `${n}\\cdot ` : ''}${d(e[i]!)}`).join('+')}=${d(total)}`)}, also rund ${pc(total)}.`,
    });
  },
};
export const ERROR_GENERATORS: readonly Spec[] = [binaryDigits, binaryFinite, roundEarly, cancellation, errorSize, errorSum, errorProduct];
