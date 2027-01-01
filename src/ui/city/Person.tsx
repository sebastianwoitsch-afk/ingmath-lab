/** Bewohner als kleine Figur, Füße im Ursprung. Aussehen folgt fest aus dem Namen. */
import { hash } from '@core/city';

const COATS = ['#b8506a', '#3f6f9c', '#4f8f4a', '#c98a4b', '#7a5bb0', '#2f9c95', '#d0703f', '#5d6b75', '#a8783a'];
const SKIN = ['#e6b48a', '#c98d63', '#f0c9a8', '#a8714a'];
const HAIR = ['#3b2a22', '#8a4a24', '#d9b45a', '#6b6f78', '#1f1a16'];
/** Kopfbedeckung und Werkzeug passen zum Beruf. */
const LOOK: Readonly<Record<string, readonly [hat: string, tool: string]>> = {
  'st-otto': ['cap', 'sign'],
  'st-ida': ['scarf', 'jug'],
  'st-kurt': ['bald', 'scale'],
  'eq-lotte': ['bun', 'lamp'],
  'eq-emil': ['cap', 'lamp'],
  'eq-tilda': ['helmet', 'rope'],
  'fn-bruno': ['straw', 'whip'],
  'fn-wanda': ['cap', 'scope'],
  'fn-paul': ['helmet', 'flag'],
  'fr-greta': ['scarf', 'saw'],
  'fr-hugo': ['bald', 'clock'],
  'fr-elsa': ['bun', 'paper'],
  'pr-fritz': ['cap', 'sack'],
  'pr-rosa': ['straw', 'plant'],
  'pr-albert': ['helmet', 'wrench'],
  'ns-nele': ['short', 'lamp'],
  'ns-anton': ['cap', 'paper'],
  'ns-mara': ['bun', 'letter'],
  'gr-karl': ['cap', 'lamp'],
  'gr-berta': ['scarf', 'scale'],
  'gr-theo': ['helmet', 'paper'],
  'df-gustl': ['cap', 'rope'],
  'df-tessa': ['helmet', 'wrench'],
  'df-konrad': ['cap', 'lamp'],
  'it-ines': ['bun', 'jug'],
  'it-stanis': ['cap', 'saw'],
  'it-cora': ['scarf', 'flag'],
  'dg-flora': ['straw', 'plant'],
  'dg-theodor': ['bald', 'jug'],
  'dg-wilma': ['scarf', 'sack'],
  'cx-irma': ['short', 'paper'],
  'cx-pit': ['cap', 'clock'],
  'cx-mona': ['straw', 'flag'],
  'nu-ludwig': ['bald', 'lamp'],
  'nu-carla': ['bun', 'saw'],
  'nu-rolf': ['cap', 'rope'],
  'vg-hilde': ['helmet', 'flag'],
  'vg-egon': ['cap', 'rope'],
  'vg-vera': ['scarf', 'wrench'],
  'mx-lene': ['bun', 'sack'],
  'mx-kilian': ['short', 'paper'],
  'mx-ruth': ['scarf', 'rope'],
  'sq-hanna': ['straw', 'jug'],
  'sq-zeno': ['short', 'flag'],
  'sq-sigrid': ['bun', 'lamp'],
};

function Hat({ kind, hair, coat }: { kind: string; hair: string; coat: string }) {
  const cut = <path d="M-3.4 -14.4Q-4 -18.8 0 -18.8Q4 -18.8 3.4 -14.4L2.6 -16.6Q0 -17.6 -2.6 -16.6Z" fill={hair} />;
  switch (kind) {
    case 'bun':
      return <g>{cut}<circle cx={0} cy={-19.6} r={1.8} fill={hair} /></g>;
    case 'cap':
      return <g>{cut}<path d="M-3.6 -16.6Q-3 -20 0 -20Q3 -20 3.6 -16.6H5.4V-15.8H-3.6Z" fill={coat} stroke="#1f1a16" strokeOpacity={0.4} strokeWidth={0.4} /></g>;
    case 'straw':
      return <g>{cut}<path d="M-6 -16.4H6L3 -17.4Q2.6 -20.4 0 -20.4Q-2.6 -20.4 -3 -17.4Z" fill="#e6c86a" stroke="#8a6a1c" strokeWidth={0.4} /></g>;
    case 'scarf':
      return <path d="M-3.6 -14Q-4.2 -19.4 0 -19.4Q4.2 -19.4 3.6 -14L4.2 -11.6L2.4 -13Q0 -17.6 -3.6 -14Z" fill="#d0483f" />;
    case 'helmet':
      return <path d="M-4.4 -16.2H4.4V-17H3.6Q3.2 -20.6 0 -20.6Q-3.2 -20.6 -3.6 -17H-4.4Z" fill="#f5c451" stroke="#8a5a08" strokeWidth={0.4} />;
    case 'bald':
      return <path d="M-3.5 -14Q-4 -16 -3 -17L-2.6 -14.6ZM3.5 -14Q4 -16 3 -17L2.6 -14.6ZM-2.4 -13.2Q0 -10.6 2.4 -13.2Q0 -12 -2.4 -13.2Z" fill={hair} />;
    default:
      return cut;
  }
}

