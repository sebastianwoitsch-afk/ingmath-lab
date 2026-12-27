/** Rechenhilfen mit eigenem Skill: schnell malnehmen und Mittelwert mit geschätzter Mitte. */
import { dec } from '@core/learning/generator/ask';
import type { TaskCore } from '@core/learning/types';
import { grGen, grSkill } from '../ids';
import { ALL, ask, m, round, type Spec, until, VALUES } from './common';

const withNext = (next: string, a: Parameters<typeof ask>[0]): TaskCore => ({ ...ask(a), next });
const COMMA = 'Die Ziffern stimmen, das Komma nicht.';

export const timesElevenGen: Spec = {
  id: grGen('times-eleven'),
  title: 'Mal 11',
  skills: [grSkill('quick-times')],
  next: 'Mit demselben Trick rechnest du 1,1 mal eine Zahl, und das ist nichts anderes als 10 % Aufschlag: Aus 43 € werden 47,30 €. Mal 110 geht auch, da kommt nur eine Null dazu.',
  difficulties: ALL,
  provokes: [],
  ...VALUES,
  makeCore(rng, d) {
    const [a, b] = until(() => {
      const [x, y] = [rng.int(1, 9), rng.int(d === 1 ? 0 : 1, 9)];
      return d === 1 ? (x + y < 10 ? [x, y] : null) : d === 2 ? (x + y > 9 ? [x, y] : null) : [x, y];
    }) as [number, number];
    const n = 10 * a + b;
    const step = a + b < 10 ? `${a} und ${b} außen, dazwischen ${m(`${a}+${b}=${a + b}`)}` : `${m(`${a}+${b}=${a + b}`)}. Die ${a + b - 10} kommt in die Mitte, die 1 wandert zur ${a}`;
    const glued = Number(`${a}${a + b}${b}`);
    if (d <= 2)
      return ask({
        instruction: `Rechne im Kopf: ${m(`11\\cdot ${n}`)}`,
        find: [{ name: `11\\cdot ${n}`, value: 11 * n, wrong: [[glued, 'In die Mitte passt nur eine Ziffer. Die 1 wandert nach links.'], ...(a + b > 9 ? [[11 * n - 100, 'Die 1 vom Übertrag fehlt noch.'] as const] : []), [10 * n, 'Das ist mal 10. Einmal die Zahl fehlt noch.']] }],
        hints: ['Zieh die beiden Ziffern auseinander und schreib ihre Summe dazwischen.', `${step}.`],
        solution: `${step}: ${m(`11\\cdot ${n}=${11 * n}`)}.`,
      });
    if (d === 3) {
      const c = rng.int(1, 9);
      const k = 100 * a + 10 * b + c;
      return ask({
        instruction: `Rechne im Kopf: ${m(`11\\cdot ${k}`)}`,
        find: [{ name: `11\\cdot ${k}`, value: 11 * k, wrong: [...(b + c > 9 ? [[11 * k - 100, 'Der Übertrag aus der letzten Summe fehlt noch.'] as const] : []), ...(a + b > 9 ? [[11 * k - 1000, 'Der Übertrag nach ganz vorne fehlt noch.'] as const] : []), [10 * k, 'Das ist mal 10. Einmal die Zahl fehlt noch.']] }],
        hints: ['Außen stehen die erste und die letzte Ziffer. Dazwischen kommen die Summen der Nachbarn.', `Von rechts: ${c}, dann ${m(`${b}+${c}=${b + c}`)}, dann ${m(`${a}+${b}=${a + b}`)}, dann ${a}. Überträge wandern nach links.`],
        solution: `Zur Probe: ${m(`10\\cdot ${k}+${k}=${11 * k}`)}.`,
      });
    }
    if (d === 4) {
      const [f, x] = rng.pick([[1.1, n], [0.11, n], [11, n / 10], [1.1, n / 10]] as const);
      const r = round(f * x);
      return ask({
        instruction: `Rechne im Kopf: ${m(`${dec(f)}\\cdot ${dec(x)}`)}`,
        find: [{ name: `${dec(f)}\\cdot ${dec(x)}`, value: r, wrong: [[r * 10, COMMA], [round(r / 10), COMMA], [r * 100, COMMA]] }],
        hints: [`Rechne zuerst ${m(`11\\cdot ${n}`)} und setz dann das Komma.`, `${m(`11\\cdot ${n}=${11 * n}`)}.`],
        solution: `${m(`11\\cdot ${n}=${11 * n}`)}, mit Komma: ${m(`${dec(f)}\\cdot ${dec(x)}=${dec(r)}`)}.`,
      });
    }
    return ask({
      instruction: `Welche Zahl gehört für ${m('n')} hin? Rechne im Kopf. ${m(`11\\cdot n=${11 * n}`)}`,
      find: [{ name: 'n', value: n, wrong: [[n + 10, 'Zu groß: Die erste Ziffer enthält vielleicht noch einen Übertrag.'], [n - 10, 'Zu klein, mach die Probe mit mal 11.']] }],
      check: `11\\cdot n=${11 * n}`,
      hints: ['Die letzte Ziffer von n steht schon da.', `n endet auf ${b}. Durch 10 geteilt käme ungefähr ${Math.round(1.1 * n)} heraus, n ist etwa ein Elftel kleiner.`],
      solution: `${m(`n=${n}`)}, denn ${m(`${10 * n}+${n}=${11 * n}`)}.`,
    });
  },
};

