/** Jagdaufgaben zu den Nebelwesen der Altstadt (Grundrechnen). */
import { defineTrap, type TrapSpec } from '@core/learning/generator/trap';
import { GR, grBug, grGen, grSkill } from './ids';

const de = (x: number): string => String(Number(x.toFixed(6))).replace('.', '{,}');
const u = (x: number | string, unit: string): string => `${typeof x === 'number' ? de(x) : x}\\,\\text{${unit}}`;

const T: readonly TrapSpec[] = [
  {
    id: grGen('trap-right-to-left'),
    bug: grBug('right-to-left'),
    skill: grSkill('order'),
    make: (r) => {
      if (r.chance(0.5)) {
        const [c, b] = [r.int(2, 5), r.int(6, 9)];
        const a = b + c + r.int(3, 12);
        return {
          ask: `Du hast ${a} € dabei und gibst erst ${b} €, dann ${c} € aus. Was ergibt \\(${a}-${b}-${c}\\)?`,
          from: `${a}-${b}-${c}`,
          right: `${a - b}-${c}=${a - b - c}`,
          wrong: `${a}-${b - c}=${a - b + c}`,
          also: [[`${a}-${b}=${a - b}`, `Das sind erst die ${b} €. Die ${c} € fehlen noch.`]],
          slip: `So hättest du insgesamt nur ${b - c} € ausgegeben. Du ziehst aber beide Beträge ab.`,
          why: `Von links nach rechts: ${a} − ${b} = ${a - b}, dann ${a - b} − ${c} = ${a - b - c}.`,
        };
      }
      const [b, c] = r.pick([[6, 2], [6, 3], [4, 2], [8, 2], [8, 4]] as const);
      const k = r.int(2, 5);
      const a = b * c * k;
      return {
        ask: `${a} Schrauben kommen in ${b} Kisten, jede Kiste hat ${c} Fächer. Wie viele Schrauben liegen in jedem Fach, also \\(${a}:${b}:${c}\\)?`,
        right: `${c * k}:${c}=${k}`,
        wrong: `${a}:${b / c}=${(a * c) / b}`,
        also: [[`${c * k}`, 'So viele liegen in einer Kiste. Verteil sie noch auf die Fächer.']],
        slip: `Du hast ${b} : ${c} zuerst gerechnet. Verteilt wird aber zweimal nacheinander.`,
        why: `Von links nach rechts: ${a} : ${b} = ${c * k} je Kiste, dann ${c * k} : ${c} = ${k} je Fach.`,
      };
    },
  },
  {
    id: grGen('trap-minutes-decimal'),
    bug: grBug('minutes-decimal'),
    skill: grSkill('units'),
    make: (r) => {
      const h = r.int(1, 4);
      const [z, min] = r.pick([[5, 30], [2, 12], [25, 15], [75, 45], [4, 24], [1, 6]] as const);
      const read = z < 10 ? z * 10 : z;
      return {
        ask: `Eine Maschine läuft \\(${h}{,}${z}\\) Stunden am Stück. Wie lange ist das in Stunden und Minuten?`,
        right: `${u(h, 'h')}\\ ${u(min, 'min')}`,
        wrong: `${u(h, 'h')}\\ ${u(read, 'min')}`,
        also: z < 10 ? [[`${u(h, 'h')}\\ ${u(z, 'min')}`, 'Hinter dem Komma stehen Zehntel einer Stunde, keine Minuten.', 'same']] : [[`${u(h + 1, 'h')}`, 'So viel hinter dem Komma ist noch keine ganze Stunde.']],
        slip: `Dann hätte eine Stunde 100 Minuten. Es sind aber 60.`,
        why: `Der Teil hinter dem Komma mal 60: 0,${z} · 60 = ${min} Minuten.`,
      };
    },
  },
  {
    id: grGen('trap-speed-direction'),
    bug: grBug('speed-direction'),
    skill: grSkill('units'),
    make: (r) => {
      const s = r.int(2, 9) * 5;
      const k = s * 3.6;
      return {
        ask: `Ein Fahrzeug fährt mit \\(${de(k)}\\) km/h. Wie viele Meter legt es in einer Sekunde zurück?`,
        right: u(s, 'm'),
        wrong: u(k * 3.6, 'm'),
        also: [[u(k, 'm'), 'Das wäre dieselbe Zahl. Kilometer und Stunde musst du aber beide umrechnen.']],
        slip: `In einer einzigen Sekunde käme es dann ${de(k * 3.6).replace('{,}', ',')} Meter weit. Eine Sekunde ist viel kürzer als eine Stunde, die Zahl wird kleiner.`,
        why: `Von km/h nach m/s durch 3,6: ${de(k).replace('{,}', ',')} : 3,6 = ${s}.`,
      };
    },
  },
  {
    id: grGen('trap-unit-direction'),
    bug: grBug('unit-direction'),
    skill: grSkill('units'),
    make: (r) => {
      const [small, big, thing] = r.pick([['mm', 'm', 'Ein Stahlträger ist'], ['g', 'kg', 'Ein Zahnrad wiegt'], ['m', 'km', 'Ein Kabel ist'], ['ml', 'l', 'Eine Ölkanne enthält']] as const);
      const x = r.int(3, 19) * 50;
      return {
        ask: `${thing} \\(${u(x, small)}\\)${small === 'mm' || small === 'm' ? ' lang' : ''}. Wie viel ist das in ${big}?`,
        right: u(x / 1000, big),
        wrong: u(x * 1000, big),
        also: [[u(x / 100, big), 'Die Richtung stimmt, es sind aber drei Stellen und nicht zwei.']],
        slip: `${big} ist die größere Einheit. Davon brauchst du weniger, die Zahl wird kleiner.`,
        why: `1000 ${small} sind 1 ${big}, also ${x} : 1000 = ${de(x / 1000).replace('{,}', ',')}.`,
      };
    },
  },
  {
    id: grGen('trap-prefix-step'),
    bug: grBug('prefix-step'),
    skill: grSkill('powers-of-ten'),
    make: (r) => {
      const [big, small, name] = r.pick([['m', 'mm', 'Millimeter'], ['mm', 'µm', 'Mikrometer'], ['A', 'mA', 'Milliampere'], ['g', 'mg', 'Milligramm']] as const);
      const x = r.int(2, 9);
      return {
        ask: `Wie viele ${name} sind \\(${u(x, big)}\\)?`,
        right: u(x * 1000, small),
        wrong: u(x * 100, small),
        also: [[u(x / 1000, small), 'Die kleinere Einheit braucht die größere Zahl.']],
        slip: 'Der Faktor 100 gehört zu Zentimeter und Meter. Hier liegt eine ganze Vorsatzstufe dazwischen, und das ist 1000.',
        why: `Eine Stufe sind drei Stellen: ${x} · 1000 = ${x * 1000}.`,
      };
    },
  },
];

export const GR_TRAPS = T.map((t) => defineTrap(GR, t));
