/** Kurze Szenen mit Balduin, Mira und Frau Null; immer überspringbar. */
import { SPEAKERS, type Scene, type Speaker } from '@core/city';
import { useState } from 'react';
import { useBackLayer } from '../nav/backstack';
import { Button } from '../primitives';

/** Schlichte Porträts: Bauhelm, Brille und Dutt, Null-Ohrringe. */
export function Portrait({ who }: { who: Speaker }) {
  if (who === 'story')
    return (
      <svg viewBox="0 0 64 64" className="h-20 w-20" aria-hidden>
        <circle cx="32" cy="32" r="31" fill="#4b6b80" />
        <path d="M12 46V30l9-6v22M23 46V18l10-6 10 6v28M45 46V28l8 5v13" fill="#dfe8ee" />
        <ellipse cx="22" cy="46" rx="20" ry="7" fill="#f4f7fa" opacity=".9" />
        <ellipse cx="44" cy="49" rx="19" ry="7" fill="#e3e9ef" opacity=".9" />
      </svg>
    );
  const skin = { balduin: '#e0a77d', mira: '#c98d63', null: '#f0c9a8' }[who];
  const back = { balduin: '#d99a4c', mira: '#2f9c95', null: '#7a5bb0' }[who];
  return (
    <svg viewBox="0 0 64 64" className="h-20 w-20" aria-hidden>
      <circle cx="32" cy="32" r="31" fill={back} />
      {who === 'mira' && <circle cx="32" cy="12" r="7" fill="#3b2a22" />}
      {who === 'null' && <path d="M15 34c0-16 7-23 17-23s17 7 17 23v7H15z" fill="#d9dde2" />}
      {who === 'mira' && <path d="M15 34c0-14 7-20 17-20s17 6 17 20z" fill="#3b2a22" />}
      <path d="M12 63c1-12 9-17 20-17s19 5 20 17z" fill={{ balduin: '#3f6f9c', mira: '#7c3f58', null: '#2b2f38' }[who]} />
      <rect x="27" y="40" width="10" height="9" fill={skin} />
      <ellipse cx="32" cy="32" rx="13" ry="14.5" fill={skin} />
      <circle cx="27" cy="31" r="1.7" fill="#2b2320" />
      <circle cx="37" cy="31" r="1.7" fill="#2b2320" />
      {who === 'balduin' && (
        <>
          <path d="M17 26c0-10 6-15 15-15s15 5 15 15z" fill="#f5c451" />
          <rect x="14" y="24.5" width="36" height="4" rx="2" fill="#d99a1c" />
          <path d="M24 38c3-2 5-1 8 0 3-1 5-2 8 0-2 4-5 3-8 2-3 1-6 2-8-2z" fill="#6b4630" />
        </>
      )}
      {who === 'mira' && (
        <>
          <circle cx="27" cy="31" r="4.4" fill="none" stroke="#f3e3bf" strokeWidth="1.5" />
          <circle cx="37" cy="31" r="4.4" fill="none" stroke="#f3e3bf" strokeWidth="1.5" />
          <path d="M31.4 31h1.2" stroke="#f3e3bf" strokeWidth="1.5" />
          <path d="M28 39c2.5 2 5.5 2 8 0" stroke="#7a3f34" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </>
      )}
      {who === 'null' && (
        <>
          <path d="M19 27c2-9 8-11 13-11s11 2 13 11c-6-5-20-5-26 0z" fill="#d9dde2" />
          <path d="M24 27.4l5 1M40 27.4l-5 1" stroke="#6b6f78" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M28.5 40h7" stroke="#7a3f34" strokeWidth="1.6" strokeLinecap="round" />
          <ellipse cx="18.6" cy="40" rx="1.8" ry="2.6" fill="none" stroke="#f5c451" strokeWidth="1.3" />
          <ellipse cx="45.4" cy="40" rx="1.8" ry="2.6" fill="none" stroke="#f5c451" strokeWidth="1.3" />
        </>
      )}
    </svg>
  );
}

export function SceneView({ scene, town, onDone }: { scene: Scene; town: string; onDone: () => void }) {
  const [i, setI] = useState(0);
  useBackLayer(true, onDone);
  const line = scene.lines[i]!;
  const last = i === scene.lines.length - 1;
  const s = SPEAKERS[line.who];
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/60" role="dialog" aria-modal="true" aria-label="Szene" data-testid="scene">
      <div className="anim-pop safe-bottom w-full max-w-xl rounded-t-3xl border-t border-line bg-surface p-4" key={i}>
        <div className="flex items-start gap-3">
          <Portrait who={line.who} />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold">{line.who === 'story' ? town : s.name}</div>
            {s.role && <div className="text-xs text-muted">{s.role}</div>}
            <p className="mt-1.5 text-[15px] leading-relaxed">{line.text.replace('{stadt}', town)}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {last ? <span /> : (
            <Button tone="quiet" onClick={onDone}>
              Überspringen
            </Button>
          )}
          <Button onClick={() => (last ? onDone() : setI(i + 1))}>{last ? 'Alles klar' : 'Weiter'}</Button>
        </div>
      </div>
    </div>
  );
}
