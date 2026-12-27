import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-line bg-surface p-4 ${className}`}>{children}</div>;
}

type Tone = 'primary' | 'ghost' | 'quiet' | 'danger';
const TONE: Record<Tone, string> = {
  primary: 'bg-accent text-accent-ink font-semibold',
  ghost: 'border border-line bg-surface text-text',
  quiet: 'bg-transparent text-accent',
  danger: 'border border-bad/50 bg-bad/10 text-bad',
};

export function Button({ tone = 'primary', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone }) {
  return (
    <button
      type="button"
      {...rest}
      className={`min-h-11 rounded-xl px-4 py-2.5 text-[15px] transition active:scale-[0.98] disabled:opacity-40 ${TONE[tone]} ${className}`}
    />
  );
}

/** `wrap`: langer Text darf umbrechen statt aus der Karte zu laufen. */
export function Chip({ children, tone = 'muted', wrap = false }: { children: ReactNode; wrap?: boolean; tone?: 'muted' | 'ok' | 'bad' | 'warn' | 'accent' | 'violet' }) {
  const map = {
    muted: 'border-line text-muted',
    ok: 'border-ok/40 text-ok',
    bad: 'border-bad/40 text-bad',
    warn: 'border-warn/40 text-warn',
    accent: 'border-accent/40 text-accent',
    violet: 'border-violet/40 text-violet',
  } as const;
  return <span className={`inline-flex items-center gap-1 ${wrap ? 'rounded-2xl text-left' : 'shrink-0 whitespace-nowrap rounded-full'} border px-2.5 py-0.5 text-xs font-medium ${map[tone]}`}>{children}</span>;
}

export function Bar({ value, tone = 'accent' }: { value: number; tone?: 'accent' | 'ok' | 'warn' | 'bad' }) {
  const color = { accent: 'bg-accent', ok: 'bg-ok', warn: 'bg-warn', bad: 'bg-bad' }[tone];
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface2">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }} />
    </div>
  );
}

export const rTone = (r: number): 'ok' | 'warn' | 'bad' => (r >= 0.85 ? 'ok' : r >= 0.6 ? 'warn' : 'bad');

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-2 mt-5 flex items-baseline justify-between px-1">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">{children}</h2>
      {aside}
    </div>
  );
}
