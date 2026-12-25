/**
 * Einführung beim ersten Start und unter Mehr → „Einführung ansehen“: ein Rundgang durch alle
 * Bereiche der App (Inhalt in tour.ts). Wischbar, mit Fortschritt, Kapitelübersicht und
 * jederzeit überspringbar.
 */
import { useState } from 'react';
import { useApp } from '../../app/context';
import { useAutosave } from '../../app/autosave-context';
import { registry } from '../../app/registry';
import { fileTargetSupported, pickExistingFile } from '../../app/services/file-target';
import { MathStatic, RichText } from '../math/MathStatic';
import { useBackLayer } from '../nav/backstack';
import { SwipeArea } from '../nav/swipe';
import { Button } from '../primitives';
import { PictureView } from '../pictures/PictureView';
import { TOUR, type TourDemo } from './tour';
import { tourPicture } from './tour-picture';

const MARK_CLASS: Record<string, string> = { '✓': 'text-ok', '⚠': 'text-warn', '✗': 'text-bad', '': '' };

function Demo({ demo }: { demo: TourDemo }) {
  if (demo.kind === 'chips') {
    return (
      <div className="flex flex-wrap gap-2">
        {demo.chips.map((c) => (
          <span key={c} className="rounded-full border border-line bg-surface px-3 py-1.5 text-sm">
            {c}
          </span>
        ))}
      </div>
    );
  }
  if (demo.kind === 'picture') {
    const picture = tourPicture(demo.sheet, demo.title);
    return picture ? <PictureView picture={picture} /> : null;
  }
  if (demo.kind === 'modules') {
    const mods = registry.modules();
    const total = mods.reduce((n, m) => n + m.skills.length, 0);
    return (
      <div className="rounded-2xl border border-line bg-surface p-3 text-sm" data-testid="tour-modules">
        {mods.map((m) => (
          <div key={m.manifest.id} className="flex justify-between gap-2 border-b border-line py-1 last:border-0">
            <span>{m.manifest.title}</span>
            <span className="text-muted">{m.skills.length} Skills</span>
          </div>
        ))}
        <div className="flex justify-between pt-1.5 font-semibold">
          <span>Zusammen</span>
          <span>{total} Skills</span>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-2 rounded-2xl border border-line bg-surface p-4">
      {demo.lines.map(([mark, latex], k) => (
        <div key={k} className="flex items-center gap-2">
          <span className={`w-4 ${MARK_CLASS[mark] ?? ''}`}>{mark}</span>
          <MathStatic latex={latex} className="text-xl" />
        </div>
      ))}
      {demo.note && <RichText text={demo.note} className="block border-t border-line pt-2 text-sm text-muted" />}
    </div>
  );
}

export function Onboarding({ onDone, onDocs }: { onDone?: () => void; onDocs?: () => void }) {
  const { settings, saveSettings, store, states, reload } = useApp();
  const { ctl } = useAutosave();
  const [i, setI] = useState(0);
  const [toc, setToc] = useState(false);
  const [restoreMsg, setRestoreMsg] = useState<string>();
  const canRestore = !!ctl && !!store && fileTargetSupported() && states.size === 0;
  /** Vorhandene Sicherungsdatei wählen, Stand übernehmen und als Ziel der automatischen Sicherung festlegen. */
  const restoreFromFile = async () => {
    if (!ctl || !store) return;
    const t = await pickExistingFile();
    if (!t) return;
    const r = await ctl.adopt(t);
    if (r.kind === 'invalid') return setRestoreMsg(`Keine gültige Sicherung: ${r.detail}`);
    if (r.kind === 'empty') return setRestoreMsg(`„${t.name}“ ist leer – die App sichert ab jetzt dort hinein.`);
    await ctl.resolveAdopt('replace');
    const s = await store.settings();
    if (s.onboardedAt === undefined) await store.putSettings({ ...s, onboardedAt: Date.now() });
    await reload();
    onDone?.();
  };
  const finish = () => {
    if (settings.onboardedAt === undefined) void saveSettings({ ...settings, onboardedAt: Date.now() });
    onDone?.();
  };
  useBackLayer(true, () => (toc ? setToc(false) : finish()));
  const s = TOUR[i]!;
  const last = i === TOUR.length - 1;
  const go = (k: number) => {
    setI(Math.max(0, Math.min(TOUR.length - 1, k)));
    setToc(false);
  };
  return (
    <div className="fixed inset-0 z-50 mx-auto flex max-w-xl flex-col bg-bg" role="dialog" aria-label="Einführung" data-testid="onboarding">
      <div className="h-1 bg-line">
        <div className="h-1 bg-accent transition-all" style={{ width: `${((i + 1) / TOUR.length) * 100}%` }} />
      </div>
      <SwipeArea className="flex min-h-0 flex-1 flex-col px-6 pt-[max(env(safe-area-inset-top),12px)]">
        <div className="flex items-center justify-between">
          <button type="button" className="min-h-11 px-1 text-sm text-accent" onClick={() => setToc((t) => !t)} aria-expanded={toc} data-testid="tour-toc">
            {toc ? '✕ Schließen' : `☰ ${i + 1} von ${TOUR.length}`}
          </button>
          <button type="button" className="min-h-11 px-2 text-sm text-muted" onClick={finish}>
            Überspringen
          </button>
        </div>

        {toc ? (
          <nav className="min-h-0 flex-1 overflow-y-auto pb-4" aria-label="Themen der Einführung">
            <ol className="space-y-1">
              {TOUR.map((t, k) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => go(k)}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left ${k === i ? 'bg-surface2 font-semibold' : 'active:bg-surface2'}`}
                  >
                    <span className="w-6 text-center">{t.icon}</span>
                    <span>{t.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto pb-2" key={s.id}>
            <div className="flex min-h-full flex-col justify-center py-4">
              <div className="text-4xl" aria-hidden>
                {s.icon}
              </div>
              <h2 className="mt-2 text-2xl font-semibold">{s.title}</h2>
              <RichText text={s.text} className="mt-3 block text-[15px] leading-relaxed text-muted" />
              {s.demo?.kind === 'picture' && (
                <div className="mt-4">
                  <Demo demo={s.demo} />
                </div>
              )}
              {s.points.length > 0 && (
                <ul className="mt-4 space-y-2 text-[15px]">
                  {s.points.map((p) => (
                    <li key={p} className="flex gap-2">
                      <span className="text-accent">•</span>
                      <RichText text={p} />
                    </li>
                  ))}
                </ul>
              )}
              {s.where && (
                <div className="mt-4 rounded-xl bg-surface2 px-3 py-2 text-sm">
                  <span className="text-muted">Wo? </span>
                  {s.where}
                </div>
              )}
              {s.demo && s.demo.kind !== 'picture' && (
                <div className="mt-5">
                  <Demo demo={s.demo} />
                </div>
              )}
              {i === 0 && canRestore && (
                <div className="mt-5 rounded-2xl border border-line bg-surface p-3">
                  <p className="text-sm text-muted">Schon einmal gelernt? Wähle deine Sicherungsdatei, und dein Stand ist wieder da.</p>
                  <Button tone="ghost" className="mt-2 w-full" data-testid="tour-restore" onClick={() => void restoreFromFile()}>
                    Ich habe eine Sicherung
                  </Button>
                  {restoreMsg && <p className="mt-2 text-sm text-accent">{restoreMsg}</p>}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-center gap-0.5 py-3">
          {TOUR.map((t, k) => (
            <button key={t.id} type="button" aria-label={t.title} onClick={() => go(k)} className="p-0.5">
              <span className={`block h-2 w-2 rounded-full ${k === i ? 'bg-accent' : k < i ? 'bg-accent/40' : 'bg-line'}`} />
            </button>
          ))}
        </div>
        {last && onDocs && (
          <Button
            tone="ghost"
            className="mb-2 w-full"
            onClick={() => {
              finish();
              onDocs();
            }}
          >
            Dokumentation öffnen
          </Button>
        )}
        <div className="safe-bottom grid grid-cols-2 gap-2 pb-4">
          <Button tone="ghost" data-swipe="prev" disabled={i === 0} onClick={() => go(i - 1)}>
            Zurück
          </Button>
          <Button data-swipe="next" onClick={() => (last ? finish() : go(i + 1))}>
            {last ? 'Los geht’s' : 'Weiter'}
          </Button>
        </div>
      </SwipeArea>
    </div>
  );
}
