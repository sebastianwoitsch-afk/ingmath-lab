/** Jagdaufgabe zum Vorzeichenbitblinder. */
import { defineTrap, type TrapSpec } from '@core/learning/generator/trap';
import { NS, nsBug, nsGen, nsSkill } from './ids';

const T: readonly TrapSpec[] = [
  {
    id: nsGen('trap-sign-bit-ignored'),
    bug: nsBug('sign-bit-ignored'),
    skill: nsSkill('twos-complement'),
    make: (r) => {
      const low = r.pick([0, 1, 2, 3, 4, 5, 8, 16]);
      const bits = (128 + low).toString(2);
      return {
        ask: `Ein Register enthält \\(${bits}_2\\), 8 Bit mit Vorzeichen (Zweierkomplement). Welche Zahl ist das?`,
        from: `-128+${low}`,
        right: `${low - 128}`,
        wrong: `${128 + low}`,
        also: low ? [[`-${low}`, 'Die Stelle ganz links zählt −128, sie ist kein bloßes Minuszeichen.']] : [['0', 'Die 1 ganz links hat den Wert −128.']],
        slip: 'Das wäre die Zahl ohne Vorzeichen. Die Stelle ganz links zählt hier −128.',
        why: `−128 + ${low} = ${low - 128}.`,
      };
    },
  },
];

export const NS_TRAPS = T.map((t) => defineTrap(NS, t));
