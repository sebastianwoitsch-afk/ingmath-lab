/** Waage, Baum, Mengenkreise, Einheitskreis. */
import type { Branch, Drawing } from '@core/knowledge/picture/types';
import { Arrow, Box, INK, MUTED, Svg, T, TEXT, W } from './tone';

type Of<K extends Drawing['kind']> = Extract<Drawing, { kind: K }>;

/** Eine Waagschale: x-Päckchen blau, das lose Gewicht grau. */
function Pan({ cx, y, x, n }: { cx: number; y: number; x: number; n: number }) {
  const items = [...Array.from({ length: x }, () => 'x'), ...(n ? [String(n)] : [])];
  const s = 26;
  return (
    <g>
      {items.map((t, i) => {
        const at = cx - (items.length * s) / 2 + i * s;
        return (
          <g key={i}>
            <Box x={at + 1.5} y={y - s} w={s - 3} h={s - 2} tone={t === 'x' ? 'a' : 'c'} />
            <T x={at + s / 2} y={y - s / 2 - 1} bold>{t}</T>
          </g>
        );
      })}
      <path d={`M${cx - 56} ${y} h112 l-12 9 h-88 z`} fill="var(--c-surface2)" stroke={MUTED} />
    </g>
  );
}
export function ScaleView({ d, label }: { d: Of<'scale'>; label: string }) {
  const H = 78;
  const G = 24;
  return (
    <Svg h={d.steps.length * (H + G) - G} label={label}>
      {d.steps.map((s, i) => {
        const y = i * (H + G) + 36;
        return (
          <g key={i}>
            <Pan cx={86} y={y} x={s.left[0]} n={s.left[1]} />
            <Pan cx={W - 86} y={y} x={s.right[0]} n={s.right[1]} />
            <line x1={86} x2={W - 86} y1={y + 18} y2={y + 18} stroke={TEXT} strokeWidth={2.4} />
            <line x1={86} x2={86} y1={y + 9} y2={y + 18} stroke={TEXT} strokeWidth={2} />
            <line x1={W - 86} x2={W - 86} y1={y + 9} y2={y + 18} stroke={TEXT} strokeWidth={2} />
            <path d={`M${W / 2} ${y + 18} l-15 22 h30 z`} fill="var(--c-surface2)" stroke={TEXT} strokeWidth={1.4} />
            {s.then && <T x={W / 2} y={y + 54} fill={INK.a} bold>{s.then}</T>}
          </g>
        );
      })}
    </Svg>
  );
}

export function Tree({ d, label }: { d: Of<'tree'>; label: string }) {
  const leaves = (b: Branch): number => (b.kids ? b.kids.reduce((s, k) => s + leaves(k), 0) : 1);
  const ROW = 42;
  const total = d.kids.reduce((s, k) => s + leaves(k), 0);
  const X = [d.root ? 58 : 14, 138, 238];
  const parts: React.ReactNode[] = [];
  const draw = (kids: readonly Branch[], depth: number, top: number, py: number) => {
    let y = top;
    for (const k of kids) {
      const n = leaves(k);
      const cy = (y + n / 2) * ROW;
      const c = k.on ? INK.a : MUTED;
      const from = depth === 0 ? X[0]! : X[depth]! + 26;
      const to = X[depth + 1]! - 26;
      const key = `${depth}-${y}`;
      parts.push(
        <g key={key}>
          <line x1={from} y1={py} x2={to} y2={cy} stroke={c} strokeWidth={k.on ? 2.2 : 1.2} />
          <rect x={(from + to) / 2 - k.p.length * 3.4 - 2} y={(py + cy) / 2 - 8} width={k.p.length * 6.8 + 4} height={16} fill="var(--c-surface)" />
          <T x={(from + to) / 2} y={(py + cy) / 2} size={11.5} fill={k.on ? INK.a : TEXT} bold={!!k.on}>{k.p}</T>
          <Box x={X[depth + 1]! - 26} y={cy - 12} w={52} h={24} tone={k.on ? 'a' : 'off'} r={8} />
          <T x={X[depth + 1]!} y={cy} size={11.5}>{k.label}</T>
          {k.end !== undefined && <T x={X[depth + 1]! + 32} y={cy} anchor="start" size={12} bold={!!k.on} fill={k.on ? INK.a : MUTED}>{d.counts ? '' : k.end}</T>}
        </g>,
      );
      if (k.kids) draw(k.kids, depth + 1, y, cy);
      y += n;
    }
  };
  const cy = (total / 2) * ROW;
  draw(d.kids, 0, 0, cy);
  return (
    <Svg h={total * ROW} label={label}>
      {parts}
      {d.root ? (
        <g>
          <Box x={2} y={cy - 13} w={56} h={26} tone="off" r={8} />
          <T x={30} y={cy} bold>{d.root}</T>
        </g>
      ) : (
        <circle cx={14} cy={cy} r={4} fill={TEXT} />
      )}
    </Svg>
  );
}

