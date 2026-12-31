/** Rechnet ein Bild nach: Flächen sind Breite mal Höhe, Punkte liegen auf dem Graphen, Äste ergeben zusammen 1 … */
import { parseLatex } from '../../cas/adapter/latex-parser';
import { checkEquivalence } from '../../cas/equivalence';
import { evalFloat } from '../../math/evaluate';
import { variables } from '../../math/ast';
import { labelLatex } from './label';
import type { Branch, Drawing, Picture } from './types';

const near = (a: number | undefined, b: number | undefined, eps = 1e-6) => a !== undefined && b !== undefined && Math.abs(a - b) <= eps;
const value = (label: string): number | undefined => { try { return evalFloat(parseLatex(labelLatex(label)), {}); } catch { return undefined; } };

function same(a: string, b: string): boolean {
  try {
    const [l, r] = [parseLatex(a), parseLatex(b)];
    const names = [...new Set([...variables(l), ...variables(r)])];
    if (!names.length) return near(evalFloat(l, {}), evalFloat(r, {}));
    return checkEquivalence(l, r, { domain: { variables: names.map((name) => ({ name, set: 'R' as const, role: 'unknown' as const })) }, samples: 20 }).relation === 'equivalent';
  } catch {
    return false;
  }
}

function tree(kids: readonly Branch[], total: number, counts: boolean, add: (m: string) => void): void {
  const ps = kids.map((k) => value(k.p));
  if (!near(ps.reduce<number>((s, p) => s + (p ?? NaN), 0), counts ? total : 1)) add(`Äste ergeben nicht ${counts ? total : 1}: ${kids.map((k) => k.p).join(' + ')}`);
  kids.forEach((k, i) => {
    const here = counts ? ps[i]! : total * ps[i]!;
    if (k.kids) tree(k.kids, here, counts, add);
    else if (k.end !== undefined && !counts && !near(value(k.end), here)) add(`Pfad ${k.label}: ${k.end} statt ${here}`);
  });
}

