import { describe, expect, it } from 'vitest';
import { CORE_BUG_PATTERNS } from '../cas/bugs/library';
import { CORE_TARGET_FORMS } from '../cas/target-forms';
import { bugPatternId, generatorId, moduleId, skillId } from '../ids';
import type { ExerciseGenerator, SkillNode } from '../learning/types';
import { KEYPAD_COLUMNS, KEYPAD_ROWS, type KeypadSpec } from './keypad';
import { createRegistry } from './registry';
import type { ModulePlugin } from './types';

const keypad: KeypadSpec = {
  defaultPageId: 'p',
  pages: [{ id: 'p', label: 'P', rows: Array.from({ length: KEYPAD_ROWS }, () => Array.from({ length: KEYPAD_COLUMNS }, () => ({ slot: 'empty' as const }))) }],
};

function plugin(id: string, skills: Partial<SkillNode>[], opts: { dependsOn?: string[]; withGenerators?: boolean } = {}): ModulePlugin {
  const m = moduleId(id);
  const nodes: SkillNode[] = skills.map((s, i) => ({
    id: s.id ?? skillId(m, `s${i}`),
    moduleId: m,
    tier: 1,
    title: 't',
    canDo: 'c',
    prerequisites: s.prerequisites ?? [],
    typicalBugs: s.typicalBugs ?? [],
  }));
  const gen: ExerciseGenerator = {
    id: generatorId(m, 'g'),
    moduleId: m,
    skills: nodes.map((n) => n.id),
    modes: ['scratchpad'],
    difficulties: [1],
    provokes: [],
    strategy: [],
    generate: () => {
      throw new Error('nicht benötigt');
    },
  };
  return {
    manifest: { id: m, version: '1.0.0', title: id, shortTitle: id, tier: 1, description: '', dependsOn: (opts.dependsOn ?? []).map(moduleId), modes: ['scratchpad'] },
    skills: nodes,
    generators: opts.withGenerators === false ? [] : [gen],
    rules: [],
    bugPatterns: [],
    targetForms: [],
    keypad,
    labs: [],
    laws: [],
    numberPolicy: () => ({ maxAbsCoefficient: 12, maxAbsIntermediate: 144, maxDenominator: 12, maxExponent: 6, allowNegative: true }),
  };
}

const core = { bugPatterns: CORE_BUG_PATTERNS, targetForms: CORE_TARGET_FORMS };

describe('ModuleRegistry', () => {
  it('gültige Module ohne Befund, Lookups funktionieren', () => {
    const reg = createRegistry(core);
    const a = moduleId('aa');
    reg.register(plugin('aa', [{}, { prerequisites: [skillId(a, 's0')], typicalBugs: [bugPatternId('core', 'root-of-sum')] }]));
    reg.register(plugin('bb', [{ prerequisites: [skillId(a, 's1')] }], { dependsOn: ['aa'] }));
    expect(reg.validate()).toEqual([]);
    expect(reg.topologicalSkills()).toEqual(['aa.s0', 'aa.s1', 'bb.s0']);
    expect(reg.dependentsOf(skillId(a, 's1'))).toEqual(['bb.s0']);
    expect(reg.generatorsFor(skillId(a, 's0'), 'scratchpad')).toHaveLength(1);
    expect(reg.activeBugPatterns([a])).toHaveLength(CORE_BUG_PATTERNS.length);
    expect(reg.targetForm('fully-reduced')).toBeDefined();
  });

  it('meldet fehlende dependsOn-Deklaration', () => {
    const reg = createRegistry(core);
    reg.register(plugin('aa', [{}]));
    reg.register(plugin('bb', [{ prerequisites: [skillId(moduleId('aa'), 's0')] }]));
    expect(reg.validate().map((i) => i.code)).toEqual(['missing-dependency']);
  });

  it('meldet fremden Namespace, fehlende Referenzen und Skills ohne Generator', () => {
    const reg = createRegistry(core);
    reg.register(
      plugin('aa', [{ id: skillId(moduleId('zz'), 'fremd') }, { typicalBugs: [bugPatternId('core', 'gibt-es-nicht')] }], { withGenerators: false }),
    );
    const codes = reg.validate().map((i) => i.code);
    expect(codes).toContain('foreign-namespace');
    expect(codes).toContain('missing-reference');
    expect(codes).toContain('skill-without-generator');
  });

  it('meldet Zyklen über Modulgrenzen', () => {
    const reg = createRegistry(core);
    reg.register(plugin('aa', [{ prerequisites: [skillId(moduleId('bb'), 's0')] }], { dependsOn: ['bb'] }));
    reg.register(plugin('bb', [{ prerequisites: [skillId(moduleId('aa'), 's0')] }], { dependsOn: ['aa'] }));
    expect(reg.validate().map((i) => i.code)).toContain('cyclic-prerequisites');
  });

  it('verhindert doppelte Registrierung', () => {
    const reg = createRegistry(core);
    reg.register(plugin('aa', [{}]));
    expect(() => reg.register(plugin('aa', [{}]))).toThrow();
  });
});
