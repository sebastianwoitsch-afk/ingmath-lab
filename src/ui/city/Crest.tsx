/** Banner am Wahrzeichen und Denkmal der fünf Riesen. */
import { creatureById } from '@core/city';
import { CreatureGroup } from './CreatureArt';

const METAL = { bronze: ['#c07a3e', '#7a4518', '#f0c090'], silver: ['#c4ccd6', '#66717e', '#ffffff'] } as const;

/** Mast mit Banner; Fußpunkt bei (0, 20). */
export function Banner({ level }: { level: keyof typeof METAL }) {
  const [fill, edge, light] = METAL[level];
  return (
    <g strokeLinejoin="round">
      <path d="M0 20V-16" stroke="#6b5a45" strokeWidth={1.8} strokeLinecap="round" />
      <circle cy={-17} r={2} fill={fill} stroke={edge} strokeWidth={0.7} />
      <path d="M0.6 -14H15V4L7.8 -0.5L0.6 4Z" fill={fill} stroke={edge} strokeWidth={1} />
      <path d="M4.2 -11H11.4V-6.5Q11.4 -3.4 7.8 -2.2Q4.2 -3.4 4.2 -6.5Z" fill={light} stroke={edge} strokeWidth={0.7} />
      <path d="M7.8 -9.8V-4.4M5.6 -7.4H10" stroke={edge} strokeWidth={0.9} />
    </g>
  );
}

/** Steinsockel mit dem Nullenschlucker, in Gold. */
export function GiantMonument() {
  return (
    <g data-testid="giant-monument">
      <path d="M-20 14L0 24L20 14V4L0 14L-20 4Z M-20 4L0 -6L20 4L0 14Z" fill="#c9ced4" stroke="#6b7580" strokeWidth={1} />
      <text x={-10} y={15} fontSize={6} fontWeight={700} fill="#4a535d" transform="rotate(26 -10 15)">
        5 von 5
      </text>
      <g transform="translate(0 -18) scale(0.85)" style={{ filter: 'sepia(1) saturate(2.4) hue-rotate(-8deg)' }}>
        <CreatureGroup c={creatureById('gr/zero-lost')!} />
      </g>
    </g>
  );
}
