/**
 * Erzeugt einen ExerciseGenerator aus einer kleinen Spezifikation.
 * Module schreiben nur `makeCore` (didaktische Zahlen, rückwärts konstruiert);
 * Lösungsweg, Kopfrechen-Prüfung und alle vier Modi liefert der Core.
 */
import type { BugPattern, RewriteRule, TargetFormChecker, TargetFormId } from '../../cas/types';
import type { BugPatternId, GeneratorId, LawId, ModuleId, SkillId } from '../../ids';
import type { DomainSpec } from '../../math/types';
import type { DifficultyLevel, ExerciseGenerator, GeneratorContext, NumberPolicy, NumberSize, Rng, ShortcutSpec, TaskCore, TrainingMode } from '../types';
import { buildExercise } from './build';
import { withEstimate } from './estimate';
import { nextFor, nextOf, type NextText, type NextTexts } from './next';
import { proseCore } from './prose';

type BigSize = Exclude<NumberSize, 'small'>;

export interface GeneratorSpec {
  readonly id: GeneratorId;
  /** Kurzer Name für die Auswahl der Lerninhalte (sonst wird die ID gezeigt). */
  readonly title?: string;
  readonly moduleId: ModuleId;
  readonly skills: readonly SkillId[];
  readonly modes: readonly TrainingMode[];
  readonly difficulties: readonly DifficultyLevel[];
  readonly provokes: readonly BugPatternId[];
  readonly strategy: readonly RewriteRule[];
  strategyFor?(domain: DomainSpec): readonly RewriteRule[];
  makeCore(rng: Rng, difficulty: DifficultyLevel, mode: TrainingMode): TaskCore;
  /** Aufgaben mit großen Zahlen und aus der Werkstatt, nur im Schmierblatt. */
  readonly sized?: Partial<Record<BigSize, (rng: Rng, difficulty: DifficultyLevel) => TaskCore>>;
  /**
   * Fragen für einzelne Stufen, nur im Schmierblatt: rückwärts denken, mit Parameter rechnen (siehe ask.ts).
   * Sie wechseln sich mit den Rechenaufgaben aus `makeCore` ab.
   */
  readonly asks?: Partial<Record<DifficultyLevel, (rng: Rng) => TaskCore>>;
  /** Eigene Kopfrechen-Grenzen statt der des Moduls (z. B. Rechenvorteile mit vierstelligen Ergebnissen). */
  policy?(difficulty: DifficultyLevel): NumberPolicy;
  /** Kürzerer Weg für „Es geht kürzer“ (Abschnitt 4 des Detailkonzepts). */
  readonly shortcut?: ShortcutSpec;
  readonly tip?: LawId;
  /** „So geht es weiter“, wenn die Aufgabe selbst keinen Text mitbringt. */
  readonly next?: NextText;
}

export interface GeneratorEnv {
  /** Alle Regeln des Moduls (Antwortoptionen für „Welches Gesetz?“). */
  readonly lawPool: readonly RewriteRule[];
  readonly bugPatterns: () => readonly BugPattern[];
  readonly lookup: (id: TargetFormId) => TargetFormChecker | undefined;
  /** „So geht es weiter“ je Aufgabentyp des Moduls. */
  readonly next?: NextTexts;
}

const withNext = (core: TaskCore, text: NextText | undefined): TaskCore => {
  const next = core.next ?? nextOf(text, core);
  return next ? { ...core, next } : core;
};

export class GenerationError extends Error {}

const MAX_ATTEMPTS = 60;
/** Anteil der Fragen auf Stufen, die welche haben. */
const ASK_SHARE = 0.7;

export function defineGenerator(spec: GeneratorSpec, env: GeneratorEnv): ExerciseGenerator {
  return {
    id: spec.id,
    ...(spec.title ? { title: spec.title } : {}),
    moduleId: spec.moduleId,
    skills: spec.skills,
    modes: spec.modes,
    difficulties: spec.difficulties,
    provokes: spec.provokes,
    strategy: spec.strategy,
    ...(spec.sized ? { sizes: Object.keys(spec.sized) as BigSize[] } : {}),
    ...(spec.strategyFor ? { strategyFor: spec.strategyFor } : {}),
    ...(spec.policy ? { policy: spec.policy } : {}),
    ...(spec.shortcut ? { shortcut: spec.shortcut } : {}),
    ...(spec.tip ? { tip: spec.tip } : {}),
    generate(ctx: GeneratorContext) {
      if (!spec.modes.includes(ctx.mode)) throw new GenerationError(`${spec.id} unterstützt Modus ${ctx.mode} nicht`);
      const preferred = new Set<BugPatternId>(ctx.focusBug ? [ctx.focusBug, ...spec.provokes] : spec.provokes);
      const all = env.bugPatterns();
      const ordered = [...all.filter((b) => preferred.has(b.id)), ...all.filter((b) => !preferred.has(b.id))];
      let lastReason = '';
      // Wer einen bestimmten Fehler üben will, braucht den Rechenweg
      const question = ctx.mode === 'scratchpad' && !ctx.focusBug ? spec.asks?.[ctx.difficulty] : undefined;
      const size = ctx.mode === 'scratchpad' && ctx.size && ctx.size !== 'small' ? ctx.size : undefined;
      const sized = size && spec.sized?.[size];
      const ask = !sized && question && ctx.rng.chance(ASK_SHARE) ? question : undefined;
      for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
        const drawn = sized && size ? withEstimate({ ...sized(ctx.rng, ctx.difficulty), size }, ctx.rng) : ask ? ask(ctx.rng) : spec.makeCore(ctx.rng, ctx.difficulty, ctx.mode);
        const made = proseCore(withNext(drawn, spec.next ?? nextFor(env.next, spec.id)));
        // Ab Stufe 4 gehört die Wahl des Verfahrens zur Aufgabe
        const { plain, ...told } = made;
        const core = plain && ctx.difficulty >= 4 ? { ...told, instruction: plain } : made;
        const res = buildExercise(core, {
          generatorId: spec.id,
          moduleId: spec.moduleId,
          skills: spec.skills,
          mode: ctx.mode,
          difficulty: ctx.difficulty,
          rng: ctx.rng,
          policy: spec.policy?.(ctx.difficulty) ?? ctx.policy,
          rules: spec.strategyFor?.(core.domain) ?? spec.strategy,
          lawPool: env.lawPool,
          bugPatterns: ordered,
          lookup: env.lookup,
          ...(ctx.focusBug ? { focusBug: ctx.focusBug } : {}),
        });
        if (res.ok) return res.exercise;
        lastReason = res.reason;
      }
      throw new GenerationError(`${spec.id} (${ctx.mode}, Stufe ${ctx.difficulty}): ${lastReason}`);
    },
  };
}
