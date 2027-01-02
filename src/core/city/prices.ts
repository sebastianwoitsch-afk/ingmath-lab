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
  /** Hinweise in Aufträgen als Anteil des Aufgabenlohns: Denkanstoß (Gesetz), Stelle, Nächste Zeile. */
  hint: [0, 0.1, 0.25, 0.5],
  /** Lohn je richtiger Aufgabe bei der Abnahme: ohne Risiko, Risiko 1, Risiko 2. */
  riskFactor: [1, 3, 6],
  /** Versicherung in Aufgabenlöhnen; erspart genau eine Stufe. */
  insuranceWages: 1.5,
  /** Belohnung für ein gefangenes Nebelwesen in Stadtstunden. */
  creatureHours: 2,
  /** Passendes Schema nach einem Rückschlag. */
  schemeSale: 0.5,
  /** Wahrzeichen: alle 8 Teile zusammen, je Zeitalter. */
  landmark: [2000, 6000, 15000, 35000, 70000, 140000],
  /** Anteil der einzelnen Teile; die ersten sind günstiger, damit früh etwas zu sehen ist. */
  landmarkShare: [0.05, 0.075, 0.1, 0.125, 0.125, 0.15, 0.175, 0.2],
  /** Forschung je Zeitalter, vor Rabatten. */
  research: [300, 1000, 3000, 8000, 18000, 36000],
  /** Umlernen in Stadtstunden. */
  relearnHours: 6,
  /** Je ausprobiertem Lab wird die Forschung um so viel günstiger. */
  labDiscount: 0.01,
  /** Farbe und Dach eines Hauses in Stadtstunden. */
  wallHours: 1,
  roofHours: 2,
} as const;

/** Aufgaben je Etappe, nötige richtige und erlaubte falsche Zeilen („zwei Versuche“). */
export const STAGE = { tasks: 3, pass: 2, wrongAllowed: 1, maxOpenOrders: 3 } as const;

/** Baustelle: Aufgaben je verlorener Stufe, davon richtig nötig; die letzten `own` gehören zum Skill selbst, `ownPass` davon müssen stimmen. */
export const SITE = { tasks: 4, pass: 2, own: 2, ownPass: 1 } as const;

/** Nebelwesen: Treffer bis zum Fang, höchstens am selben Tag, gleichzeitig in der Stadt, neue je Woche. */
/** Zuschlag für Aufträge mit großen Zahlen und aus der Werkstatt. */
export const SIZE_BONUS = { big: 1.25, shop: 1.5 } as const;
export const CREATURE = { hits: 3, hitsPerDay: 2, max: 5, perWeek: 2, starters: 3, escapeSlips: 3, escapeDays: 14 } as const;

/** Stadtfest: so viele Häuser, alle ohne Dunst und Nebel. */
export const PARTY_HOUSES = 5;
/** Vorteile der fertigen Wahrzeichen. */
export const LANDMARK = { parts: 8, storageHours: 12, researchCut: 0.1, archiveCut: 0.15, forecastDays: 3, orderBonus: 0.1, chainBonus: 0.2 } as const;

/** Blaupausen gibt es nur fürs Lernen. */
export const BLUEPRINT = { lawCards: 10, age: 2, inspection: 1, inspectionGood: 50, inspectionVeryGood: 75, inspectionTryMs: 60_000 } as const;

/** Expedition: Ausrüstung in Stadtstunden, Stationen, Expeditionen je Woche, nötige Häuser. */
export const TRIP = { gears: [4, 8, 12], stages: 3, perWeek: 2, minHouses: 3 } as const;
/** Münzen statt Rabatt, in Stadtstunden je Prozentsatz. */
export const VOUCHER_HOURS: Readonly<Record<number, number>> = { 10: 0.5, 25: 1, 50: 3 };

/** Bank: Zins je Tag, längste Laufzeit und Höchstbetrag in Stadtstunden. */
export const BANK = { fixed: 0.02, compound: 0.018, maxDays: 28, maxHours: 48 } as const;

/** Jahrmarkt: Lohn je richtigem Urteil und Einsatz am Tag für alle Buden zusammen, in Stadtstunden. */
export const FAIR = { booths: 3, wageHours: 0.5, stakeHours: 2, stakes: [0.5, 1, 2] } as const;

/** Handelsschiff: Lagerplätze je Sorte und Preisfaktoren (günstig, etwa normal, teuer). */
export const SHIP = { slots: 5, cheap: [0.6, 0.65, 0.7, 0.75], normal: [0.95, 1], dear: [1.1, 1.15, 1.2, 1.25] } as const;

/** Bewohner: Anteil der aktiven Häuser im Viertel, ab dem der erste, zweite und dritte einzieht. */
export const RESIDENT_SHARE = [0, 0.25, 0.6] as const;

/** Großprojekt: nötige Häuser, Etappen und Blaupausen am Ende. */
export const BIG = { minHouses: 4, maxStages: 5, prints: 1 } as const;

/** Rückkehrhilfe: ab so vielen Häusern im Nebel zeigt Balduin nur die wichtigsten. */
export const COMEBACK = { fog: 5, show: 3 } as const;

/** So viele Einträge behält das Fehlerprotokoll. */
export const PROTOCOL_MAX = 30;

/** Schwellen für Zeitalter 1 bis 5 (Index 0 = Start). */
export const AGE_PERCENT = [0, 10, 25, 45, 60, 80] as const;
export const AGE_MIN_HOUSES = [0, 5, 10, 15, 20, 25] as const;
export const EXAM_STAGES = 3;

/** So viele Übungstage in einer Woche ergeben einen Wimpel, so viele Wimpel ein Banner. */
export const WEEK_DAYS = 4;
export const PENNANTS_PER_BANNER = 4;
