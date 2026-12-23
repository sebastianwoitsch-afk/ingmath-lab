/** Zustand der Rechenstadt (eine Zeile in der Datenbank) und die Sicht auf den Lernstand. */
import type { EpochMs, SkillId } from '../ids';
import type { FSRSState } from '../learning/types';
import type { Age, HouseLevel } from './prices';

export interface CityHouse {
  readonly level: HouseLevel;
  readonly builtAt: EpochMs;
}

export interface OrderStage {
  readonly skillId: SkillId;
  /** Letzte Etappe: Abnahme bei Frau Null (nur Denkanstoß, 2 von 3 richtig). */
  readonly final: boolean;
}

/** Angenommener Bauauftrag; offene Aufträge verfallen nicht. */
export interface BuildOrder {
  readonly id: string;
  readonly title: string;
  readonly district: string;
  readonly stages: readonly OrderStage[];
  /** Geschaffte Etappen. */
  readonly done: number;
  /** Bisher ohne jede Hilfe. */
  readonly clean: boolean;
  /** Bisheriger Aufgabenlohn – Grundlage des Meisterbonus. */
  readonly earned: number;
}

export interface ExamState {
  /** Zeitalter, das die Prüfung öffnet. */
  readonly age: Age;
  readonly passed: number;
  /** Skills aus bestandenen Etappen – damit möglichst viele verschiedene Häuser drankommen. */
  readonly used: readonly SkillId[];
}

export interface CityState {
  readonly key: 'city';
  readonly v: 1;
  readonly name: string;
  readonly createdAt: EpochMs;
  readonly updatedAt: EpochMs;
  readonly coins: number;
  /** Noch nicht eingesammeltes Einkommen (mit Nachkommastellen). */
  readonly pending: number;
  /** Bis hierhin ist `pending` berechnet. */
  readonly accruedAt: EpochMs;
  /** Zuletzt eingesammelt – ab hier fasst das Lager 48 Stunden. */
  readonly collectedAt: EpochMs;
  readonly age: Age;
  /** Wann welches Zeitalter erreicht wurde (Blaupausen werden daraus später gutgeschrieben). */
  readonly ages: Readonly<Record<string, EpochMs>>;
  readonly houses: Readonly<Record<string, CityHouse>>;
  /** Skills, an denen geschnuppert wurde. */
  readonly tents: readonly string[];
  readonly orders: readonly BuildOrder[];
  readonly offersTaken: { readonly day: string; readonly ids: readonly string[] };
  readonly exam?: ExamState;
  readonly milestones: Readonly<Record<string, EpochMs>>;
  /** Aufgaben je Skill am laufenden Tag (Schutz vor Münzenjagd). */
  readonly today: { readonly day: string; readonly skills: Readonly<Record<string, number>> };
  readonly week: { readonly key: string; readonly days: readonly string[] };
  readonly pennants: number;
  readonly dialogs: boolean;
  /** Schon gezeigte Szenen. */
  readonly seen: readonly string[];
}

export interface CitySkill {
  readonly id: SkillId;
  readonly prerequisites: readonly SkillId[];
  readonly district: string;
  readonly lane: string;
}

/** Alles, was die Regeln über Inhalte und Lernstand wissen müssen. */
export interface CityWorld {
  /** In Lernreihenfolge: Voraussetzungen stehen vor dem, was darauf aufbaut. */
  readonly skills: readonly CitySkill[];
  skill(id: string): CitySkill | undefined;
  /** Steht der Skill in den Lerninhalten auf „Lernen“? */
  learning(id: string): boolean;
  /** Ist er in der täglichen Übung (auf „Lernen“ und aufgenommen)? */
  daily(id: string): boolean;
  state(id: string): FSRSState | undefined;
}