export const timesTeensGen: Spec = {
  id: grGen('times-teens'),
  title: 'Zahlen zwischen 10 und 20 malnehmen',
  skills: [grSkill('quick-times')],
  next: 'Das hilft bei Flächen: Ein Raum mit 1,3 m mal 1,4 m hat 1,82 m². Du rechnest 13 mal 14 und setzt danach das Komma. Mit 130 mal 14 klappt es genauso.',
  difficulties: ALL,
  provokes: [],
  ...VALUES,
  makeCore(rng, d) {
    const t = d === 4 ? rng.pick([20, 30]) : 10;
    const [a, b] = d === 1 ? [rng.int(1, 5), rng.int(1, 5)] : d === 4 ? [rng.int(1, 6), rng.int(1, 6)] : [rng.int(3, 9), rng.int(3, 9)];
    const [x, y] = [t + a, t + b];
    const r = x * y;
    const way = `${m(`${x}+${b}=${x + b}`)}, mal ${t} ist ${(x + b) * t}. Dazu ${m(`${a}\\cdot ${b}=${a * b}`)}`;
    const first = `Nimm die Einer der zweiten Zahl zur ersten dazu. Das nimmst du mal ${t}.`;
    if (d === 3) {
      const [p, q] = rng.pick([[10, 1], [10, 10], [1, 10]] as const);
      const v = round(r / (p * q));
      const expr = `${dec(x / p)}\\cdot ${dec(y / q)}`;
      return ask({
        instruction: `Rechne im Kopf: ${m(expr)}`,
        find: [{ name: expr, value: v, wrong: [[r, `${COMMA} Es fehlt ganz.`], [v * 10, COMMA], [round(v / 10), COMMA]] }],
        hints: [`Rechne zuerst ${m(`${x}\\cdot ${y}`)} und setz dann das Komma.`, `${way}.`],
        solution: `${m(`${x}\\cdot ${y}=${r}`)}, mit Komma: ${m(`${expr}=${dec(v)}`)}.`,
      });
    }
    if (d === 5)
      return ask({
        instruction: `Welche Zahl zwischen 10 und 20 gehört für ${m('n')} hin? Rechne im Kopf. ${m(`${x}\\cdot n=${r}`)}`,
        find: [{ name: 'n', value: y, wrong: [[y + 1, 'Knapp daneben, mach die Probe.'], [y - 1, 'Knapp daneben, mach die Probe.'], [b, 'Das ist nur der Teil über 10.']] }],
        check: `${x}\\cdot n=${r}`,
        hints: [`Zieh zuerst ${m(`${x}\\cdot 10=${x * 10}`)} ab.`, `Es bleiben ${r - x * 10}. Wie oft passt ${x} hinein?`],
        solution: `${m(`${r}-${x * 10}=${r - x * 10}`)}, das ist ${b}-mal die ${x}. Also ${m(`n=${y}`)}.`,
      });
    return ask({
      instruction: `Rechne im Kopf: ${m(`${x}\\cdot ${y}`)}`,
      find: [{ name: `${x}\\cdot ${y}`, value: r, wrong: [[t * t + a * b, `Die Mitte fehlt: ${t} mal ${a} und ${t} mal ${b}.`], [(x + b) * t, 'Das Produkt der Einer fehlt noch.'], [x + b + a * b, `Die erste Summe musst du noch mal ${t} nehmen.`]] }],
      hints: [first, `${way}.`],
      solution: `${way}: ${m(`${(x + b) * t}+${a * b}=${r}`)}.`,
    });
  },
};

const list = (xs: readonly number[], unit = ''): string => `${xs.slice(0, -1).map((x) => m(dec(x))).join('; ')} und ${m(dec(xs.at(-1)!))}${unit}`;
const sum = (xs: readonly number[]): number => round(xs.reduce((a, b) => a + b, 0));
const plus = (xs: readonly number[]): string => xs.map((x, i) => (x < 0 ? '-' : i ? '+' : '') + dec(Math.abs(x))).join('');

