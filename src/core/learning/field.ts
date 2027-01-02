/**
 * Stand in den Lernfeldern: welche Zahlengrößen, Hilfen und Denkfehler schon geschafft sind,
 * und wann ein Skill große Zahlen bekommt.
 */
import type { NumberSize } from './types';

export type BigSize = Exclude<NumberSize, 'small'>;

export interface SkillSizes {
  /** Geschaffte Aufgaben mit großen Zahlen und aus der Werkstatt. */
  readonly big?: number;
  readonly shop?: number;
  /** Misslungene große Aufgaben hintereinander. */
  readonly miss?: number;
  /** So viele Aufgaben lang nur kleine Zahlen. */
  readonly rest?: number;
  /** Kleine Aufgaben seit der letzten großen. */
  readonly turn?: number;
  /** Von Hand gewählt; fehlt = die App entscheidet. */
  readonly pin?: NumberSize;
}

export interface FieldProgress {
  readonly skills: Readonly<Record<string, SkillSizes>>;
  /** Je Aufgabentyp: 1 = klein, 2 = groß, 4 = Werkstatt (addiert). */
  readonly done: Readonly<Record<string, number>>;
  /** Durchgerechnete Hilfen. */
  readonly helps: Readonly<Record<string, number>>;
  /** Je Denkfehler: 1 = erkannt, 2 = auch bei großen Zahlen (addiert). */
  readonly bugs: Readonly<Record<string, number>>;
  /** Richtige Schätzungen hintereinander. */
  readonly streak: number;
}

export const EMPTY_FIELD: FieldProgress = { skills: {}, done: {}, helps: {}, bugs: {}, streak: 0 };
export const SIZE_BIT: Readonly<Record<NumberSize, number>> = { small: 1, big: 2, shop: 4 };

/** Jede so vielte Aufgabe ist groß. */
export const BIG_EVERY = 4;
/** Nach zwei misslungenen großen Aufgaben so viele kleine. */
export const BIG_REST = 8;
/** So viele große Aufgaben, dann kommt die Werkstatt dazu. */
export const SHOP_FROM = 3;
/** Ab so vielen Treffern wird nur noch ab und zu geschätzt. */
export const SURE_STREAK = 5;

export const sizesOf = (f: FieldProgress | undefined, skill: string): SkillSizes => f?.skills[skill] ?? {};

/** Zahlengröße der nächsten Aufgabe. `steady` = Stufe 3 sitzt. */
export function chooseSize(s: SkillSizes, offers: readonly BigSize[], steady: boolean): NumberSize {
  if (s.pin) return s.pin === 'small' || offers.includes(s.pin) ? s.pin : 'small';
  if (!steady || !offers.length || (s.rest ?? 0) > 0 || (s.turn ?? 0) < BIG_EVERY - 1) return 'small';
  const shop = offers.includes('shop') && (s.big ?? 0) >= SHOP_FROM && ((s.big ?? 0) + (s.shop ?? 0)) % 2 === 1;
  return shop || !offers.includes('big') ? 'shop' : 'big';
}

const setSkill = (f: FieldProgress, id: string, s: SkillSizes): FieldProgress => ({ ...f, skills: { ...f.skills, [id]: s } });

export interface FieldTask {
  readonly skillId: string;
  readonly generatorId: string;
  readonly size: NumberSize;
  readonly solved: boolean;
  /** Jagdaufgabe: der Denkfehler, um den es ging. */
  readonly trap?: string;
}