function Tool({ kind }: { kind: string }) {
  switch (kind) {
    case 'lamp':
      return <g><circle cx={5.8} cy={-6} r={3.2} fill="#ffe08a" opacity={0.45} /><path d="M4.6 -8H7V-4.4H4.6ZM5.8 -8V-9.6" fill="#ffe08a" stroke="#3d3a3a" strokeWidth={0.6} /></g>;
    case 'sign':
      return <g><path d="M5.6 -1V-10" stroke="#7d5430" strokeWidth={1} /><rect x={2.8} y={-13.4} width={5.8} height={3.8} fill="#f3e3bf" stroke="#7d5430" strokeWidth={0.5} /><path d="M4 -12H7.4M4 -10.8H6.4" stroke="#7d5430" strokeWidth={0.5} /></g>;
    case 'jug':
      return <g><path d="M3.4 -8H7.2L6.6 -6.8Q8 -5 6.8 -3.4H3.8Q2.6 -5 4 -6.8Z" fill="#b8683a" stroke="#6b3a1c" strokeWidth={0.4} /><circle cx={5.3} cy={-8.6} r={0.9} fill="#d0305a" /></g>;
    case 'scale':
      return <path d="M5.4 -11V-3M2.8 -9.6H8M2.8 -9.6L2 -7.2H3.6ZM8 -9.6L7.2 -7.2H8.8Z" stroke="#b98a1c" strokeWidth={0.7} fill="#f5c451" />;
    case 'rope':
      return <g fill="none" stroke="#c9a45a" strokeWidth={0.9}><circle cx={5.6} cy={-6} r={2.4} /><circle cx={5.6} cy={-6} r={1.2} /></g>;
    case 'whip':
      return <path d="M4 -5L8 -13Q10 -12 9 -9" fill="none" stroke="#7d5430" strokeWidth={0.7} />;
    case 'scope':
      return <path d="M3 -8.4L8 -10.6" stroke="#d99a1c" strokeWidth={1.7} strokeLinecap="round" />;
    case 'flag':
      return <g><path d="M5.4 -1V-13" stroke="#6b5a45" strokeWidth={0.8} /><path d="M5.4 -13L9.4 -11.6L5.4 -10.2Z" fill="#d0483f" /></g>;
    case 'saw':
      return <path d="M3 -7L8.6 -9.2L8.8 -6.8L3.6 -5.6Z" fill="#c9d6de" stroke="#5d6b75" strokeWidth={0.4} />;
    case 'clock':
      return <g><circle cx={5.6} cy={-6} r={2.4} fill="#fff6e4" stroke="#b98a1c" strokeWidth={0.8} /><path d="M5.6 -7.6V-6L6.8 -5.4" fill="none" stroke="#2b2320" strokeWidth={0.5} /></g>;
    case 'paper':
      return <g><rect x={3.4} y={-9} width={4} height={5.4} fill="#ffffff" stroke="#8b8478" strokeWidth={0.4} /><path d="M4.2 -7.6H6.6M4.2 -6.4H6.6M4.2 -5.2H5.8" stroke="#8b8478" strokeWidth={0.4} /></g>;
    case 'sack':
      return <path d="M3.4 -3Q2.8 -8 5 -8.4L4.6 -9.6H6.8L6.4 -8.4Q8.6 -8 8 -3Z" fill="#efe5cf" stroke="#8a7a5a" strokeWidth={0.4} />;
    case 'plant':
      return <g><path d="M4 -5.4H7.4L6.9 -2.6H4.5Z" fill="#b8683a" /><path d="M5.7 -5.4V-9M5.7 -7.4Q3.6 -8 3.8 -9.6Q5.6 -9.4 5.7 -7.4Q7.8 -8.4 7.6 -10Q5.8 -9.8 5.7 -7.4" fill="#4f8f4a" stroke="#4f8f4a" strokeWidth={0.6} /></g>;
    case 'wrench':
      return <path d="M4 -3.6L6.8 -9M5.8 -10.2l2.4 1.2" stroke="#9aa6b0" strokeWidth={1.3} strokeLinecap="round" />;
    default:
      return <path d="M3 -8.4H8.6V-4.6H3ZM3 -8.4L5.8 -6.2L8.6 -8.4" fill="#ffffff" stroke="#8b8478" strokeWidth={0.5} />;
  }
}

export function Person({ id }: { id: string }) {
  const h = hash(id);
  const [hat, tool] = LOOK[id] ?? ['short', 'letter'];
  const coat = COATS[h % COATS.length]!;
  return (
    <g>
      <ellipse rx={5} ry={2} fill="#000" opacity={0.2} />
      <path d="M-2 0V-4M2 0V-4" stroke="#33302d" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M-4.4 -2.6L-3 -11.6Q0 -13.4 3 -11.6L4.4 -2.6Q0 -1.4 -4.4 -2.6Z" fill={coat} stroke="#1f1a16" strokeOpacity={0.35} strokeWidth={0.5} />
      <circle cy={-15} r={3.2} fill={SKIN[(h >>> 8) % SKIN.length]} />
      <Hat kind={hat} hair={HAIR[(h >>> 16) % HAIR.length]!} coat={coat} />
      <circle cx={-1.1} cy={-14.8} r={0.45} fill="#2b2320" />
      <circle cx={1.1} cy={-14.8} r={0.45} fill="#2b2320" />
      <Tool kind={tool} />
    </g>
  );
}

export const PersonArt = ({ id, className = '', dim = false }: { id: string; className?: string; dim?: boolean }) => (
  <svg viewBox="-11 -23 22 26" className={`${className} ${dim ? 'opacity-30 grayscale' : ''}`} aria-hidden>
    <Person id={id} />
  </svg>
);