/** n Werte rund um G; die Summe der Abweichungen ist durch `n / parts` teilbar. */
export const meanGen: Spec = {
  id: grGen('mean-guess'),
  title: 'Mittelwert mit geschätzter Mitte',
  skills: [grSkill('mean')],
  difficulties: ALL,
  provokes: [],
  ...VALUES,
  makeCore(rng, d): TaskCore {
    const n = d === 1 ? 4 : d === 3 ? 4 : 5;
    const G = d === 1 ? rng.pick([50, 60, 70, 80, 90, 100]) : d === 2 ? 10 * rng.int(11, 40) : d === 3 ? 10 * rng.int(4, 30) : d === 4 ? rng.int(4, 40) : 10 * rng.int(5, 20);
    const dev = until(() => {
      const xs = Array.from({ length: n }, () => rng.int(-9, 9));
      const s = sum(xs);
      return s !== 0 && new Set(xs).size === n && (d === 3 ? s % 4 !== 0 && s % 2 === 0 : s % n === 0) ? xs : null;
    });
    const f = d === 4 ? 100 : 1;
    const xs = dev.map((v) => round(G + v / f));
    const [s, mean] = [round(sum(dev) / f), round(G + sum(dev) / f / n)];
    const off = Math.max(...xs.map((v) => Math.abs(v - mean)));
    const far = xs.filter((v) => Math.abs(v - mean) > off - 1e-9);
    const ds = dev.map((v) => v / f);
    const way = `Abweichungen von ${dec(G)}: ${m(`${plus(ds)}=${dec(s)}`)}. Geteilt durch ${n} sind das ${m(dec(round(s / n)))}`;
    if (d === 5) {
      const miss = xs.at(-1)!;
      const known = ds.slice(0, -1);
      return withNext(`Alle fünf Werte ergeben jetzt zusammen ${m(`5\\cdot ${dec(mean)}=${dec(5 * mean)}`)}. So rechnest du aus, was du noch brauchst, um einen bestimmten Schnitt zu erreichen, etwa bei Noten oder beim Verbrauch.`, {
        instruction: `Vier Messwerte sind ${list(xs.slice(0, -1))}. Wie groß muss der fünfte sein, damit der Mittelwert genau ${m(dec(mean))} ist?`,
        find: [{ name: '\\text{fünfter Wert}', value: miss, wrong: [[mean, 'So stimmt es nur, wenn die ersten vier im Schnitt schon genau passen.'], [round(mean - (miss - mean)), 'Falsche Richtung: Liegen die anderen zu tief, muss der letzte zu hoch liegen.']] }],
        hints: ['Alle Abweichungen vom Mittelwert ergeben zusammen 0.', `Die vier Abweichungen von ${dec(mean)} ergeben ${m(`${plus(known.map((v) => round(G + v - mean)))}=${dec(round(mean - miss))}`)}.`],
        solution: `Die vier Werte liegen zusammen um ${dec(round(mean - miss))} daneben. Der fünfte gleicht das aus: ${m(dec(miss))}.`,
      });
    }
    const what = d === 4 ? `Fünf Messungen in Millimetern: ${list(xs)}.` : `Die Werte sind ${list(xs)}.`;
    return withNext(`Mit dem Mittelwert rechnest du weiter, denn er ist dein bester Schätzwert. Mal Anzahl ergibt er wieder die Summe aller Werte: ${m(`${n}\\cdot ${dec(mean)}=${dec(round(n * mean))}`)}. Am weitesten daneben ${far.length > 1 ? 'liegen' : 'liegt'} ${far.map((v) => m(dec(v))).join(' und ')}, dort würdest du zuerst nachmessen.`, {
      instruction: d === 1 ? `${what} Nimm ${G} als geschätzte Mitte. Was ergeben die Abweichungen zusammen, und wie groß ist der Mittelwert?` : `${what} Berechne den Mittelwert im Kopf. Such dir dafür eine runde Zahl als Mitte.`,
      find: [
        ...(d === 1 ? [{ name: '\\text{Abweichungen}', value: s, wrong: [[-s, 'Größer als die Mitte zählt plus, kleiner zählt minus.'] as const] }] : []),
        { name: '\\text{Mittelwert}', value: mean, wrong: [[round(s / n), 'Das ist die mittlere Abweichung. Zähl sie noch zur geschätzten Mitte dazu.'], [round(G + s), `Teile die Summe der Abweichungen noch durch ${n}.`], [round(G - s / n), 'Die Abweichung hat das falsche Vorzeichen.']] },
      ],
      hints: [`Schreib bei jedem Wert nur auf, wie weit er von ${dec(G)} weg ist, mit Vorzeichen.`, `${way}.`],
      solution: `${way}, also ist der Mittelwert ${m(`${dec(G)}${s < 0 ? '-' : '+'}${dec(Math.abs(round(s / n)))}=${dec(mean)}`)}.`,
    });
  },
};

