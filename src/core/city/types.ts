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
  /** Begonnene Abnahme mit Risiko. Sie bleibt bestehen, auch wenn die Sitzung verlassen wird. */
  readonly attempt?: RiskAttempt;
}

export type Risk = 0 | 1 | 2;

/** Aufgabe und Eingaben für das Fehlerprotokoll. */
export interface ProtocolEntry {
  readonly at: EpochMs;
  readonly generator: string;
  readonly level: number;
  readonly instruction: string;
  readonly start: string;
  readonly lines: readonly { readonly latex: string; readonly verdict: string }[];
}

export interface JobEntry {
  readonly skillId: SkillId;
  readonly passed: boolean;
  readonly hint: 0 | 1 | 2 | 3;
  readonly pay: number;
  /** Mit Rechenschema gelöst (kein Meisterbonus). */
  readonly scheme?: boolean;
  /** Bei Abnahmen mit Risiko: erkannter Fehler und Protokoll der nicht bestandenen Aufgabe. */
  readonly bug?: string;
  readonly protocol?: ProtocolEntry;
}

export interface RiskAttempt {
  readonly risk: Risk;
  readonly insured: boolean;
  /** Bezahlter Versicherungsbeitrag. */
  readonly fee: number;
  readonly log: readonly JobEntry[];
  /** Stand der Nebelwesen vor der Abnahme (ein Einspruch stellt ihn wieder her). */
  readonly creatures?: Readonly<Record<string, CreatureState>>;
}

/** Baustelle nach einem Rückschlag. */
export interface Site {
  readonly lost: number;
  readonly done: number;
  readonly since: EpochMs;
  /** Erkannter Fehler, an dem es lag. */
  readonly bug?: string;
}

/** Letzter Rückschlag – bis zum Tagesende per Einspruch umkehrbar. */
export interface Fall {
  readonly at: EpochMs;
  readonly skillId: SkillId;
  readonly level: HouseLevel;
  readonly fee: number;
  readonly creatures?: Readonly<Record<string, CreatureState>>;
  readonly protocol: readonly ProtocolEntry[];
}

export interface CreatureState {
  /** Seite im Bestiarium seit. */
  readonly seen: EpochMs;
  /** Haus, auf dem es sitzt oder auf das es wartet. */
  readonly at?: string;
  /** Wartet noch im Nebel, weil schon genug andere da sind. */
  readonly waiting?: boolean;
  readonly hits: number;
  readonly day?: string;
  readonly dayHits?: number;
  /** Fehler der letzten 14 Tage. */
  readonly slips?: readonly EpochMs[];
  readonly total?: number;
  readonly caught?: EpochMs;
  /** Nach dem Ausbüxen noch einmal gefangen. */
  readonly gold?: EpochMs;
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
  /* ── ab Lieferung 2, fehlt in älteren Ständen ── */
  readonly sites?: Readonly<Record<string, Site>>;
  /** Baugutscheine je Haus. */
  readonly coupons?: Readonly<Record<string, EpochMs>>;
  /** Gesammelte Blaupausen (gebraucht ab Lieferung 3). */
  readonly blueprints?: number;
  readonly fall?: Fall;
  readonly appealDay?: string;
  readonly protocol?: readonly ProtocolEntry[];
  /** Wie viele Stufen schon wieder aufgebaut wurden. */
  readonly rebuilt?: number;
  /** Gekaufte Rechenschemata; geschenkte stehen nicht hier. */
  readonly schemes?: Readonly<Record<string, EpochMs>>;
  /** Schemata zum halben Preis. */
  readonly sales?: readonly string[];
  /** Skills, bei denen ein Schema benutzt wurde, und seit wann es auch ohne geht. */
  readonly schemeUse?: Readonly<Record<string, { readonly skills: readonly string[]; readonly golden?: EpochMs }>>;
  readonly creatures?: Readonly<Record<string, CreatureState>>;
  readonly spawn?: { readonly week: string; readonly count: number };
  /** Tag des letzten Stadtfests. */
  readonly party?: string;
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
  /** Skills der täglichen Übung, bei denen dieser Fehler vorkommt. */
  lairs?(bug: string): readonly string[];
}
