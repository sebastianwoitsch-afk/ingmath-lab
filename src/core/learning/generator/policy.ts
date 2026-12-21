/** Kopfrechen-Garantie: prüft alle Zahlen einer Aufgabe und ihres Lösungswegs. */
import { isNum, walk } from '../../math/ast';
import type { ExprNode } from '../../math/types';
import type { NumberPolicy } from '../types';

export interface PolicyViolation {
  readonly line: number;
  readonly value: string;
  readonly reason: string;
}

export function checkPolicy(lines: readonly ExprNode[], policy: NumberPolicy): PolicyViolation[] {
  const out: PolicyViolation[] = [];
  lines.forEach((line, i) => {
    // Startzeile: Koeffizienten steuert der Generator selbst (Radikanden wie √72 dürfen größer sein);
    // geprüft wird hier die harte Obergrenze für alle Zahlen im gesamten Weg.
    const limit = policy.maxAbsIntermediate;
    for (const [n] of walk(line)) {
      if (!isNum(n)) continue;
      const { num, den } = n.value;
      const value = den === 1 ? `${num}` : `${num}/${den}`;
      // Tafelwerte (0,9332) sind Dezimalzahlen mit festen Stellen, keine Brüche zum Kopfrechnen
      const tableDecimal = !!policy.decimalPlaces && den > 1 && 10 ** policy.decimalPlaces % den === 0;
      if (tableDecimal ? Math.abs(num / den) > limit : Math.abs(num) > limit) out.push({ line: i, value, reason: `Betrag > ${limit}` });
      if (!tableDecimal && den > policy.maxDenominator) out.push({ line: i, value, reason: `Nenner > ${policy.maxDenominator}` });
      if (!policy.allowNegative && num < 0 && i === 0) out.push({ line: i, value, reason: 'negative Zahl nicht erlaubt' });
    }
  });
  return out;
}
