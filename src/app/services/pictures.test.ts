import { describe, expect, it } from 'vitest';
import { parseLatex } from '@core/cas/adapter/latex-parser';
import { evalFloat } from '@core/math/evaluate';
import type { Drawing, Picture } from '@core/knowledge/picture/types';
import { branch, line, plot, pt, share, strip, strips } from '@core/knowledge/picture/build';
import { misplaced, textOf } from '@core/knowledge/picture/place';
import { verifyPicture } from '@core/knowledge/picture/verify';
import { PICTURES } from '../pictures';
import { allSheets } from './sheets';

const pics = allSheets().flatMap((s) => s.sections.flatMap((sec) => sec.blocks.flatMap((b) => (b.kind === 'picture' ? [{ sheet: s, sec, picture: b.picture }] : []))));

/** Zahlen als Text: „1,5“, „10 000“ → 10000, LaTeX „1{,}5“, Brüche als zwei Zahlen. */
const numbers = (t: string): Set<string> => new Set((t.replace(/\{,\}/g, ',').replace(/(\d)[ \u00a0](?=\d{3}(?!\d))/g, '$1').match(/\d+(?:,\d+)?/g) ?? []).map((n) => n.replace(/^0+(?=\d)/, '')));

/** Nur was zu lesen ist: Kurven und Koordinaten zeichnet die App, Achsenzahlen sind keine Aussage. */
function shown(p: Picture): string {
  const d: Drawing = p.drawing;
  const own =
    d.kind === 'plot' ? [...(d.plot.points ?? []), ...(d.plot.lines ?? []), ...(d.plot.bars ?? [])].map((x) => x.label ?? '')
    : d.kind === 'line' ? [...(d.points ?? []), ...(d.jumps ?? [])].map((x) => x.label ?? '')
    : textOf(d);
  return [p.title, p.caption, textOf(own)].join('\n');
}

/** Zahlen, die erst das Bild einführt: jede mit der Rechnung, aus der sie kommt. */
const NEW: Record<string, Readonly<Record<string, string>>> = {
  'Wohin gehört 3,746?': { '3,745': String.raw`\frac{3{,}74+3{,}75}{2}` },
  '240 € mit 15 % Rabatt': { '36': '240-204' },
  'Die Leiter der Vorsätze': { '1000': '10^3' },
  'Zellen nach jeder Stunde': { '16': '2^4' },
  'Dreimal dieselbe Menge': { '8': String.raw`12\cdot\frac{2}{3}` },
  '2x + 3y = 12 und x − y = 1': { '12': String.raw`2\cdot 3+3\cdot 2`, '1': '3-2' },
  'Mal −1 spiegelt an der Null': { '4': String.raw`(-1)\cdot(-4)` },
  'Trifft 2ˣ die Zahl 8?': { '8': '2^3', '3': String.raw`\log_2 8` },
  'Teil oder Rest?': { '20': '80-60' },
  'Plus 50 gegen mal 2': { '300': String.raw`100+50\cdot 4` },
  'Die 4 liegen in beiden Kreisen': { '8': '12-4', '5': '9-4', '13': '30-17' },
  'Zweimal würfeln, genau eine Sechs': { '10': '5+5', '25': String.raw`5\cdot 5` },
  'Kette oder Reserve': { '81': String.raw`100\cdot 0{,}9^2`, '99': String.raw`100\cdot(1-0{,}1^2)` },
  'Dieselben 18, verschiedene Gruppen': { '22': '40-18', '12': '30-18' },
  'Alle Trefferzahlen auf einen Blick': { '0,35': String.raw`10\cdot 0{,}4^2\cdot 0{,}6^3` },
  'Φ(1) ist eine Fläche': { '84': '84' }, // Tafelwert Φ(1) = 0,8413
  'Wie viele Bauteile noch laufen': { '61': String.raw`100\cdot e^{-0{,}5}`, '37': String.raw`100\cdot e^{-1}` },
  'Was jede Stelle wert ist': { '100': '10^2' },
  'Vier Bits, eine Hexziffer': { '1': '2^0', '0': '0' },
  'Hinter dem Komma wird halbiert': { '4': '2^2' },
  'Jede Halbwertszeit nimmt die Hälfte': { '4': '2^2', '8': '2^3' },
  'ε ist gefordert, δ wird geliefert': { '1,8': '2-0{,}2', '2,2': '2+0{,}2', '6,4': '7-0{,}6', '7,6': '7+0{,}6' },
};
/** Stimmt die Zahl, gerundet auf ihre Stellen, mit der Rechnung überein? */
function derived(n: string, calc: string | undefined): boolean {
  if (!calc) return false;
  const x = evalFloat(parseLatex(calc), {});
  return x !== undefined && Math.abs(x - Number(n.replace(',', '.'))) <= 0.5 * 10 ** -(n.split(',')[1]?.length ?? 0);
}

describe('Bilder auf den Themenkarten', () => {
  it('jedes Bild findet seinen Platz', () => {
    expect(misplaced(allSheets(), PICTURES)).toEqual([]);
  });

  it('jede Karte hat ein bis drei Bilder', () => {
    expect(allSheets().map((s) => s.id).filter((id) => !PICTURES[id])).toEqual([]);
    for (const s of allSheets()) {
      const n = pics.filter((p) => p.sheet === s).length;
      expect(n, s.id).toBeGreaterThanOrEqual(1);
      expect(n, s.id).toBeLessThanOrEqual(3);
    }
  });

  it('jedes Bild geht auf', () => {
    expect(pics.flatMap((p) => verifyPicture(p.picture).map((m) => `${p.sheet.id}: ${m}`))).toEqual([]);
  });

  it('die Zahlen im Bild stehen auch im Text des Abschnitts', () => {
    const bad = pics.flatMap(({ sheet, sec, picture }) => {
      const text = numbers(sec.blocks.filter((b) => b.kind !== 'picture').map(textOf).join('\n'));
      const extra = [...numbers(shown(picture))].filter((n) => !text.has(n) && !derived(n, NEW[picture.title]?.[n]));
      return extra.length ? [`${sheet.id} „${picture.title}“: ${extra.join(' · ')}`] : [];
    });
    expect(bad.join('\n')).toBe('');
  });

  it('ein falsches Bild fällt auf', () => {
    const wrong: Drawing[] = [
      strips(share('2/3', 3, 4)),
      strips(strip('x', [1, 'a', '10'], [1, 'b', '20'])),
      { kind: 'area', check: true, cols: [['x', 1]], rows: [['3', 1]], cells: [[['2x', 'a']]] },
      { kind: 'scale', x: 4, steps: [{ left: [3, 2], right: [0, 13] }] },
      line(0, 5, { jumps: [{ from: 1, to: 3, label: '+3' }] }),
      plot(['x^2'], [-3, 3], [0, 9], { points: [pt(2, 5)] }),
      { kind: 'tree', root: '', kids: [branch('a', '1/6', '1/6'), branch('b', '4/6', '4/6')] },
      { kind: 'grid', map: ['aa', 'a.'], legend: [['a', '4 Felder']] },
      { kind: 'circuit', p: '90 %', series: '80 %', parallel: '99 %' },
    ];
    for (const drawing of wrong) expect(verifyPicture({ title: 't', caption: 'Satz.', drawing }), drawing.kind).not.toEqual([]);
  });
});