/** Eine gewertete Aufgabe verbuchen. */
export function noteFieldTask(f: FieldProgress, t: FieldTask): FieldProgress {
  let next = f;
  const bit = SIZE_BIT[t.size];
  if (t.trap) return t.solved && !((f.bugs[t.trap] ?? 0) & bit) ? { ...f, bugs: { ...f.bugs, [t.trap]: (f.bugs[t.trap] ?? 0) | bit } } : f;
  if (t.solved && !((f.done[t.generatorId] ?? 0) & bit)) next = { ...next, done: { ...next.done, [t.generatorId]: (next.done[t.generatorId] ?? 0) | bit } };
  const s = sizesOf(f, t.skillId);
  if (t.size === 'small') return setSkill(next, t.skillId, { ...s, turn: (s.turn ?? 0) + 1, rest: Math.max(0, (s.rest ?? 0) - 1) });
  const miss = t.solved ? 0 : (s.miss ?? 0) + 1;
  return setSkill(next, t.skillId, { ...s, turn: 0, miss: miss >= 2 ? 0 : miss, rest: miss >= 2 ? BIG_REST : 0, ...(t.solved ? { [t.size]: (s[t.size] ?? 0) + 1 } : {}) });
}

export const noteHelp = (f: FieldProgress, scheme: string, now: number): FieldProgress => (f.helps[scheme] ? f : { ...f, helps: { ...f.helps, [scheme]: now } });
export const noteEstimate = (f: FieldProgress, hit: boolean): FieldProgress => ({ ...f, streak: hit ? f.streak + 1 : 0 });
export function pinSize(f: FieldProgress, skill: string, pin: NumberSize | undefined): FieldProgress {
  const { pin: _old, ...rest } = sizesOf(f, skill);
  return setSkill(f, skill, pin ? { ...rest, pin } : rest);
}
/** Wird diesmal geschätzt? Wer sicher schätzt, nur noch bei jeder vierten Aufgabe. */
export const asksEstimate = (f: FieldProgress | undefined, seed: number): boolean => (f?.streak ?? 0) < SURE_STREAK || seed % 4 === 0;

/** Zwei Stände zusammenführen: Geschafftes geht nie verloren. */
export function mergeField(a: FieldProgress, b: FieldProgress): FieldProgress {
  const or = (x: Readonly<Record<string, number>>, y: Readonly<Record<string, number>>) => Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map((k) => [k, (x[k] ?? 0) | (y[k] ?? 0)]));
  const skills = Object.fromEntries(
    [...new Set([...Object.keys(a.skills), ...Object.keys(b.skills)])].map((k) => {
      const [x, y] = [sizesOf(a, k), sizesOf(b, k)];
      const more = (q: BigSize) => Math.max(x[q] ?? 0, y[q] ?? 0);
      return [k, { ...x, ...y, ...(more('big') ? { big: more('big') } : {}), ...(more('shop') ? { shop: more('shop') } : {}) }];
    }),
  );
  return { skills, done: or(a.done, b.done), helps: { ...b.helps, ...a.helps }, bugs: or(a.bugs, b.bugs), streak: Math.max(a.streak, b.streak) };
}

/**
 * Ist der Weg richtig und nur verrechnet? Genau eine Ziffer daneben, eine Null zu viel oder zu wenig
 * oder ein vergessener Übertrag. Bei kurzen Ergebnissen sagt eine falsche Ziffer nichts aus.
 */
export function nearMiss(value: number, answer: number): 'digit' | 'zero' | undefined {
  if (value === answer || !Number.isFinite(value) || Math.sign(value) !== Math.sign(answer)) return undefined;
  const digits = (x: number) => String(Number(Math.abs(x).toFixed(6)));
  const [v, a] = [digits(value), digits(answer)];
  if (a.replace(/\D/g, '').replace(/^0+/, '').length < 3) return undefined;
  const ratio = value / answer;
  if (Math.abs(ratio - 10) < 1e-9 || Math.abs(ratio - 0.1) < 1e-11) return 'zero';
  if (v.length !== a.length || v.indexOf('.') !== a.indexOf('.')) return undefined;
  if ([...v].filter((c, i) => c !== a[i]).length === 1) return 'digit';
  const gap = digits(value - answer).replace('.', '').replace(/^0+/, '');
  return /^10*$/.test(gap) ? 'digit' : undefined;
}