export const meanLifeGen: Spec = {
  id: grGen('mean-weighted'),
  title: 'Mittelwert, wenn Werte öfter vorkommen',
  skills: [grSkill('mean')],
  difficulties: [2, 4, 5],
  provokes: [],
  ...VALUES,
  makeCore(rng, d) {
    if (d === 5) {
      const [n, old] = [rng.pick([4, 5, 9]), rng.int(20, 60)];
      const up = rng.pick([-3, -2, 2, 3]);
      const x = old + up * (n + 1);
      return withNext('So führst du eine Messreihe fort, ohne alles neu zusammenzuzählen. Alten Mittelwert und Anzahl merken reicht, jeder neue Wert verschiebt ihn nur ein Stück.', {
        instruction: `Der Mittelwert von ${n} Messwerten ist ${old}. Dann kommt noch der Wert ${x} dazu. Wie groß ist der neue Mittelwert?`,
        find: [{ name: '\\text{Mittelwert}', value: old + up, wrong: [[round((old + x) / 2), `Der alte Mittelwert steht für ${n} Werte, der neue Wert nur für einen.`], [round(old + (x - old) / n, 3), `Jetzt sind es ${n + 1} Werte.`]] }],
        hints: ['Nimm den alten Mittelwert als geschätzte Mitte. Die alten Werte weichen davon zusammen um 0 ab.', `Nur der neue Wert weicht ab, um ${x - old}. Verteil das auf ${n + 1} Werte.`],
        solution: `${m(`${x - old}:${n + 1}=${up}`)}, also ${m(`${old}${up < 0 ? '-' : '+'}${Math.abs(up)}=${old + up}`)}.`,
      });
    }
    const G = d === 2 ? 10 * rng.int(2, 9) : 50 * rng.int(2, 9);
    const [k, dev] = until(() => {
      const ks = [rng.int(2, 5), rng.int(2, 6), rng.int(1, 5)];
      const vs = [-rng.int(1, d === 2 ? 3 : 8), 0, rng.int(1, d === 2 ? 3 : 8)];
      const [N, S] = [sum(ks), ks.reduce((t, c, i) => t + c * vs[i]!, 0)];
      return [5, 8, 10].includes(N) && S !== 0 && (d === 2 ? S % N === 0 || N === 10 : (100 * S) % N === 0) ? ([ks, vs] as const) : null;
    });
    const [N, S] = [sum(k), k.reduce((t, c, i) => t + c * dev[i]!, 0)];
    const mean = round(G + S / N);
    const [a, b, c] = dev.map((v) => G + v) as [number, number, number];
    return withNext(`Mittelwert mal Anzahl ergibt das Ganze: ${m(`${N}\\cdot ${dec(mean)}=${dec(round(N * mean))}`)} ${d === 2 ? 'Minuten für alle Fahrten' : 'Gramm für alle Teile'}. So planst du auch voraus, zum Beispiel für ${10 * N} ${d === 2 ? 'Fahrten' : 'Teile'}: ${m(dec(round(10 * N * mean)))}.`, {
      instruction: d === 2 ? `Du stoppst ${N} Fahrten in Minuten: ${k[0]}-mal ${a}, ${k[1]}-mal ${b} und ${k[2]}-mal ${c}. Wie lange dauert eine Fahrt im Mittel?` : `${N} Bauteile werden gewogen: ${k[0]} wiegen je ${a} g, ${k[1]} je ${b} g und ${k[2]} je ${c} g. Wie schwer ist ein Teil im Mittel?`,
      find: [{ name: '\\text{Mittelwert}', value: mean, wrong: [[round((a + b + c) / 3), 'Du hast jeden Wert nur einmal gezählt. Häufige Werte zählen öfter.'], [round(G + S / 3), `Es sind ${N} Werte, nicht 3.`], [round(G - S / N), 'Die Abweichung hat das falsche Vorzeichen.']] }],
      hints: [`Nimm ${G} als Mitte. Dann zählen nur die Werte, die davon abweichen.`, `${m(`${k[0]}\\cdot\\left(${dev[0]}\\right)+${k[2]}\\cdot ${dev[2]}=${S}`)}, verteilt auf ${N}.`],
      solution: `${m(`${S}:${N}=${dec(round(S / N))}`)}, also ist der Mittelwert ${m(dec(mean))}.`,
    });
  },
};

export const TRICK_GENERATORS: readonly Spec[] = [timesElevenGen, timesTeensGen, meanGen, meanLifeGen];
