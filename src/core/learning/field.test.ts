import { describe, expect, it } from 'vitest';
import { BIG_REST, EMPTY_FIELD, asksEstimate, chooseSize, mergeField, nearMiss, noteEstimate, noteFieldTask, noteHelp, pinSize, sizesOf, type FieldProgress } from './field';

const both = ['big', 'shop'] as const;
const play = (f: FieldProgress, size: 'small' | 'big' | 'shop', solved = true) => noteFieldTask(f, { skillId: 's', generatorId: 'g', size, solved });

describe('Zahlengrößen', () => {
  it('klein, bis Stufe 3 sitzt; danach jede vierte Aufgabe groß, später im Wechsel mit der Werkstatt', () => {
    let f = EMPTY_FIELD;
    for (let i = 0; i < 20; i++) {
      expect(chooseSize(sizesOf(f, 's'), both, false)).toBe('small');
      f = play(f, 'small');
    }
    const seen: string[] = [];
    f = EMPTY_FIELD;
    for (let i = 0; i < 24; i++) {
      const size = chooseSize(sizesOf(f, 's'), both, true);
      seen.push(size);
      f = play(f, size);
    }
    expect(seen.filter((x) => x !== 'small')).toEqual(['big', 'big', 'big', 'shop', 'big', 'shop']);
    expect(seen.filter((x) => x === 'small')).toHaveLength(18);
  });

  it('nach zwei misslungenen großen Aufgaben ist eine Weile Ruhe', () => {
    let f = EMPTY_FIELD;
    for (let i = 0; i < 2; i++) {
      for (let k = 0; k < 3; k++) f = play(f, 'small');
      expect(chooseSize(sizesOf(f, 's'), both, true)).toBe('big');
      f = play(f, 'big', false);
    }
    let pause = 0;
    while (chooseSize(sizesOf(f, 's'), both, true) === 'small') {
      f = play(f, 'small');
      pause++;
    }
    expect(pause).toBe(BIG_REST);
  });

  it('von Hand gewählte Größe gilt sofort und lässt sich zurücknehmen', () => {
    const f = pinSize(EMPTY_FIELD, 's', 'shop');
    expect(chooseSize(sizesOf(f, 's'), both, false)).toBe('shop');
    expect(chooseSize(sizesOf(f, 's'), ['big'], false)).toBe('small');
    expect(chooseSize(sizesOf(pinSize(f, 's', undefined), 's'), both, false)).toBe('small');
  });

  it('merkt Geschafftes je Aufgabentyp und Denkfehler, Misslungenes löscht nichts', () => {
    let f = play(play(play(EMPTY_FIELD, 'small'), 'big'), 'big', false);
    expect(f.done).toEqual({ g: 3 });
    f = noteFieldTask(f, { skillId: 's', generatorId: 't', size: 'big', solved: true, trap: 'bug' });
    expect(f.bugs).toEqual({ bug: 2 });
    expect(f.done).toEqual({ g: 3 });
    expect(noteHelp(noteHelp(f, 'x', 5), 'x', 9).helps).toEqual({ x: 5 });
  });

  it('zwei Stände zusammenführen verliert nichts', () => {
    const a = { ...play(EMPTY_FIELD, 'big'), bugs: { q: 1 }, helps: { h: 1 } };
    const b = { ...play(play(EMPTY_FIELD, 'shop'), 'big', false), bugs: { q: 2 }, helps: { i: 2 } };
    const m = mergeField(a, b);
    expect(m.done).toEqual({ g: 6 });
    expect(m.bugs).toEqual({ q: 3 });
    expect(Object.keys(m.helps).sort()).toEqual(['h', 'i']);
    expect(m.skills.s).toMatchObject({ big: 1, shop: 1 });
  });

  it('nach fünf richtigen Schätzungen wird nur noch ab und zu gefragt', () => {
    let f = EMPTY_FIELD;
    for (let i = 0; i < 5; i++) {
      expect(asksEstimate(f, 1)).toBe(true);
      f = noteEstimate(f, true);
    }
    expect([0, 1, 2, 3, 4, 5, 6, 7].filter((s) => asksEstimate(f, s))).toEqual([0, 4]);
    expect(asksEstimate(noteEstimate(f, false), 1)).toBe(true);
  });
});

describe('Weg richtig, verrechnet', () => {
  it.each([
    [9986, 9996, 'digit'],
    [3600, 36000, 'zero'],
    [360000, 36000, 'zero'],
    [724, 734, 'digit'],
    [999, 1009, undefined],
    [1100, 1000, 'digit'],
    [990, 1000, undefined],
    [1046, 1146, 'digit'],
    [896, 906, 'digit'],
    [-1203.2, 1203.2, undefined],
    [116.81, 116.8, undefined],
    [126.8, 116.8, 'digit'],
    [12, 13, undefined],
    [0, 500, undefined],
    [62, 602, undefined],
    [734, 734, undefined],
  ] as const)('%d statt %d → %s', (x, want, out) => expect(nearMiss(x, want)).toBe(out));
});