export function Venn({ d, label }: { d: Of<'venn'>; label: string }) {
  return (
    <Svg h={176} label={label}>
      <rect x={8} y={1} width={W - 16} height={174} rx={8} fill="none" stroke={MUTED} />
      <circle cx={125} cy={96} r={60} fill={INK.a} fillOpacity={0.24} stroke={INK.a} strokeWidth={1.5} />
      <circle cx={195} cy={96} r={60} fill={INK.b} fillOpacity={0.24} stroke={INK.b} strokeWidth={1.5} />
      <T x={92} y={22} fill={INK.a} bold>{d.a}</T>
      <T x={228} y={22} fill={INK.b} bold>{d.b}</T>
      <T x={95} y={96} size={17} bold>{d.onlyA}</T>
      <T x={160} y={96} size={17} bold>{d.both}</T>
      <T x={225} y={96} size={17} bold>{d.onlyB}</T>
      <T x={286} y={158} size={15} fill={MUTED}>{d.none}</T>
    </Svg>
  );
}

export function Circle({ d, label }: { d: Of<'circle'>; label: string }) {
  const R = 86;
  const [cx, cy] = [W / 2, 104];
  const at = (deg: number, r = R): [number, number] => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
  return (
    <Svg h={208} label={label}>
      <line x1={cx - R - 18} x2={cx + R + 18} y1={cy} y2={cy} stroke={MUTED} />
      <line x1={cx} x2={cx} y1={cy - R - 14} y2={cy + R + 14} stroke={MUTED} />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={TEXT} strokeWidth={1.4} />
      {d.angles.map((a) => {
        const c = INK[a.tone ?? 'a'];
        const [x, y] = at(a.deg);
        const [lx, ly] = at(a.deg, R + 18);
        const [ax, ay] = at(a.deg, 24);
        return (
          <g key={a.deg}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke={c} strokeWidth={2} />
            {d.legs ? (
              <g>
                <line x1={x} y1={y} x2={x} y2={cy} stroke={INK.b} strokeWidth={3} />
                <line x1={cx} y1={cy} x2={x} y2={cy} stroke={INK.c} strokeWidth={3} />
                <path d={`M${cx + 24} ${cy} A24 24 0 0 0 ${ax} ${ay}`} fill="none" stroke={c} strokeWidth={1.4} />
                <T x={x - 5} y={(y + cy) / 2 + 14} anchor="end" fill={INK.b} bold>sin</T>
                <T x={(cx + x) / 2} y={cy + 12} fill={INK.c} bold>cos</T>
                <T x={(cx + x) / 2 - 10} y={(cy + y) / 2 - 6} fill={c} bold>1</T>
              </g>
            ) : (
              <line x1={x} y1={y} x2={x} y2={cy} stroke={c} strokeWidth={2} strokeDasharray="4 3" />
            )}
            <circle cx={x} cy={y} r={4.5} fill={c} />
            <T x={lx} y={ly} fill={c} bold>{a.label}</T>
          </g>
        );
      })}
    </Svg>
  );
}

export function Circuit({ d, label }: { d: Of<'circuit'>; label: string }) {
  const part = (x: number, y: number) => (
    <g>
      <Box x={x} y={y - 15} w={56} h={30} tone="a" />
      <T x={x + 28} y={y} bold>{d.p}</T>
    </g>
  );
  const wire = (p: string) => <path d={p} fill="none" stroke={MUTED} strokeWidth={1.5} />;
  return (
    <Svg h={176} label={label}>
      <T x={2} y={9} anchor="start" fill={MUTED}>Kette</T>
      {wire('M10 42 H46 M102 42 H130 M186 42 H216')}
      {part(46, 42)}
      {part(130, 42)}
      <Arrow x1={210} y1={42} x2={232} y2={42} />
      <T x={272} y={42} size={16} bold>{d.series}</T>
      <T x={2} y={86} anchor="start" fill={MUTED}>Reserve</T>
      {wire('M10 130 H52 V108 H88 M52 130 V152 H88 M144 108 H180 V152 H144 M180 130 H216')}
      {part(88, 108)}
      {part(88, 152)}
      <Arrow x1={210} y1={130} x2={232} y2={130} />
      <T x={272} y={130} size={16} bold>{d.parallel}</T>
    </Svg>
  );
}
