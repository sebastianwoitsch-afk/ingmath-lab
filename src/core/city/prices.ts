/**
 * Alle Preise, Löhne und Schwellen der Rechenstadt an einer Stelle.
 * Zum Nachstellen nach dem Ausprobieren: nur diese Datei ändern (Tests in city.test.ts prüfen die Regeln).
 */
export const HOUR_MS = 3_600_000;

export type HouseLevel = 1 | 2 | 3 | 4 | 5;
export type Age = 0 | 1 | 2 | 3 | 4 | 5;

export const PRICES = {
  startCoins: 100,
  /** Grundeinkommen des Rathauses je Stunde, je Zeitalter. */
  townHall: [15, 25, 40, 60, 90, 130],
  /** Einkommen je Stunde und Ausbaukosten, Index = Stufe (0 = noch kein Haus). */
  houseIncome: [0, 1, 2, 4, 7, 12],
  houseCost: [0, 50, 300, 1500, 6000, 18000],
  /** Mindeststufe der direkten Voraussetzungen, Index = Stufe des Hauses. */
  foundation: [0, 0, 0, 0, 2, 3],
  /** Lohn je Aufgabe in Stadtstunden, Index = Stufe der Aufgabe. */
  wageHours: [0, 0.75, 1, 1.5, 2, 3],
  /** Einkommen im dichten Nebel. */
  fogFactor: 0.5,
  /** Lieferkette nebelfrei. */
  chainBonus: 0.15,
  /** Höchstens so viel heben alle Einkommens-Boni zusammen. */
  incomeBonusCap: 0.25,
  storageHours: 48,
  /** Lohn, wenn „Nächste Zeile“ benutzt wurde. */
  nextLineFactor: 0.5,
  /** Ab der so vielten Aufgabe zum selben Skill am selben Tag gibt es nur noch halben Lohn. */
  halfWageFrom: 4,
  halfWageFactor: 0.5,
  /** Auftrag ohne jede Hilfe geschafft. */
  masterBonus: 0.25,
  /** Abschlussbonus in Aufgabenlöhnen. */
  finishBonusWages: 1,
  milestoneFirstStage: 100,
} as const;

/** Aufgaben je Etappe, nötige richtige und erlaubte falsche Zeilen („zwei Versuche“). */
export const STAGE = { tasks: 3, pass: 2, wrongAllowed: 1, maxOpenOrders: 3 } as const;

/** Schwellen für Zeitalter 1 bis 5 (Index 0 = Start). */
export const AGE_PERCENT = [0, 10, 25, 45, 60, 80] as const;
export const AGE_MIN_HOUSES = [0, 5, 10, 15, 20, 25] as const;
export const EXAM_STAGES = 3;

/** So viele Übungstage in einer Woche ergeben einen Wimpel, so viele Wimpel ein Banner. */
export const WEEK_DAYS = 4;
export const PENNANTS_PER_BANNER = 4;
