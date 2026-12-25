/** Nacharbeit: Was bei einer misslungenen Aufgabe schiefging – für Rückblick und Fehlerheft. */
import type { PlotSpec } from '../cas/plot';
import type { BugPatternId, EpochMs, GeneratorId, LawId, SkillId } from '../ids';
import type { Latex } from '../math/types';
import type { DifficultyLevel, TrainingMode } from './types';

/** Formel, Text oder Graph. */
export interface MissPart {
  readonly latex?: Latex;
  readonly text?: string;
  readonly plot?: PlotSpec;
}

export interface MissNote {
  /**
   * line = falsche Zeile · stuck = Lösung angesehen · gap = Lücke · hunt = Fehlersuche ·
   * pick = falsche Wahl · cells = Tabelle
   */
  readonly kind: 'line' | 'stuck' | 'gap' | 'hunt' | 'pick' | 'cells';
  readonly skillId: SkillId;
  readonly generatorId: GeneratorId;
  readonly mode: TrainingMode;
  readonly difficulty: DifficultyLevel;
  readonly instruction: string;
  readonly question?: string;
  readonly start?: Latex;
  readonly plot?: PlotSpec;
  /** Letzte richtige Zeile davor (fehlt, wenn es die Startzeile ist). */
  readonly from?: Latex;
  readonly yours?: MissPart;
  readonly right?: MissPart;
  readonly cells?: readonly { readonly at: Latex; readonly value: Latex }[];
  readonly why?: string;
  readonly bug?: BugPatternId;
  readonly lawId?: LawId;
  /** Ganzer Lösungsweg, Startzeile zuerst. */
  readonly way?: readonly Latex[];
}

export interface OpenMiss {
  readonly note: MissNote;
  readonly at: EpochMs;
  /** So oft ist dieser Aufgabentyp seit dem letzten Erfolg misslungen. */
  readonly count: number;
}

interface AttemptLike {
  readonly generatorId: GeneratorId;
  readonly startedAt: EpochMs;
  readonly finishedAt: EpochMs | null;
  readonly outcome: string | null;
  readonly miss?: MissNote;
}

/** Fehlerheft: je Aufgabentyp die jüngste misslungene Aufgabe, bis eine ähnliche geschafft ist. */
export function openMisses(attempts: readonly AttemptLike[], max = 20): readonly OpenMiss[] {
  const newest = [...attempts].sort((a, b) => b.startedAt - a.startedAt);
  const settled = new Set<GeneratorId>();
  const open = new Map<GeneratorId, OpenMiss>();
  for (const a of newest) {
    if (settled.has(a.generatorId)) continue;
    const seen = open.get(a.generatorId);
    if (!a.miss) {
      if (a.outcome === 'solved' || a.outcome === 'solved-with-hints') settled.add(a.generatorId);
    } else if (seen) open.set(a.generatorId, { ...seen, count: seen.count + 1 });
    else open.set(a.generatorId, { note: a.miss, at: a.finishedAt ?? a.startedAt, count: 1 });
  }
  return [...open.values()].slice(0, max);
}
