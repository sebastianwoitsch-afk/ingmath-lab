/** Kleine Figuren zu den vollen Museumssets, Füße im Ursprung. */
import { SETS } from '@core/city';

const HAT: Readonly<Record<string, React.ReactNode>> = {
  ancient: <path d="M-3.4 -17.5Q0 -21 3.4 -17.5L3.6 -14H2.4V-16.4H-2.4V-14H-3.6Z" fill="#2b2320" />,
  proof: <path d="M-3.4 -16.6A3.6 3.6 0 0 1 3.4 -16.6" fill="none" stroke="#5f8550" strokeWidth={1.4} />,
  travel: <path d="M-3.8 -15.6Q-3.4 -20.6 0 -20.4Q3.4 -20.6 3.8 -15.6L4.6 -10H2.6L2.8 -15.4Q0 -17.4 -2.8 -15.4L-2.6 -10H-4.6Z" fill="#f3e3bf" />,
  tools: <path d="M-4.4 -16.6H4.4V-18H2.8V-21.4H-2.8V-18H-4.4Z" fill="#3b2a40" />,
  equations: <path d="M-3.6 -15Q-4 -19.6 0 -19.8Q4 -19.6 3.6 -15L2.6 -16.6H-2.6ZM-1.4 -19.4a1.6 1.6 0 1 1 2.8 0" fill="#8a4a24" />,
  chance: <path d="M-4.6 -16.8Q0 -18.4 4.6 -16.8L3 -20.6Q0 -22 -3 -20.6Z" fill="#c0392b" />,
  logs: <path d="M-4.2 -16.4H4.2L3.4 -18.8H-3.4ZM-3.6 -16.4Q0 -15.4 3.6 -16.4" fill="#ffffff" stroke="#24405c" strokeWidth={0.7} />,
  machines: <path d="M-3.8 -16.4A3.8 3.8 0 0 1 3.8 -16.4H5.6V-15.4H-3.8Z" fill="#33404d" />,
};
const TOOL: Readonly<Record<string, React.ReactNode>> = {
  ancient: <rect x={2.4} y={-9.4} width={4} height={4.6} rx={0.8} fill="#d8ae74" stroke="#7d5430" strokeWidth={0.5} />,
  proof: <path d="M5 -11L3.4 -3.4M5 -11L6.8 -3.4M4 -6.4H6.2" stroke="#6b7580" strokeWidth={0.9} fill="none" />,
  travel: <path d="M5.2 -13V0M5.2 -13a1.6 1.6 0 1 1 1.8 1.4" stroke="#7d5430" strokeWidth={1.1} fill="none" />,
  tools: <path d="M2.6 -9.4H7V-5H2.6ZM2.6 -7.9H7M2.6 -6.4H7M4 -9.4V-5M5.6 -9.4V-5" fill="#f3e3bf" stroke="#7d5430" strokeWidth={0.6} />,
  equations: <path d="M5 -11V-4M2.6 -9.8H7.4M2.6 -9.8L1.8 -7.4H3.4ZM7.4 -9.8L6.6 -7.4H8.2Z" stroke="#b98a1c" strokeWidth={0.8} fill="#f5c451" />,
  chance: <path d="M2.8 -9H7V-5H2.8Z" fill="#ffffff" stroke="#2b2320" strokeWidth={0.5} />,
  logs: <path d="M3 -8.4L7.6 -10.4" stroke="#d99a1c" strokeWidth={1.8} strokeLinecap="round" />,
  machines: <path d="M3.4 -4L6.6 -9.4M5.6 -10.2l2.2 1.2" stroke="#9aa6b0" strokeWidth={1.4} strokeLinecap="round" />,
};

export function Figure({ id }: { id: string }) {
  const s = SETS.find((x) => x.id === id);
  if (!s) return null;
  return (
    <g>
      <ellipse cx={0} cy={0} rx={5} ry={2} fill="#000" opacity={0.2} />
      <path d="M-2 0V-4M2 0V-4" stroke="#33302d" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M-4.4 -2.6L-3 -11.6Q0 -13.4 3 -11.6L4.4 -2.6Q0 -1.4 -4.4 -2.6Z" fill={s.coat} stroke="#1f1a16" strokeOpacity={0.35} strokeWidth={0.5} />
      <circle cx={0} cy={-15} r={3.2} fill="#e6b48a" />
      {HAT[id]}
      <circle cx={-1.1} cy={-14.8} r={0.45} fill="#2b2320" />
      <circle cx={1.1} cy={-14.8} r={0.45} fill="#2b2320" />
      {TOOL[id]}
    </g>
  );
}
