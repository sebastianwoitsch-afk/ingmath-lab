/** Jagdaufgaben zu den übrigen Denkfehlern im Grundrechnen und zu den fünf Riesen, jede klein und mit großen Zahlen. */
import type { TrapSpec } from '@core/learning/generator/trap';
import { gcd, round, until } from './generators/common';
import { hasCarry, t, withoutCarry, z } from './generators/sized/kit';
import { grBug, grGen, grSkill } from './ids';

const u = (x: number, unit: string): string => `${z(x)}\\,\\text{${unit}}`;
const pct = (x: number): string => `${z(x)}\\,\\%`;
const trap = (slug: string, skill: string, make: TrapSpec['make']): TrapSpec => ({ id: grGen(`trap-${slug}`), bug: grBug(slug), skill: grSkill(skill), make, big: true });

export const FIELD_TRAPS: readonly TrapSpec[] = [
  trap('minus-minus', 'signed', (r, big) => {
    const [a, b] = big ? [10 * r.int(21, 89), 10 * r.int(21, 89)] : [r.int(2, 12), r.int(2, 12)];
    const lo = a - b;
    return {
      ask: `Dein Konto hat ${t(a)} €. Die Bank streicht eine falsche Abbuchung von ${t(b)} €. Was ergibt \\(${z(a)}-(-${z(b)})\\)?`,
      from: `${a}-(-${b})`,
      right: z(a + b),
      wrong: z(lo),
      also: [[z(-a - b), 'Das Guthaben wird größer, nicht zu Schulden.']],
      slip: `Dann hättest du die ${t(b)} € noch einmal bezahlt. Gestrichene Schulden machen dich reicher.`,
      why: `Zwei Minus hintereinander werden plus: ${t(a)} + ${t(b)} = ${t(a + b)}.`,
    };
  }),
  trap('sign-product', 'signed', (r, big) => {
    const [a, b] = big ? [10 * r.int(3, 19), 10 * r.int(3, 9)] : [r.int(3, 9), r.int(3, 9)];
    return {
      ask: `Eine Firma bucht ${t(a)}-mal eine Gebühr von ${t(b)} € zurück. Was ergibt \\((-${z(a)})\\cdot(-${z(b)})\\)?`,
      from: `(-${a})\\cdot(-${b})`,
      right: z(a * b),
      wrong: z(-a * b),
      also: [[z(-a - b), 'Hier wird malgenommen, nicht zusammengezählt.']],
      slip: 'Jedes Minus dreht die Richtung um. Zweimal umgedreht zeigt wieder nach vorn.',
      why: `Minus mal Minus ist plus: ${t(a)} · ${t(b)} = ${t(a * b)}.`,
    };
  }),
  trap('left-to-right', 'order', (r, big) => {
    const [b, c] = big ? [10 * r.int(2, 9), r.int(4, 15)] : [r.int(2, 6), r.int(2, 7)];
    const a = b * c + (big ? 50 * r.int(2, 40) : r.int(3, 20));
    return {
      ask: `Von ${t(a)} Fliesen gehen ${b} Kartons mit je ${c} Stück weg. Was ergibt \\(${z(a)}-${b}\\cdot ${c}\\)?`,
      from: `${a}-${b}\\cdot ${c}`,
      right: z(a - b * c),
      wrong: z((a - b) * c),
      also: [[z(a + b * c), 'Die Kartons gehen weg, sie kommen nicht dazu.']],
      slip: `Du hast zuerst ${t(a)} − ${b} gerechnet. Dann wären mehr Fliesen übrig als vorher.`,
      why: `Punkt vor Strich: ${b} · ${c} = ${t(b * c)}, dann ${t(a)} − ${t(b * c)} = ${t(a - b * c)}.`,
    };
  }),
  trap('gcd-lcm-swapped', 'divisors', (r, big) => {
    const [x, y, g] = until(() => {
      const p = [r.int(2, big ? 9 : 5), r.int(3, big ? 11 : 7), big ? r.pick([12, 15, 20, 24, 25, 30, 40, 60]) : r.int(2, 6)] as const;
      return p[0] < p[1] && gcd(p[0], p[1]) === 1 && (!big || p[0] * p[2] >= 50) ? p : null;
    });
    return {
      ask: `Zwei Leisten sind ${t(x * g)} cm und ${t(y * g)} cm lang. Beide werden in gleich lange Stücke gesägt, ohne Rest und so lang wie möglich. Wie lang ist ein Stück?`,
      right: u(g, 'cm'),
      wrong: u(x * y * g, 'cm'),
      also: [[u(1, 'cm'), 'Das geht ohne Rest, aber es geht viel länger.']],
      slip: `Ein Stück kann nicht länger sein als die Leiste. ${t(x * y * g)} ist das kgV.`,
      why: `Gesucht ist der größte gemeinsame Teiler: ${t(x * g)} = ${g} · ${x} und ${t(y * g)} = ${g} · ${y}.`,
    };
  }),
  trap('decimal-places', 'decimals', (r, big) => {
    const [a, b] = big ? [100 * r.int(12, 89), r.int(2, 9)] : [r.int(2, 9), r.int(2, 9)];
    const [x, y] = big ? [a, round(b / 100)] : [round(a / 10), round(b / 100)];
    const v = round(x * y);
    return {
      ask: `Was ergibt \\(${z(x)}\\cdot ${z(y)}\\)?`,
      from: `${z(x).replaceAll('\\,', '')}\\cdot ${z(y)}`,
      right: z(v),
      wrong: z(round(v * 10)),
      also: [[z(round(v * 100)), 'Die Stellen hinter dem Komma fehlen fast ganz.', 'same']],
      slip: big ? `Überschlag: 1 % von ${t(x)} sind ${t(x / 100)}. Davon ${b}-mal so viel, mehr wird es nicht.` : 'Die Ziffern stimmen, das Komma nicht. Zähl die Stellen hinter dem Komma beider Zahlen zusammen.',
      why: big ? `${t(x / 100)} · ${b} = ${t(v)}.` : `${a} · ${b} = ${a * b}, dazu drei Stellen hinter dem Komma: ${t(v)}.`,
    };
  }),
  trap('longer-is-bigger', 'decimals', (r, big) => {
    const [n, k] = [big ? r.int(1010, 9890) : r.int(0, 9), r.int(3, 9)];
    const long = n + (k - 1) / 10 + r.int(11, 99) / 1000;
    return {
      ask: `${big ? 'Zwei Zählerstände' : 'Zwei Blechdicken in Millimetern'}: \\(${z(n + k / 10)}\\) und \\(${z(long)}\\). Was stimmt?`,
      right: `${z(n + k / 10)}>${z(long)}`,
      wrong: `${z(long)}>${z(n + k / 10)}`,
      also: [[`${z(long)}=${z(n + k / 10)}`, `Schon die Zehntel sind verschieden: ${k - 1} und ${k}.`]],
      slip: 'Mehr Stellen machen eine Zahl nicht größer. Häng bei der kurzen Nullen an und vergleich Stelle für Stelle.',
      why: `Die erste Stelle, die sich unterscheidet, sind die Zehntel: ${k} ist mehr als ${k - 1}.`,
    };
  }),
  trap('cut-off', 'rounding', (r, big) => {
    const [n, d] = [r.int(12, 98), r.int(5, 9)];
    const x = big ? n * 1000 + d * 100 + r.int(11, 89) : round(n / 10 + d / 100);
    const [low, high] = big ? [n * 1000, (n + 1) * 1000] : [round(n / 10), round((n + 1) / 10)];
    return {
      ask: `Runde \\(${z(x)}\\) auf ${big ? 'Tausender' : 'eine Stelle hinter dem Komma'}.`,
      right: z(high),
      wrong: z(low),
      also: [[z(big ? round(x / 100, 0) * 100 : Math.round(x)), big ? 'Das ist auf Hunderter gerundet.' : 'Das ist auf Ganze gerundet.']].filter(([l]) => l !== z(high) && l !== z(low)) as never,
      slip: `Du hast einfach abgeschnitten. Die nächste Ziffer ist ${d}, ab 5 geht es nach oben.`,
      why: `Rechts daneben steht ${d}, also aufrunden. ${t(high)} liegt auch näher an ${t(x)} als ${t(low)}.`,
    };
  }),
  trap('percent-shift', 'fraction-percent', (r, big) => {
    const p = r.int(2, 9);
    const n = 100 * r.int(12, 95);
    if (big)
      return {
        ask: `Wie viel sind \\(${pct(p)}\\) von \\(${z(n)}\\) €?`,
        right: u((n * p) / 100, '€'),
        wrong: u((n * p) / 10, '€'),
        also: [[u(n / p < 1 ? 1 : round(n - (n * p) / 100), '€'), 'Das ist der Rest, der übrig bleibt.']],
        slip: `So viel wären ${10 * p} %. Prozent heißt Hundertstel, nicht Zehntel.`,
        why: `1 % von ${t(n)} sind ${t(n / 100)}. Mal ${p} ergibt ${t((n * p) / 100)}.`,
      };
    return {
      ask: `Ein Messwert weicht um \\(${z(p / 100)}\\) ab. Wie viel Prozent sind das?`,
      right: pct(p),
      wrong: pct(p * 10),
      also: [[pct(p / 100), 'Das Komma muss noch wandern. Prozent heißt Hundertstel.', 'same']],
      slip: 'Das Komma wandert genau zwei Stellen, nicht eine und nicht drei.',
      why: `${t(p / 100)} sind ${p} Hundertstel, also ${p} %.`,
    };
  }),
  trap('percent-base', 'percent', (r, big) => {
    const p = r.pick([10, 20, 25, 40, 50]);
    const G = (big ? 400 : 20) * r.int(2, 24);
    const E = (G * (100 - p)) / 100;
    return {
      ask: `Nach \\(${pct(p)}\\) Rabatt kostet ein Gerät noch \\(${z(E)}\\) €. Was hat es vorher gekostet?`,
      right: u(G, '€'),
      wrong: u(round(E * (1 + p / 100)), '€'),
      also: E + p === G ? [[u(E, '€'), 'Das ist der Preis mit Rabatt.']] : [[u(E + p, '€'), 'Prozente sind keine Euro.']],
      slip: `Du hast ${p} % vom neuen Preis dazugezählt. Der Rabatt bezog sich aber auf den alten.`,
      why: `${t(E)} € sind ${100 - p} % vom alten Preis. 1 % sind ${t(round(E / (100 - p)))} €, 100 % also ${t(G)} €.`,
    };
  }),
  trap('percent-add', 'percent', (r, big) => {
    const p = r.pick([10, 20, 30, 40, 50]);
    const G = big ? 1000 * r.int(2, 48) : 100 * r.int(1, 9);
    const v = (G * (100 + p) * (100 - p)) / 10000;
    return {
      ask: `Ein Preis von \\(${z(G)}\\) € steigt um \\(${pct(p)}\\) und sinkt danach um \\(${pct(p)}\\). Wie hoch ist er jetzt?`,
      right: u(v, '€'),
      wrong: u(G, '€'),
      also: [[u((G * (100 + p)) / 100, '€'), 'Das ist erst der Preis nach dem Anstieg.']],
      slip: `Die ${p} % beim Sinken gelten für den höheren Preis. Es geht also mehr weg, als dazukam.`,
      why: `Erst ${t((G * (100 + p)) / 100)} €, davon ${100 - p} % sind ${t(v)} €.`,
    };
  }),
  trap('inverse-proportion', 'rule-of-three', (r, big) => {
    const [a, f, k] = [r.int(2, big ? 9 : 4), r.int(2, 4), big ? 10 * r.int(6, 40) : r.int(2, 9)];
    const h = f * k;
    return {
      ask: `${a} gleiche Pumpen leeren ein Becken in ${t(h)} Stunden. Wie lange brauchen ${a * f} Pumpen?`,
      right: u(k, 'h'),
      wrong: u(h * f, 'h'),
      also: [[u(h, 'h'), 'Mehr Pumpen müssen schneller fertig sein.']],
      slip: 'Mehr Pumpen brauchen weniger Zeit, nicht mehr. Hier wird geteilt.',
      why: `${f}-mal so viele Pumpen brauchen den ${f}. Teil der Zeit: ${t(h)} : ${f} = ${t(k)}.`,
    };
  }),
  trap('power-ten-sign', 'powers-of-ten', (r, big) => {
    const [a, n] = [r.int(11, 98) / 10, big ? r.int(5, 8) : r.int(2, 4)];
    if (big) {
      const v = round(a * 10 ** n);
      return {
        ask: `Eine Stadt verbraucht im Jahr \\(${z(v)}\\) Liter Trinkwasser. Wie heißt das mit Zehnerpotenz?`,
        from: `${v}`,
        right: `${z(a)}\\cdot 10^${n}`,
        wrong: `${z(a)}\\cdot 10^{-${n}}`,
        also: [[`${z(a)}\\cdot 10^${n - 1}`, `Zähl die Stellen hinter der ersten Ziffer. Es sind ${n}.`]],
        slip: 'Eine negative Hochzahl macht eine winzige Zahl daraus, weniger als einen Tropfen.',
        why: `Das Komma wandert ${n} Stellen nach links, die Zahl ist groß, also ist die Hochzahl positiv.`,
      };
    }
    const v = (a / 10 ** n).toFixed(n + 1).replace(/0+$/, '').replace('.', '{,}');
    return {
      ask: `Eine Folie ist \\(${v}\\) m dick. Wie heißt das mit Zehnerpotenz?`,
      from: v,
      right: `${z(a)}\\cdot 10^{-${n}}`,
      wrong: `${z(a)}\\cdot 10^${n}`,
      also: [[`${z(a)}\\cdot 10^{-${n + 1}}`, `Eine Stelle zu weit. Zähl, bis das Komma hinter der ersten Ziffer steht: ${n}.`]],
      slip: `So wäre die Folie ${t(round(a * 10 ** n))} m dick.`,
      why: `Das Komma wandert ${n} Stellen nach rechts, die Zahl ist kleiner als 1, also ist die Hochzahl negativ.`,
    };
  }),
  trap('unit-square', 'units', (r, big) => {
    const [from, to, f, len] = r.pick<readonly [string, string, number, number]>(big ? [['m²', 'cm²', 1e4, 100], ['m²', 'mm²', 1e6, 1000], ['m³', 'l', 1000, 10]] : [['cm²', 'mm²', 100, 10], ['m²', 'dm²', 100, 10], ['dm²', 'cm²', 100, 10]]);
    const x = big ? r.int(12, 95) / 10 : r.int(2, 9);
    return {
      ask: `Wie viel sind \\(${u(x, from)}\\) in ${to}?`,
      right: u(round(x * f), to),
      wrong: u(round(x * len), to),
      also: [[u(round(x / f, 9), to), 'Die kleinere Einheit braucht die größere Zahl.']],
      slip: `Mit ${t(len)} rechnest du nur eine Länge um. Bei ${from.endsWith('³') ? 'einem Raum zählt der Faktor dreimal' : 'einer Fläche zählt der Faktor zweimal'}.`,
      why: `1 ${from} sind ${t(f)} ${to}, mal ${t(x)} ergibt ${t(round(x * f))}.`,
    };
  }),
  trap('unit-mismatch', 'unit-check', (r, big) => {
    const [x, y] = big ? [20 * r.int(3, 12), 10 * r.int(12, 60)] : [r.int(2, 9) * 5, r.int(2, 9)];
    if (r.chance(0.5))
      return {
        ask: `Ein Zug fährt \\(${u(x * y, 'm')}\\) mit \\(${x}\\,\\frac{\\text{m}}{\\text{s}}\\). Wie lange dauert das? Achte auf die Einheit.`,
        right: `\\frac{s}{v}=${u(y, 's')}`,
        wrong: `s\\cdot v=${u(x * y * x, 's')}`,
        also: [[`\\frac{v}{s}=${z(round(1 / y, 4))}\\,\\text{s}`, 'Dabei bliebe eins durch Sekunde übrig, keine Zeit.', 'same']],
        slip: 'Meter mal Meter durch Sekunde ergibt keine Sekunde. Die Formel kann nicht stimmen.',
        why: `Meter geteilt durch Meter je Sekunde lässt Sekunden übrig: ${t(x * y)} : ${x} = ${t(y)}.`,
      };
    return {
      ask: `Ein Träger wiegt je Meter \\(${u(x, 'kg')}\\) und ist \\(${u(y, 'm')}\\) lang. Wie schwer ist er? Achte auf die Einheit.`,
      right: u(x * y, 'kg'),
      wrong: u(round(x / y, 4), 'kg'),
      also: [[u(x + y, 'kg'), 'Kilogramm je Meter und Meter darfst du nicht zusammenzählen.', 'same']],
      slip: 'Kilogramm je Meter geteilt durch Meter ergibt kg/m². Das ist kein Gewicht.',
      why: `Kilogramm je Meter mal Meter lässt Kilogramm übrig: ${t(x)} · ${t(y)} = ${t(x * y)}.`,
    };
  }),
  trap('implausible', 'plausible', (r, big) => {
    const [f, n] = [r.pick([0.4, 0.5, 0.8]), (big ? 100 : 5) * r.int(4, 48)];
    const v = round(f * n);
    return {
      ask: `Ein Akku hat \\(${z(n)}\\) Wh und gibt davon das \\(${z(f)}\\)-Fache ab. Welches Ergebnis kann stimmen?`,
      right: u(v, 'Wh'),
      wrong: u(round(n / f), 'Wh'),
      also: [[u(round(v / 10), 'Wh'), `Viel zu wenig: ${t(f)} ist ${f === 0.5 ? 'genau' : f < 0.5 ? 'knapp' : 'mehr als'} die Hälfte.`]],
      slip: `Mehr als ${t(n)} Wh kann der Akku nicht abgeben. Mal eine Zahl unter 1 macht kleiner.`,
      why: `${t(f)} von ${t(n)} sind ${t(v)}, das ist weniger als vorher.`,
    };
  }),
  /* ── die fünf Riesen ── */
  trap('zero-lost', 'quick-times', (r, big) => {
    const [a, b, p, q] = [r.int(11, 19), r.int(2, 9), big ? r.pick([100, 1000]) : 10, big ? r.pick([10, 100]) : 10];
    const [x, y, v] = [a * p, b * q, a * b * p * q];
    return {
      ask: `${t(y)} Kisten mit je ${t(x)} Schrauben. Was ergibt \\(${z(x)}\\cdot ${z(y)}\\)?`,
      from: `${x}\\cdot ${y}`,
      right: z(v),
      wrong: z(v / 10),
      also: [[z(v * 10), 'Eine Null zu viel. Zähl die Nullen beider Zahlen zusammen.']],
      slip: `Dann wären in jeder Kiste nur ${t(x / 10)} Schrauben. Eine Null ist verschwunden.`,
      why: `${a} · ${b} = ${a * b}, dazu ${String(p * q).length - 1} Nullen: ${t(v)}.`,
    };
  }),
  trap('zeros-half', 'powers-of-ten', (r, big) => {
    const [a, k] = [r.int(2, 9), big ? r.int(2, 4) : 1];
    const [x, p] = [a * 10 ** k, 10 ** k];
    return {
      ask: `Ein quadratischer Acker ist ${t(x)} m lang und ${t(x)} m breit. Was ergibt \\(${z(x)}^2\\)?`,
      from: `${x}^2`,
      right: z(x * x),
      wrong: z(a * a * p),
      also: [[z(2 * x), 'Hoch 2 heißt mal sich selbst, nicht mal 2.']].filter(([l]) => l !== z(a * a * p)) as never,
      slip: `Die Nullen werden mit quadriert. Aus ${k === 1 ? 'einer Null werden zwei' : `${k} Nullen werden ${2 * k}`}.`,
      why: `${a} · ${a} = ${a * a}, und ${t(p)} · ${t(p)} = ${t(p * p)}. Zusammen ${t(x * x)}.`,
    };
  }),
  trap('quotient-gap', 'divisors', (r, big) => {
    const [d, a, b] = [r.int(3, 9), r.int(1, 9), r.int(1, 9)];
    const q = big ? 1000 * r.int(1, 9) + 100 * a + b : 100 * a + b;
    const lost = Number(String(q).replace('0', ''));
    return {
      ask: `${t(q * d)} Dübel kommen gleichmäßig in ${d} Kartons. Was ergibt \\(${z(q * d)}:${d}\\)?`,
      from: `\\frac{${q * d}}{${d}}`,
      right: z(q),
      wrong: z(lost),
      also: [[z(q * 10), 'Zehnmal zu viel. Mach die Probe mit mal.']],
      slip: `Dann wären es zusammen nur ${t(lost * d)} Dübel. Passt die ${d} nicht hinein, gehört eine 0 hin.`,
      why: `${t((q - b) * d)} : ${d} = ${t(q - b)} und ${b * d} : ${d} = ${b}, zusammen ${t(q)}.`,
    };
  }),
  trap('carry-lost', 'signed', (r, big) => {
    const [a, b] = until(() => {
      const x = big ? ([r.int(1250, 7890), r.int(1250, 7890)] as const) : ([r.int(125, 489), r.int(125, 489)] as const);
      return hasCarry(...x) ? x : null;
    });
    const w = withoutCarry(a, b);
    return {
      ask: `Zwei Paletten wiegen ${t(a)} kg und ${t(b)} kg. Was ergibt \\(${z(a)}+${z(b)}\\)?`,
      from: `${a}+${b}`,
      right: z(a + b),
      wrong: z(w),
      also: [[z(a + b + 100), 'Hier ist eine 1 zu viel gewandert.']],
      slip: 'Über 9 wandert eine 1 zur nächsten Stelle nach links. Hier ist sie liegen geblieben.',
      why: `Stelle für Stelle von rechts, mit Übertrag: ${t(a + b)}. Zur Probe: ${t(a + b)} − ${t(b)} = ${t(a)}.`,
    };
  }),
  trap('round-early', 'rounding', (r, big) => {
    const [a, b, short] = r.pick([[2, 3, 0.7], [1, 3, 0.3], [1, 6, 0.2], [5, 6, 0.8], [5, 9, 0.6]] as const);
    const n = b * (big ? 200 : 10) * r.int(2, 12);
    const [v, w] = [(a * n) / b, round(short * n)];
    return {
      ask: `\\(\\frac{${a}}{${b}}\\) von ${t(n)} Litern Farbe sind verbraucht. Wie viele Liter sind das genau?`,
      from: `\\frac{${a}}{${b}}\\cdot ${n}`,
      right: z(v),
      wrong: `${z(short)}\\cdot ${z(n)}=${z(w)}`,
      also: [[z(n - v), 'So viel ist noch übrig.']],
      slip: `Der Bruch wurde schon am Anfang auf ${t(short)} gerundet. Das macht hier ${t(round(Math.abs(w - v)))} Liter Unterschied.`,
      why: `${t(n)} : ${b} = ${t(n / b)}, mal ${a} sind ${t(v)}. Gerundet wird erst am Ende, hier gar nicht.`,
    };
  }),
];
