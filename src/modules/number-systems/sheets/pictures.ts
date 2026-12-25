/** Bilder zu den Themenkarten Zahlensysteme. */
import { pic, strip, strips } from '@core/knowledge/picture/build';
import type { PictureMap } from '@core/knowledge/picture/place';

export const NS_PICTURES: PictureMap = {
  'ns/systems': [
    pic('place', 'Dezimalsystem', 'Was jede Stelle wert ist', { kind: 'cells', wide: true, rows: [{ label: 'Wert', cells: ['100', '10', '1'], plain: true }, { label: 'Ziffer', cells: ['3', '5', '2'], tone: 'a' }, { label: 'zusammen', cells: ['300', '50', '2'], plain: true }] }, 'Dieselbe Ziffer ist links mehr wert als rechts. Bei jeder anderen Basis ändert sich nur die obere Zeile.'),
    pic('binary', '\\(101101_2\\)', '101101 aus dem Dualsystem', { kind: 'cells', rows: [{ label: 'Wert', cells: ['32', '16', '8', '4', '2', '1'], plain: true }, { label: 'Bit', cells: ['1', '0', '1', '1', '0', '1'], tone: 'a' }, { label: 'zählt', cells: ['32', '', '8', '4', '', '1'], plain: true }] }, 'Nur wo eine 1 steht, zählt der Wert darüber. 32, 8, 4 und 1 sind 45.'),
    pic('groups', '**Von rechts** in Vierergruppen', 'Vier Bits, eine Hexziffer', { kind: 'cells', rows: [{ label: 'Wert', cells: ['8', '4', '2', '1', '|', '8', '4', '2', '1'], plain: true }, { label: 'Dual', cells: ['1', '0', '1', '1', '|', '0', '1', '1', '0'], tone: 'a' }, { label: 'zählt', cells: ['8', '', '2', '1', '|', '', '4', '2', ''], plain: true }] }, 'Links kommt 11 heraus, das ist die Hexziffer B. Rechts kommt 6 heraus, zusammen also B6.'),
  ],
  'ns/binary-math': [
    pic('add', 'Beispiel \\(1011_2+110_2\\)', 'Der Übertrag wandert nach links', { kind: 'cells', rows: [{ label: 'Übertrag', cells: ['1', '1', '1', '', ''], plain: true }, { label: '11', cells: ['', '1', '0', '1', '1'], tone: 'a' }, { label: '6', cells: ['', '', '1', '1', '0'], tone: 'b' }, { label: '17', cells: ['1', '0', '0', '0', '1'], tone: 'd' }] }, 'Kommen in einer Spalte zwei Einsen zusammen, bleibt unten eine 0. Die 1 geht in die nächste Spalte links.'),
    pic('fraction', '\\(0{,}101_2\\) lesen', 'Hinter dem Komma wird halbiert', strips(strip('Stellen', [4, 'b', '1/2'], [2, 'b', '1/4'], [1, 'b', '1/8'], [1, 'off']), strip('0,101', [4, 'a'], [2, 'off'], [1, 'a'], [1, 'off'])), 'Die Bits 1, 0, 1 sagen, welche Stücke zählen: das halbe und das achtel Stück, zusammen 0,625.'),
  ],
};
