/** Einstellungen + manuelle Datensicherung (JSON Export/Import). */
import { useRef, useState } from 'react';
import { AutoBackupCard } from '../backup/AutoBackupCard';
import { Onboarding } from '../onboarding/Onboarding';
import { MathStatic } from '../math/MathStatic';
import { exportBackup, importBackup } from '@core/persistence/backup';
import type { ImportStrategy, Settings as S } from '@core/persistence/schema';
import { useApp } from '../../app/context';
import { APP_VERSION, registry } from '../../app/registry';
import { UpdateCheckButton } from '../shell/UpdateBanner';
import { Button, Card, SectionTitle } from '../primitives';
import { statusCounts } from '../../app/services/tracks';

function Segmented<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="grid gap-1 rounded-xl bg-surface2 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      {options.map(([v, label]) => (
        <button key={v} type="button" onClick={() => onChange(v)} className={`min-h-10 rounded-lg text-sm ${v === value ? 'bg-surface font-semibold text-text shadow' : 'text-muted'}`}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function Settings({ onPlacement, onContent, onDocs }: { onPlacement: () => void; onContent: () => void; onDocs: () => void }) {
  const [showIntro, setShowIntro] = useState(false);
  const { settings, saveSettings, store, reload } = useApp();
  const fileInput = useRef<HTMLInputElement>(null);
  const [strategy, setStrategy] = useState<ImportStrategy>('merge-newer');
  const [msg, setMsg] = useState<string>();
  const [json, setJson] = useState<string>();
  const set = (patch: Partial<S>) => void saveSettings({ ...settings, ...patch });
  const counts = statusCounts(settings);

  const doExport = async () => {
    if (!store) return;
    const file = await exportBackup(store, APP_VERSION, Object.fromEntries(registry.modules().map((m) => [m.manifest.id, m.manifest.version])));
    const text = JSON.stringify(file);
    setJson(text);
    try {
      const blob = new Blob([text], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      const d = new Date();
      a.download = `ingmath-lab-sicherung-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      setMsg('Sicherung erstellt. Falls kein Download startet (z. B. in eingebetteten Ansichten): unten kopieren und als .json speichern.');
    } catch {
      setMsg('Download hier nicht möglich – bitte unten kopieren.');
    }
  };

  const doImport = async (f: File) => {
    if (!store) return;
    const res = await importBackup(store, await f.text(), strategy);
    if (res.ok) {
      await reload();
      setMsg(`Importiert: ${res.imported.skillStates} Skills, ${res.imported.attempts} Versuche, ${res.imported.bugEvents} Fehlerereignisse.`);
    } else setMsg(`Import abgelehnt: ${res.detail}`);
  };

  return (
    <div className="px-4 pb-8">
      <SectionTitle>Hilfe</SectionTitle>
      <button type="button" onClick={onDocs} className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left active:bg-surface2" data-testid="open-docs">
        <span className="text-xl" aria-hidden>
          📖
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">Dokumentation</div>
          <div className="text-xs text-muted">Alles erklärt, mit Beispiel für den Einstieg, Neuigkeiten und Suche</div>
        </div>
        <span className="text-muted" aria-hidden>
          ›
        </span>
      </button>
      <SectionTitle>Darstellung</SectionTitle>
      <Card className="space-y-3">
        <Segmented
          value={settings.theme}
          options={[
            ['dark', 'Dunkel'],
            ['light', 'Hell'],
            ['system', 'System'],
          ]}
          onChange={(theme) => set({ theme })}
        />
        <label className="flex min-h-11 items-center justify-between">
          <span className="text-sm">Haptisches Feedback</span>
          <input type="checkbox" checked={settings.haptics} onChange={(e) => set({ haptics: e.target.checked })} className="h-5 w-5 accent-[var(--c-accent)]" />
        </label>
        <label className="flex min-h-11 items-center justify-between">
          <span className="text-sm">Ton bei richtig/falsch</span>
          <input type="checkbox" checked={!!settings.sound} onChange={(e) => set({ sound: e.target.checked })} className="h-5 w-5 accent-[var(--c-accent)]" />
        </label>
        <label className="flex min-h-11 items-center justify-between gap-3">
          <span className="text-sm">
            Fokus-Modus
            <span className="block text-xs text-muted">In Sitzungen nur Aufgabe und Keypad, richtige Zeilen nur mit Haken</span>
          </span>
          <input type="checkbox" checked={!!settings.focusMode} onChange={(e) => set({ focusMode: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--c-accent)]" />
        </label>
        <label className="flex min-h-11 items-center justify-between gap-3">
          <span className="text-sm">
            Fehler direkt nacharbeiten
            <span className="block text-xs text-muted">Nach einem erkannten Fehler: kurze Erklärung mit Gegenbeispiel und eine ähnliche Aufgabe</span>
          </span>
          <input type="checkbox" checked={settings.bugCheck !== false} onChange={(e) => set({ bugCheck: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--c-accent)]" />
        </label>
        <label className="flex min-h-11 items-center justify-between gap-3">
          <span className="text-sm">
            Große Zahlen
            <span className="block text-xs text-muted">Sitzt ein Skill, kommt ab und zu eine Aufgabe mit großen Zahlen, später mit krummen Werten aus der Werkstatt</span>
          </span>
          <input type="checkbox" checked={settings.bigNumbers !== false} onChange={(e) => set({ bigNumbers: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--c-accent)]" data-testid="big-numbers" />
        </label>
        <label className="flex min-h-11 items-center justify-between gap-3">
          <span className="text-sm">
            Vor eigenen Fehlern warnen
            <span className="block text-xs text-muted">Ist dir derselbe Denkfehler zuletzt zweimal passiert, steht vor der Aufgabe ein kurzer Hinweis</span>
          </span>
          <input type="checkbox" checked={settings.bugWarning !== false} onChange={(e) => set({ bugWarning: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--c-accent)]" />
        </label>
        <label className="flex min-h-11 items-center justify-between gap-3">
          <span className="text-sm">
            Fachbegriffe antippbar
            <span className="block text-xs text-muted">Gepunktet unterstrichene Begriffe in Aufgaben öffnen die Erklärung im Lexikon</span>
          </span>
          <input type="checkbox" checked={settings.termLinks !== false} onChange={(e) => set({ termLinks: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--c-accent)]" />
        </label>
        <label className="flex min-h-11 items-center justify-between gap-3">
          <span className="text-sm">
            „Warum?“ zu jedem Schritt
            <span className="block text-xs text-muted">In Musterlösung, Lückentext und Löser kurz begründen, warum der Schritt jetzt dran ist</span>
          </span>
          <input type="checkbox" checked={settings.showWhy !== false} onChange={(e) => set({ showWhy: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--c-accent)]" />
        </label>
        <label className="flex min-h-11 items-center justify-between gap-3">
          <span className="text-sm">
            Kürzere Wege zeigen
            <span className="block text-xs text-muted">Nach dem Lösen: „Es geht kürzer“, wenn dein Weg deutlich länger war</span>
          </span>
          <input type="checkbox" checked={settings.showShortcuts !== false} onChange={(e) => set({ showShortcuts: e.target.checked })} className="h-5 w-5 shrink-0 accent-[var(--c-accent)]" />
        </label>
        <label className="flex min-h-11 items-center justify-between gap-3">
          <span className="text-sm">
            Taschenrechner fx-87DE X
            <span className="block text-xs text-muted">Nach dem Lösen zeigen, wie du das Ergebnis mit dem Rechner prüfst (IU-zugelassen in Präsenzklausuren)</span>
          </span>
          <input type="checkbox" checked={settings.calculator !== 'off'} onChange={(e) => set({ calculator: e.target.checked ? 'fx87dex' : 'off' })} className="h-5 w-5 shrink-0 accent-[var(--c-accent)]" />
        </label>
        <button type="button" onClick={onContent} className="flex min-h-11 w-full items-center justify-between gap-3 text-left">
          <span className="text-sm">
            Lerninhalte
            <span className="block text-xs text-muted">
              Je Skill: Lernen, Test oder Aus · {counts.learn} lernen · {counts.test} Test · {counts.off} aus
            </span>
          </span>
          <span className="text-muted" aria-hidden>
            ›
          </span>
        </button>
        <div>
          <div className="mb-1 text-sm">Formelgröße</div>
          <Segmented
            value={String(settings.mathScale ?? 1) as '1' | '1.2' | '1.4'}
            options={[
              ['1', 'Normal'],
              ['1.2', 'Groß'],
              ['1.4', 'Sehr groß'],
            ]}
            onChange={(v) => set({ mathScale: Number(v) })}
          />
          <div className="mt-2 rounded-xl bg-surface2 p-2 text-center">
            <MathStatic latex={'\\frac{a^m}{a^n}=a^{m-n}'} className="text-xl" />
          </div>
        </div>
        <div>
          <div className="mb-1 text-sm">Intervalle anzeigen als</div>
          <Segmented
            value={settings.intervalStyle ?? 'paren'}
            options={[
              ['paren', '(a, b)  Hochschule'],
              ['bracket', ']a; b[  Schule'],
            ]}
            onChange={(intervalStyle) => set({ intervalStyle })}
          />
          <p className="mt-1 text-xs text-muted">Eingeben darfst du immer beide Schreibweisen.</p>
        </div>
      </Card>

      <SectionTitle>Wiederholung (FSRS)</SectionTitle>
      <Card className="space-y-4">
        <label className="block">
          <div className="mb-1 flex justify-between text-sm">
            <span>Ziel-Behaltensquote</span>
            <span className="font-semibold">{Math.round(settings.requestRetention * 100)} %</span>
          </div>
          <input
            type="range"
            min={0.8}
            max={0.95}
            step={0.01}
            value={settings.requestRetention}
            onChange={(e) => set({ requestRetention: Number(e.target.value) })}
            className="h-11 w-full accent-[var(--c-accent)]"
          />
          <p className="text-xs text-muted">Höher = häufigere Wiederholungen.</p>
        </label>
        <label className="block">
          <div className="mb-1 flex justify-between text-sm">
            <span>Neue Skills: Vorschläge und höchstens je Sitzung</span>
            <span className="font-semibold">{settings.newSkillsPerDay}</span>
          </div>
          <input
            type="range"
            min={1}
            max={6}
            step={1}
            value={settings.newSkillsPerDay}
            onChange={(e) => set({ newSkillsPerDay: Number(e.target.value) })}
            className="h-11 w-full accent-[var(--c-accent)]"
          />
          <p className="text-xs text-muted">So viele Vorschläge zeigt die Startseite. In die tägliche Übung kommt nur, was du dort aufnimmst. Jeder neue Skill bringt am ersten Tag drei Aufgaben mit.</p>
        </label>
      </Card>

      <SectionTitle>Einführung</SectionTitle>
      <Card>
        <p className="text-sm text-muted">Der Rundgang durch die App: vom ersten Skill über Themenkarten, Schmierblatt und Sachaufgaben bis zu Stadt, Wissen und Einstellungen.</p>
        <Button tone="ghost" className="mt-2 w-full" onClick={() => setShowIntro(true)}>
          Einführung ansehen
        </Button>
        {showIntro && (
          <Onboarding
            onDone={() => setShowIntro(false)}
            onDocs={onDocs}
          />
        )}
      </Card>

      <SectionTitle>Einstufung</SectionTitle>
      <Card>
        <p className="text-sm text-muted">
          {settings.placementDoneAt ? `Zuletzt eingestuft am ${new Date(settings.placementDoneAt).toLocaleDateString('de-DE')}.` : 'Noch nicht eingestuft.'} Ein neuer Test ändert nichts an Skills, die du schon übst. Am Ende hakst du ab, was in die tägliche Übung kommt.
        </p>
        <Button tone="ghost" className="mt-2 w-full" onClick={onPlacement}>
          Einstufungstest starten
        </Button>
      </Card>

      <SectionTitle>Datensicherung</SectionTitle>
      <AutoBackupCard />
      <Card className="mt-3 space-y-3">
        <p className="text-sm text-muted">
          Dein Lernstand liegt nur auf diesem Gerät ({store?.kind === 'indexeddb' ? 'IndexedDB' : 'nur im Arbeitsspeicher – bitte regelmäßig exportieren'}
          ).
        </p>
        <Button className="w-full" onClick={() => void doExport()}>
          ⬇ Als JSON exportieren
        </Button>
        <Segmented
          value={strategy}
          options={[
            ['merge-newer', 'Zusammenführen'],
            ['replace', 'Ersetzen'],
          ]}
          onChange={setStrategy}
        />
        <Button tone="ghost" className="w-full" onClick={() => fileInput.current?.click()}>
          ⬆ JSON importieren
        </Button>
        <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && void doImport(e.target.files[0])} />
        {msg && <p className="text-sm text-accent">{msg}</p>}
        {json && (
          <Button
            tone="ghost"
            className="w-full"
            onClick={() =>
              void navigator.clipboard
                ?.writeText(json)
                .then(() => setMsg('Sicherung in die Zwischenablage kopiert.'))
                .catch(() => setMsg('Kopieren nicht erlaubt – Datei-Download nutzen.'))
            }
          >
            ⧉ Sicherung kopieren ({Math.round(json.length / 1024)} KB)
          </Button>
        )}
      </Card>

      <p className="mt-6 text-center text-xs text-muted">
        IngMath Lab {APP_VERSION} · offline · Module:{' '}
        {registry
          .modules()
          .map((m) => `${m.manifest.shortTitle} ${m.manifest.version}`)
          .join(', ')}
      </p>
      <UpdateCheckButton />
    </div>
  );
}
