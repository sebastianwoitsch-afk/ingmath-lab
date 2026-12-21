/** Balkendiagramm einer Binomialverteilung B(n; p) mit markiertem Erwartungswert μ = n·p. */
const W = 320;
const H = 120;

function pmf(n: number, p: number): number[] {
  const out: number[] = [];
  let c = 1;
  for (let k = 0; k <= n; k++) {
    if (k > 0) c = (c * (n - k + 1)) / k;
    out.push(c * p ** k * (1 - p) ** (n - k));
  }
  return out;
}

export function BinomialBars({ n, p }: { n: number; p: number }) {
  const ps = pmf(n, p);
  const max = Math.max(...ps);
  const bw = (W - 24) / (n + 1);
  const mu = n * p;
  const x = (k: number) => 12 + k * bw;
  const label = Math.max(1, Math.ceil((n + 1) / 10));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Binomialverteilung mit n = ${n} und p = ${p}, Erwartungswert ${mu}`}>
      {ps.map((v, k) => {
        const h = (v / max) * (H - 34);
        return (
          <g key={k}>
            <rect x={x(k) + 1} y={H - 18 - h} width={Math.max(1, bw - 2)} height={h} fill="var(--c-accent)" opacity={0.75} />
            {k % label === 0 && (
              <text x={x(k) + bw / 2} y={H - 5} textAnchor="middle" fontSize={9} fill="var(--c-muted)">
                {k}
              </text>
            )}
          </g>
        );
      })}
      <line x1={x(mu) + bw / 2} y1={8} x2={x(mu) + bw / 2} y2={H - 18} stroke="var(--c-warn)" strokeDasharray="4 3" />
      <text x={x(mu) + bw / 2} y={8} textAnchor="middle" fontSize={10} fill="var(--c-warn)">
        μ = {Number.isInteger(mu) ? mu : mu.toFixed(1).replace('.', ',')}
      </text>
    </svg>
  );
}
