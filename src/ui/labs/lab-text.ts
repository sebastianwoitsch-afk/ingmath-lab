/** Beschriftungen der Labs in deutscher Schreibweise: Komma, langes Minus, hochgestellte Zahlen. */
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const up = (s: string): string => [...s].map((c) => (c === '−' ? '⁻' : SUP[Number(c)])).join('');

export function labText(text: string): string {
  return text
    .replace(/(\d)\.(\d)/g, '$1,$2')
    .replace(/(^|[^\p{L}\d])-(?=[\d\p{L}∞])/gu, '$1−')
    .replace(/([²³])-(?=\d)/g, '$1−')
    .replace(/([−+·]) ?−(\d+(?:,\d+)?)/g, (m, s: string, n: string) => (m.length > 0 ? `${s} (−${n})` : m))
    .replace(/\^\((−?\d+)\)/g, (_m, n: string) => up(n))
    .replace(/\^(−?\d+)(?![,\d])/g, (_m, n: string) => up(n))
    .replace(/\^(−?\d+,\d+)/g, '^($1)')
    .replace(/_(\d+)/g, (_m, n: string) => [...n].map((c) => SUB[Number(c)]).join(''));
}

const CHAR = 0.5; // mittlere Zeichenbreite der Schrift in em
const FONT = 13;

/** Eine Beschriftung in die Breite einpassen: erst etwas kleiner, sonst in zwei Zeilen an einer sinnvollen Stelle. */
export function fitLabel(text: string, room: number): { readonly lines: readonly string[]; readonly size: number } {
  const size = (t: string): number => Math.min(FONT, room / (Math.max(1, t.length) * CHAR));
  if (size(text) >= 11.5) return { lines: [text], size: size(text) };
  const middle = text.length / 2;
  const cuts = [...text.matchAll(/ · |: | – |, /g)].map((m) => ({ at: m.index + (m[0] === ' · ' || m[0] === ' – ' ? 0 : 1), skip: m[0] === ' · ' ? 3 : 1 }));
  const words = [...text.matchAll(/ /g)].map((m) => ({ at: m.index, skip: 1 }));
  const near = (list: { at: number; skip: number }[]) => list.filter((c) => Math.abs(c.at - middle) < text.length / 5).sort((a, b) => Math.abs(a.at - middle) - Math.abs(b.at - middle))[0];
  const cut = near(cuts) ?? near(words);
  if (!cut) return { lines: [text], size: size(text) };
  const lines = [text.slice(0, cut.at).trim(), text.slice(cut.at + cut.skip).trim()];
  return { lines, size: Math.min(...lines.map(size)) };
}
