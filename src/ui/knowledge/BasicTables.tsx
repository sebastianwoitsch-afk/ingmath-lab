/** Nachschlagetafeln für die Grundlagen: Einheiten, Quadrat- und Kubikzahlen, Primzahlen. Antippen übernimmt den Wert. */
import type { ReactNode } from 'react';
import { MathStatic } from '../math/MathStatic';

type Pick = { readonly onPick?: ((latex: string) => void) | undefined };

export const PREFIXES: readonly (readonly [name: string, sign: string, power: number, example: string])[] = [
  ['Giga', 'G', 9, '1 GW: ein großes Kraftwerk'],
  ['Mega', 'M', 6, '1 MB: ein Foto'],
  ['Kilo', 'k', 3, '1 kg: eine Packung Mehl'],
  ['ohne', '', 0, '1 m: ein großer Schritt'],
  ['Dezi', 'd', -1, '1 dm: eine Handbreite'],
  ['Zenti', 'c', -2, '1 cm: ein Fingernagel breit'],
  ['Milli', 'm', -3, '1 mm: eine Scheckkarte ist fast so dick'],
  ['Mikro', 'µ', -6, '60 µm: ein Haar'],
  ['Nano', 'n', -9, '100 nm: ein Virus'],
];
export const UNIT_LINES: readonly (readonly [title: string, lines: readonly string[], note: string])[] = [
  ['Länge', ['1 km = 1000 m', '1 m = 10 dm = 100 cm = 1000 mm'], 'Größere Einheit, kleinere Zahl.'],
  ['Fläche', ['1 m² = 100 dm² = 10 000 cm²', '1 cm² = 100 mm²'], 'Der Faktor der Länge zählt zweimal.'],
  ['Volumen', ['1 m³ = 1000 dm³ = 1000 l', '1 l = 1000 cm³ = 1000 ml'], 'Der Faktor der Länge zählt dreimal.'],
  ['Masse', ['1 t = 1000 kg', '1 kg = 1000 g'], ''],
  ['Zeit', ['1 h = 60 min = 3600 s', '0,1 h = 6 min · 0,25 h = 15 min · 0,5 h = 30 min'], 'Hinter dem Komma: mal 60.'],
  ['Geschwindigkeit', ['1 m/s = 3,6 km/h', '36 km/h = 10 m/s · 72 km/h = 20 m/s'], 'Von km/h nach m/s durch 3,6, zurück mal 3,6.'],
];
export const RULES: readonly (readonly [by: number, rule: string])[] = [
  [2, 'letzte Ziffer gerade'],
  [3, 'Quersumme durch 3 teilbar'],
  [4, 'letzte zwei Ziffern durch 4 teilbar'],
  [5, 'letzte Ziffer 0 oder 5'],
  [6, 'durch 2 und durch 3 teilbar'],
  [8, 'letzte drei Ziffern durch 8 teilbar'],
  [9, 'Quersumme durch 9 teilbar'],
  [10, 'letzte Ziffer 0'],
  [11, 'Ziffern abwechselnd plus und minus: Ergebnis durch 11 teilbar'],
];
export const isPrime = (n: number): boolean => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) }, (_, i) => i + 2).every((k) => k >= n || k * k > n || n % k !== 0);

const Box = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="mt-2 rounded-lg bg-surface p-2 first:mt-0">
    <div className="font-medium">{title}</div>
    {children}
  </div>
);
function Cell({ top, value, onPick }: { top: string; value: number } & Pick) {
  return (
    <button type="button" className="min-h-11 rounded-lg bg-surface px-1 py-1 text-center active:bg-accent/10" disabled={!onPick} onClick={() => onPick?.(String(value))} aria-label={`${top.replace(/[{}]/g, '').replace('^', ' hoch ')} ist ${value}${onPick ? ', übernehmen' : ''}`}>
      <MathStatic latex={top} className="text-xs text-muted" />
      <div className="tabular-nums">{value}</div>
    </button>
  );
}

export function UnitsTable({ onPick }: Pick) {
  return (
    <div className="text-sm">
      <table className="w-full border-collapse text-left" aria-label="Vorsätze">
        <tbody>
          {PREFIXES.map(([name, sign, power, example]) => (
            <tr key={name} className="border-t border-line first:border-0">
              <td className="py-1 pr-2">{name}{sign && <b className="ml-1">{sign}</b>}</td>
              <td className="py-1 pr-2">
                <button type="button" className="min-h-9" disabled={!onPick} onClick={() => onPick?.(`10^{${power}}`)} aria-label={`${name}: 10 hoch ${power}`}>
                  <MathStatic latex={power ? `10^{${power}}` : '1'} />
                </button>
              </td>
              <td className="py-1 text-xs text-muted">{example}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {UNIT_LINES.map(([title, lines, note]) => (
        <Box key={title} title={title}>
          {lines.map((l) => <div key={l}>{l}</div>)}
          {note && <div className="text-xs text-muted">{note}</div>}
        </Box>
      ))}
    </div>
  );
}

export function SquaresTable({ onPick }: Pick) {
  const range = (n: number, from = 1) => Array.from({ length: n }, (_, i) => i + from);
  const grid = 'mt-1 grid grid-cols-5 gap-1';
  return (
    <div className="text-sm">
      <div className="font-medium">Quadratzahlen</div>
      <div className={grid}>{range(25).map((n) => <Cell key={n} top={`${n}^2`} value={n * n} onPick={onPick} />)}</div>
      <div className="mt-3 font-medium">Kubikzahlen</div>
      <div className={grid}>{range(10).map((n) => <Cell key={n} top={`${n}^3`} value={n ** 3} onPick={onPick} />)}</div>
      <div className="mt-3 font-medium">Zweierpotenzen</div>
      <div className={grid}>{range(10).map((n) => <Cell key={n} top={`2^{${n}}`} value={2 ** n} onPick={onPick} />)}</div>
      <p className="mt-2 text-xs text-muted">Rückwärts gelesen ist es eine Wurzeltafel: Neben 17² steht 289, also ist √289 = 17.</p>
    </div>
  );
}

export function PrimesTable({ onPick }: Pick) {
  return (
    <div className="text-sm">
      <div className="font-medium">Primzahlen bis 100</div>
      <div className="mt-1 grid grid-cols-10 gap-0.5 text-center tabular-nums" role="list" aria-label="Zahlen bis 100, Primzahlen hervorgehoben">
        {Array.from({ length: 100 }, (_, i) => i + 1).map((n) =>
          isPrime(n) ? (
            <button key={n} type="button" role="listitem" className="min-h-9 rounded bg-accent/20 font-semibold text-accent" disabled={!onPick} onClick={() => onPick?.(String(n))}>{n}</button>
          ) : (
            <div key={n} role="listitem" className="flex min-h-9 items-center justify-center text-muted">{n}</div>
          ),
        )}
      </div>
      <div className="mt-3 font-medium">Teilbar durch …</div>
      {RULES.map(([by, rule]) => (
        <div key={by} className="flex gap-2 border-t border-line py-1 first:border-0">
          <b className="w-6 shrink-0 text-right tabular-nums">{by}</b>
          <span>{rule}</span>
        </div>
      ))}
    </div>
  );
}
