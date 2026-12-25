/**
 * Modul-Verzeichnis: sammelt Plugins, validiert Querverweise und
 * beantwortet Lookups für Engine, Planner und UI.
 */
import type { BugPattern, RewriteRule, TargetFormChecker, TargetFormId } from '../cas/types';
import { namespaceOf, type ModuleId, type SkillId } from '../ids';
import { analyzeSkills, type SkillGraph } from '../learning/skill-graph/graph';
import type { SkillNode } from '../learning/types';
import { validateKeypad } from './keypad';
import type { ModulePlugin, ModuleRegistry, RegistryIssue } from './types';

export interface CoreContent {
  readonly bugPatterns: readonly BugPattern[];
  readonly targetForms: readonly TargetFormChecker[];
}

export function createRegistry(core: CoreContent): ModuleRegistry & { graph(): SkillGraph | undefined } {
  const plugins = new Map<ModuleId, ModulePlugin>();
  let graphCache: SkillGraph | undefined;

  const allSkills = (): SkillNode[] => [...plugins.values()].flatMap((p) => [...p.skills]);
  const all = <T>(pick: (p: ModulePlugin) => readonly T[]): T[] => [...plugins.values()].flatMap((p) => [...pick(p)]);
  const allBugs = (): BugPattern[] => [...core.bugPatterns, ...all((p) => p.bugPatterns)];
  const allForms = (): TargetFormChecker[] => [...core.targetForms, ...all((p) => p.targetForms)];

  const graph = (): SkillGraph | undefined => (graphCache ??= analyzeSkills(allSkills()).graph);

  function validate(): RegistryIssue[] {
    const issues: RegistryIssue[] = [];
    const skillIds = new Set(allSkills().map((s) => s.id));
    const bugIds = new Set(allBugs().map((b) => b.id));
    const seen = new Set<string>();

    const own = (owner: ModuleId | 'core', id: string, kind: string): void => {
      // eindeutig je Art: Skill und Generator dürfen denselben Slug tragen
      if (seen.has(`${kind}:${id}`)) issues.push({ code: 'duplicate-id', moduleId: owner, message: `${kind} „${id}“ ist doppelt` });
      seen.add(`${kind}:${id}`);
      if (namespaceOf(id) !== owner) issues.push({ code: 'foreign-namespace', moduleId: owner, message: `${kind} „${id}“ liegt nicht im Namespace „${owner}“` });
    };
    const ref = (owner: ModulePlugin, id: string, exists: boolean, kind: string): void => {
      if (!exists) {
        issues.push({ code: 'missing-reference', moduleId: owner.manifest.id, message: `${kind} „${id}“ existiert nicht` });
        return;
      }
      const ns = namespaceOf(id);
      if (ns !== 'core' && ns !== owner.manifest.id && !owner.manifest.dependsOn.includes(ns as ModuleId)) {
        issues.push({ code: 'missing-dependency', moduleId: owner.manifest.id, message: `${kind} „${id}“ braucht dependsOn: „${ns}“` });
      }
    };

    for (const b of core.bugPatterns) own('core', b.id, 'Bug-Pattern');
    for (const p of plugins.values()) {
      const m = p.manifest.id;
      for (const dep of p.manifest.dependsOn) {
        if (!plugins.has(dep)) issues.push({ code: 'missing-dependency', moduleId: m, message: `Modul „${dep}“ ist nicht registriert` });
      }
      p.skills.forEach((s) => own(m, s.id, 'Skill'));
      p.generators.forEach((g) => own(m, g.id, 'Generator'));
      p.bugPatterns.forEach((b) => own(m, b.id, 'Bug-Pattern'));
      (p.solvers ?? []).forEach((r) => own(m, r.id, 'Löser-Rezept'));
      // Core-Regeln (z. B. core/probe) dürfen Module mitführen, damit ihre Wege sie benennen können
      p.rules.filter((r) => namespaceOf(r.id) !== 'core').forEach((r) => own(m, r.id, 'Regel'));
      p.labs.forEach((l) => own(m, l.id, 'Lab'));
      p.targetForms.forEach((t) => own(m, t.id, 'Zielform'));
      p.laws.forEach((l) => own(m, l.id, 'Gesetz'));

      for (const s of p.skills) {
        s.prerequisites.forEach((x) => ref(p, x, skillIds.has(x), 'Voraussetzung'));
        s.typicalBugs.forEach((x) => ref(p, x, bugIds.has(x), 'Bug-Pattern'));
        if (!p.generators.some((g) => g.skills.includes(s.id))) {
          issues.push({ code: 'skill-without-generator', moduleId: m, message: `Skill „${s.id}“ hat keinen Aufgabengenerator` });
        }
      }
      (p.traps ?? []).forEach((g) => own(m, g.id, 'Generator'));
      for (const g of [...p.generators, ...(p.traps ?? [])]) {
        g.skills.forEach((x) => ref(p, x, skillIds.has(x), 'Skill'));
        g.provokes.forEach((x) => ref(p, x, bugIds.has(x), 'Bug-Pattern'));
      }
      const lawIds = new Set(all((q) => q.laws).map((l) => l.id));
      const ruleIds = new Set(all((q) => q.rules).map((r) => r.id));
      const labIds = new Set(all((q) => q.labs).map((l) => l.id));
      for (const l of p.laws) {
        l.derivedFrom.forEach((x) => ref(p, x, lawIds.has(x), 'Gesetz'));
        l.pitfalls.forEach((x) => ref(p, x, bugIds.has(x), 'Bug-Pattern'));
        l.rules.forEach((x) => ref(p, x, ruleIds.has(x), 'Regel'));
        l.skills.forEach((x) => ref(p, x, skillIds.has(x), 'Skill'));
        l.derivation?.steps.forEach((st) => st.lawId && ref(p, st.lawId, lawIds.has(st.lawId), 'Gesetz'));
        if (l.visual) ref(p, l.visual, labIds.has(l.visual), 'Lab');
      }
      for (const issue of validateKeypad(p.keypad)) issues.push({ code: 'invalid-keypad', moduleId: m, message: issue });
    }

    // Herleitungs-Graph muss azyklisch sein (kein Gesetz darf sich selbst begründen)
    const laws = new Map(all((q) => q.laws).map((l) => [l.id as string, l]));
    const state = new Map<string, 1 | 2>();
    const visit = (id: string, path: string[]): void => {
      if (state.get(id) === 2) return;
      if (state.get(id) === 1) {
        issues.push({ code: 'cyclic-derivation', moduleId: 'core', message: `Zirkelschluss: ${[...path, id].join(' → ')}` });
        return;
      }
      state.set(id, 1);
      for (const d of laws.get(id)?.derivedFrom ?? []) visit(d, [...path, id]);
      state.set(id, 2);
    };
    for (const id of laws.keys()) visit(id, []);

    for (const gi of analyzeSkills(allSkills()).issues) {
      if (gi.code === 'cyclic-prerequisites') {
        issues.push({ code: 'cyclic-prerequisites', moduleId: 'core', message: `Zyklus zwischen: ${gi.cycle.join(', ')}` });
      }
    }
    return issues;
  }

  return {
    graph,
    register(plugin) {
      if (plugins.has(plugin.manifest.id)) throw new Error(`Modul „${plugin.manifest.id}“ ist bereits registriert`);
      plugins.set(plugin.manifest.id, plugin);
      graphCache = undefined;
    },
    validate,
    modules: () => [...plugins.values()],
    module: (id) => plugins.get(id),
    skill: (id) => allSkills().find((s) => s.id === id),
    allSkills,
    dependentsOf: (id: SkillId) => graph()?.dependentsOf(id) ?? [],
    topologicalSkills: () => graph()?.order ?? [],
    generator: (id) => all((p) => p.generators).find((g) => g.id === id) ?? all((p) => p.traps ?? []).find((g) => g.id === id),
    trapFor: (bug) => all((p) => p.traps ?? []).find((g) => g.provokes.includes(bug)),
    generatorsFor: (skill, mode) => all((p) => p.generators).filter((g) => g.skills.includes(skill) && (!mode || g.modes.includes(mode))),
    bugPattern: (id) => allBugs().find((b) => b.id === id),
    activeBugPatterns: (mods) => [...core.bugPatterns, ...mods.flatMap((m) => [...(plugins.get(m)?.bugPatterns ?? [])])],
    rule: (id) => all((p) => p.rules).find((r) => r.id === id),
    rulesFor: (mods): RewriteRule[] => mods.flatMap((m) => [...(plugins.get(m)?.rules ?? [])]),
    targetForm: (id: TargetFormId) => allForms().find((t) => t.id === id),
    lab: (id) => all((p) => p.labs).find((l) => l.id === id),
    law: (id) => all((p) => p.laws).find((l) => l.id === id),
    allLaws: () => all((p) => p.laws),
    lawsForRule: (id) => all((p) => p.laws).filter((l) => l.rules.includes(id)),
    lawsForBug: (id) => {
      const laws = all((p) => p.laws);
      const wanted = [...plugins.values()].map((p) => p.bugLaws?.[id]).filter((x) => x !== undefined);
      const first = laws.filter((l) => wanted.includes(l.id));
      return [...first, ...laws.filter((l) => l.pitfalls.includes(id) && !first.includes(l))];
    },
    consequencesOf: (id) => all((p) => p.laws).filter((l) => l.derivedFrom.includes(id)),
  };
}