function check(d: Drawing, add: (m: string) => void): void {
  switch (d.kind) {
    case 'strips':
      for (const r of d.rows) {
        if (r.cells.some((c) => c.w <= 0)) add(`Streifen ${r.label}: leeres Stück`);
        const frac = /^(\d+)\/(\d+)$/.exec(r.label);
        const all = r.cells.reduce((s, c) => s + c.w, 0);
        const on = r.cells.filter((c) => c.tone !== 'off' && c.tone !== 'gap').reduce((s, c) => s + c.w, 0);
        if (frac && !near(on / all, Number(frac[1]) / Number(frac[2]))) add(`Streifen ${r.label} zeigt ${on / all}`);
        // Zahlen in den Stücken stehen im selben Verhältnis wie ihre Breiten
        const nums = r.cells.flatMap((c) => { const v = c.text ? value(c.text) : undefined; return v === undefined ? [] : [v / c.w]; });
        if (nums.some((q) => Math.abs(q / nums[0]! - 1) > 1e-6)) add(`Streifen ${r.label}: Zahlen passen nicht zu den Breiten`);
      }
      return;
    case 'area':
      d.cells.forEach((row, i) => {
        if (row.length !== d.cols.length) add('Fläche: Spaltenzahl');
        row.forEach(([text], k) => { if (d.check && text && !same(`(${labelLatex(d.rows[i]![0])})\\cdot(${labelLatex(d.cols[k]![0])})`, labelLatex(text))) add(`Fläche ${d.rows[i]![0]} · ${d.cols[k]![0]} ist nicht ${text}`); });
      });
      if (d.cells.length !== d.rows.length) add('Fläche: Zeilenzahl');
      return;
    case 'scale':
      for (const s of d.steps) if (s.left[0] * d.x + s.left[1] !== s.right[0] * d.x + s.right[1]) add(`Waage nicht im Gleichgewicht: ${s.left} | ${s.right}`);
      return;
    case 'line': {
      const inside = (v: number) => v >= d.from && v <= d.to;
      if (![...d.ticks.map((t) => t.at), ...(d.points ?? []).map((q) => q.at), ...(d.jumps ?? []).flatMap((j) => [j.from, j.to])].every(inside)) add('Zahlenstrahl: Punkt außerhalb');
      for (const q of d.points ?? []) { const v = q.label ? value(q.label) : undefined; if (v !== undefined && !near(v, q.at)) add(`Zahlenstrahl: ${q.label} steht bei ${q.at}`); }
      for (const j of d.jumps ?? []) if (/^[+−]\s?[\d,]+$/.test(j.label) && !near(value(j.label.replace(/^\+\s?/, '').replace('− ', '−')), j.to - j.from)) add(`Sprung ${j.label} geht von ${j.from} nach ${j.to}`);
      return;
    }
    case 'plot': {
      const fs = d.plot.curves.map((c) => { try { return { f: parseLatex(c.latex), v: c.variable ?? 'x' }; } catch { add(`Kurve nicht lesbar: ${c.latex}`); return undefined; } });
      const on = (x: number, y: number) => fs.some((c) => { if (!c) return false; const at = (t: number) => evalFloat(c.f, { [c.v]: t }); return near(at(x), y, 1e-3) || near(((at(x - 1e-5) ?? NaN) + (at(x + 1e-5) ?? NaN)) / 2, y, 1e-3); });
      // Punkte mit Hilfslinie (Abstand zur Geraden, Streckenzug) dürfen neben der Kurve liegen
      const tied = (q: { x: number; y: number }) => (d.plot.lines ?? []).some((l) => [l.from, l.to].some(([x, y]) => near(x, q.x) && near(y, q.y)));
      for (const q of d.plot.points ?? []) {
        const xy = q.label && /\((−?[\d,]+) \| (−?[\d,]+)\)/.exec(q.label);
        if (xy && !(near(value(xy[1]!), q.x) && near(value(xy[2]!), q.y))) add(`Punkt ${q.label} steht bei ${q.x} | ${q.y}`);
        if (q.x < d.plot.x[0] || q.x > d.plot.x[1] || q.y < d.plot.y[0] || q.y > d.plot.y[1]) add(`Punkt ${q.x} | ${q.y} außerhalb`);
        if (d.plot.curves.length && q.y !== 0 && !on(q.x, q.y) && !tied(q)) add(`Punkt ${q.x} | ${q.y} liegt auf keinem Graphen`);
        if (d.plot.curves.length && q.y === 0 && !q.foot && !on(q.x, 0)) add(`${q.x} ist keine Nullstelle`);
      }
      if (d.plot.bars) {
        const sums = new Map<string, number>();
        for (const b of d.plot.bars) sums.set(b.tone ?? 'main', (sums.get(b.tone ?? 'main') ?? 0) + b.h);
        if (d.plot.barSum) for (const s of sums.values()) if (Math.abs(s - 1) > 0.01) add(`Säulen ergeben ${s}`);
      }
      return;
    }
    case 'tree':
      return tree(d.kids, d.counts ? value(d.root)! : 1, !!d.counts, add);
    case 'grid':
      if (new Set(d.map.map((r) => r.length)).size !== 1) add('Raster: Zeilen verschieden lang');
      for (const [tone, text] of d.legend ?? []) {
        const n = /^(\d+)/.exec(text);
        const have = d.map.join('').split(tone === 'off' ? '.' : tone).length - 1;
        if (n && Number(n[1]) !== have) add(`Legende „${text}“, gezeichnet sind ${have}`);
      }
      return;
    case 'cells':
      if (new Set(d.rows.map((r) => r.cells.length)).size !== 1) add('Kästchen: Zeilen verschieden lang');
      return;
    case 'flow':
      if (d.go.length !== d.nodes.length - 1 || (d.back && d.back.length !== d.go.length)) add('Ablauf: Zahl der Pfeile');
      return;
    case 'circuit': {
      const p = value(d.p)! / 100;
      if (!near(value(d.series)! / 100, p * p) || !near(value(d.parallel)! / 100, 1 - (1 - p) ** 2)) add('Zuverlässigkeit falsch');
      return;
    }
    case 'circle':
    case 'venn':
    case 'decide':
      return;
  }
}

export function verifyPicture(p: Picture): string[] {
  const out: string[] = [];
  check(p.drawing, (m) => out.push(`Bild „${p.title}“: ${m}`));
  if (!/[.!?]$/.test(p.caption)) out.push(`Bild „${p.title}“: Satz darunter fehlt`);
  return out;
}
