/** Vorzeichenbit im Zweierkomplement übersehen (Nebelwesen, p15). */
import { mutateEverywhere } from '@core/cas/bugs/helpers';
import type { BugPattern } from '@core/cas/types';
import { isNum, isOp, numR, type OpNode } from '@core/math/ast';
import { toLatex } from '@core/math/latex';
import { fromDecimalString } from '@core/math/rational';
import { asLatex, type ExprNode } from '@core/math/types';
import { addWithoutCarry, inBase } from '../digits';
import { nsBug, nsSkill } from '../ids';

const isTop = (n: ExprNode): boolean => (isOp(n, 'Power') && isNum(n.args[1]!) && n.args[1].value.num === 7) || (isOp(n, 'Multiply') && (n as OpNode).args.some(isTop));

export const signBitIgnored: BugPattern = {
  id: nsBug('sign-bit-ignored'),
  title: 'Vorzeichenbit wie eine normale Stelle gelesen',
  category: 'counting',
  misconception: 'Im Zweierkomplement zählt die Stelle ganz links negativ: Bei 8 Bit steht sie für −128. Beginnt das Muster mit 1, ist die Zahl also negativ.',
  wrongLaw: asLatex('10000000_2=+128'),
  correctLaw: asLatex('10000000_2=-128'),
  applicableTo: ['expression'],
  remediationSkills: [nsSkill('twos-complement')],
  mutate: (ast) => mutateEverywhere(ast, nsBug('sign-bit-ignored'), (n) => (isOp(n, 'Negate') && isTop(n.args[0]!) ? [{ buggy: n.args[0]!, correct: n }] : [])),
};

export const carryLost: BugPattern = {
  id: nsBug('carry-lost'),
  title: 'Übertrag vergessen',
  category: 'counting',
  misconception: 'Im Dualsystem ist 1 + 1 = 10: Die 0 bleibt stehen, die 1 kommt als Übertrag in die nächste Spalte links und wird dort mitgezählt.',
  wrongLaw: asLatex('11_2+1_2=10_2'),
  correctLaw: asLatex('11_2+1_2=100_2'),
  applicableTo: ['expression'],
  remediationSkills: [nsSkill('binary-add')],
  mutate: (ast) =>
    mutateEverywhere(ast, nsBug('carry-lost'), (n) => {
      if (!isOp(n, 'Add') || n.args.length !== 2) return [];
      const xs = n.args.map((a) => (isOp(a, 'InBase') && isNum(a.args[0]!) && a.args[0].value.den === 1 && isNum(a.args[1]!) ? { v: a.args[0].value.num, b: a.args[1].value.num } : undefined));
      const [x, y] = xs;
      if (!x || !y || x.b !== y.b || x.b === 10) return [];
      const bad = addWithoutCarry(x.v, y.v, x.b);
      return bad === x.v + y.v ? [] : [{ buggy: inBase(bad, x.b), correct: inBase(x.v + y.v, x.b) }];
    }),
};

export const binaryPointDecimal: BugPattern = {
  id: nsBug('binary-point-decimal'),
  title: 'Dualzahl mit Komma wie eine Dezimalzahl gelesen',
  category: 'counting',
  misconception: 'Hinter dem Komma sind die Stellen im Dualsystem 1/2, 1/4, 1/8 wert, nicht Zehntel und Hundertstel.',
  wrongLaw: asLatex('0{,}1_2=0{,}1'),
  correctLaw: asLatex('0{,}1_2=\\frac{1}{2}=0{,}5'),
  applicableTo: ['expression'],
  remediationSkills: [nsSkill('binary-fraction')],
  mutate: (ast) =>
    mutateEverywhere(ast, nsBug('binary-point-decimal'), (n) => {
      if (!isOp(n, 'InBase') || !isNum(n.args[0]!) || n.args[0].value.den === 1) return [];
      const digits = /^([0-9]+)\{,\}([0-9]+)_/.exec(toLatex(n));
      const v = digits && fromDecimalString(`${digits[1]}.${digits[2]}`);
      return v ? [{ buggy: numR(v), correct: n }] : [];
    }),
};
