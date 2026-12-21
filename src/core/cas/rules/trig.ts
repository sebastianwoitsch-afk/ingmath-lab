/** Regeln für exakte Werte am Einheitskreis: sin(π/3) → √3/2 usw. (Modul Funktionen, F10/F14). */
import type { RuleId, SkillId } from '../../ids';
import { isOp } from '../../math/ast';
import { trigExact } from '../../math/trig';
import { asLatex } from '../../math/types';
import type { RewriteRule } from '../types';
import { applyEverywhere } from './helpers';

export function makeTrigValue(id: RuleId, skills: readonly SkillId[]): RewriteRule {
  return {
    id,
    name: 'Wert am Einheitskreis einsetzen',
    law: asLatex('\\sin\\frac{\\pi}{3}=\\frac{\\sqrt{3}}{2}'),
    skills,
    apply(ast) {
      return applyEverywhere(ast, id, (n) => (isOp(n, 'Sin') || isOp(n, 'Cos') || isOp(n, 'Tan') ? trigExact(n.op as 'Sin' | 'Cos' | 'Tan', n.args[0]!) : undefined));
    },
  };
}
