/** Handelsschiff und Riesenrad für die Karte, Mittelpunkt an der Wasserlinie bzw. am Boden. */
export const Boat = () => (
  <g>
    <path d="M-15 -3H15L10.5 4H-11Z" fill="#8a5630" stroke="#4a2c14" strokeWidth={0.7} strokeLinejoin="round" />
    <path d="M-13.6 -0.6H13.4" stroke="#e6c86a" strokeWidth={0.8} />
    <path d="M0 -3V-25" stroke="#5a3a1c" strokeWidth={1.1} />
    <path d="M1 -23Q11 -17 10 -6H1Z" fill="#fff6e4" stroke="#b9a77c" strokeWidth={0.5} />
    <path d="M-1 -20Q-9 -15 -9 -6H-1Z" fill="#f0dcb4" stroke="#b9a77c" strokeWidth={0.5} />
    <path d="M4 -13.4H7.4M4 -11.4H7.4" stroke="#d0483f" strokeWidth={1} />
    <path d="M0 -25L6 -23.4L0 -21.8Z" fill="#d0483f" />
    <path d="M-10 -3V-6H-6V-3ZM5 -3V-5.4H9V-3Z" fill="#c99257" stroke="#6b4630" strokeWidth={0.4} />
  </g>
);

export const FerrisWheel = ({ calm }: { calm: boolean }) => {
  const at = Array.from({ length: 8 }, (_, i) => [Math.cos((i * Math.PI) / 4) * 12, Math.sin((i * Math.PI) / 4) * 12] as const);
  const colors = ['#e0556b', '#f5c451', '#38bdf8', '#a3e635'];
  return (
    <g>
      <ellipse cy={1} rx={12} ry={3.4} fill="#000" opacity={0.12} />
      <path d="M0 -17L-7 1M0 -17L7 1" stroke="#6b5a45" strokeWidth={1.6} strokeLinecap="round" />
      <g transform="translate(0 -17)">
        <g className={calm ? '' : 'city-wheel'}>
          <circle r={12} fill="none" stroke="#f3e3bf" strokeWidth={1.4} />
          {at.map(([x, y], i) => (
            <g key={i}>
              <path d={`M0 0L${x} ${y}`} stroke="#f3e3bf" strokeWidth={0.8} />
              <circle cx={x} cy={y} r={2.5} fill={colors[i % 4]} stroke="#ffffff" strokeWidth={0.5} />
            </g>
          ))}
          <circle r={2} fill="#d99a1c" />
        </g>
      </g>
      <path d="M12 1V-6L17 -10L22 -6V1Z" fill="#e0556b" />
      <path d="M15 1V-7.6M19 1V-7.6" stroke="#ffffff" strokeWidth={1.4} />
    </g>
  );
};
