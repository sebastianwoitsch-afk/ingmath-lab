/** Lohn der letzten Aufgabe; mit jeder richtigen in Folge funkeln die Münzen stärker. */
import { Coins } from './coins';

export function Sparkle({ pay, streak, calm }: { pay: number; streak: number; calm: boolean }) {
  const stars = Math.min(5, Math.max(0, streak - 1));
  return (
    <span className="relative inline-flex items-center gap-1.5 font-semibold text-text" data-testid="streak">
      {streak > 1 && <span className="font-normal text-muted">{streak} in Folge</span>}
      <span className="relative">
        <Coins n={pay} plus />
        {Array.from({ length: stars }, (_, i) => (
          <span key={`${streak}/${i}`} aria-hidden className={`absolute text-[10px] text-[#f5c451] ${calm ? '' : 'coin-star'}`} style={{ left: `${8 + i * 21}%`, top: i % 2 ? '-7px' : '10px', animationDelay: `${i * 90}ms` }}>
            ✦
          </span>
        ))}
      </span>
    </span>
  );
}
