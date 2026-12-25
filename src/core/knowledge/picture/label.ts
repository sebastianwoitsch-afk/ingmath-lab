/** Lesbare Beschriftung („(x − 3)²“, „3/4“, „1,5“) → LaTeX, damit sie nachgerechnet werden kann. */
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';

export function labelLatex(label: string): string {
  return label
    .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (s) => `^{${[...s].map((c) => (c === '⁻' ? '-' : SUP.indexOf(c))).join('')}}`)
    .replace(/(\d+)\/(\d+)/g, '\\frac{$1}{$2}')
    .replace(/√(\d+)/g, '\\sqrt{$1}')
    .replace(/(\d),(\d)/g, '$1{,}$2')
    .replace(/(\d) (?=\d{3})/g, '$1')
    .replace(/−/g, '-')
    .replace(/·/g, '\\cdot ')
    .replace(/ ?(€|cm²|cm|%|h)$/, '');
}
