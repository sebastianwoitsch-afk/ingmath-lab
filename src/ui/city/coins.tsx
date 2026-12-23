/** Münzbeträge einheitlich darstellen. */
const nf = new Intl.NumberFormat('de-DE');
export const fmt = (n: number): string => nf.format(Math.floor(n));

export function Coins({ n, plus = false, className = '' }: { n: number; plus?: boolean; className?: string }) {
  return (
    <span className={`whitespace-nowrap tabular-nums ${className}`}>
      <svg viewBox="0 0 16 16" className="mr-[0.25em] inline h-[1em] w-[1em] align-[-0.13em]" aria-hidden>
        <circle cx="8" cy="8" r="7" fill="#d99a1c" />
        <circle cx="8" cy="7.4" r="6.2" fill="#f5c451" />
        <path d="M5.4 5h5.2M6.6 5v5.4M9.6 5v4.4c0 .8.4 1.1 1 1" stroke="#8a5a08" strokeWidth="1.1" fill="none" strokeLinecap="round" />
      </svg>
      {plus && '+'}
      {fmt(n)}
      <span className="sr-only"> Münzen</span>
    </span>
  );
}
