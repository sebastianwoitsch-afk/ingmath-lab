/**
 * Zentrale, gebrandete ID-Typen.
 * Alle IDs sind namespaced: `<moduleId>.<slug>` (Skills, Generatoren, Labs)
 * bzw. `<namespace>/<slug>` (Bug-Patterns, Regeln, Zielformen).
 * Der Namespace `core` ist für modulübergreifende Inhalte reserviert.
 */
export type Brand<T, B extends string> = T & { readonly __brand: B };

export type ModuleId = Brand<string, 'ModuleId'>;
export type SkillId = Brand<string, 'SkillId'>;
export type GeneratorId = Brand<string, 'GeneratorId'>;
export type BugPatternId = Brand<string, 'BugPatternId'>;
export type RuleId = Brand<string, 'RuleId'>;
export type LabId = Brand<string, 'LabId'>;
export type ExerciseId = Brand<string, 'ExerciseId'>;
export type AttemptId = Brand<string, 'AttemptId'>;
export type LawId = Brand<string, 'LawId'>;

/** Millisekunden seit Unix-Epoche (UTC). */
export type EpochMs = Brand<number, 'EpochMs'>;

const ID_PATTERN = /^[a-z][a-z0-9-]*$/;

function assertSlug(part: string, kind: string): void {
  if (!ID_PATTERN.test(part)) {
    throw new Error(`Ungültiger ${kind}-Bestandteil "${part}" (erlaubt: a-z, 0-9, "-")`);
  }
}

export const moduleId = (slug: string): ModuleId => {
  assertSlug(slug, 'ModuleId');
  return slug as ModuleId;
};

const dotted =
  <T>(kind: string) =>
  (mod: ModuleId | 'core', slug: string): T => {
    assertSlug(slug, kind);
    return `${mod}.${slug}` as T;
  };

const slashed =
  <T>(kind: string) =>
  (ns: ModuleId | 'core', slug: string): T => {
    assertSlug(slug, kind);
    return `${ns}/${slug}` as T;
  };

export const skillId = dotted<SkillId>('SkillId');
export const generatorId = dotted<GeneratorId>('GeneratorId');
export const labId = dotted<LabId>('LabId');
export const bugPatternId = slashed<BugPatternId>('BugPatternId');
export const ruleId = slashed<RuleId>('RuleId');
export const lawId = slashed<LawId>('LawId');

/** Namespace (Modul oder "core") einer ID ermitteln. */
export const namespaceOf = (id: string): string => id.split(/[./]/, 1)[0] ?? '';
