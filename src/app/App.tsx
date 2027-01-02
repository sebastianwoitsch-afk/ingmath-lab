/** App-Shell: Kopfzeile, Inhalt, untere Navigation; Sitzungen und Labs als Vollbild. */
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import type { LabId, LawId, ModuleId, SkillId } from '@core/ids';
import { jobOpen, type CityJob } from '@core/city';
import type { PlannedItem } from '@core/learning/types';
import type { LabModel } from '@core/plugin/lab';
import { Dashboard } from '../ui/dashboard/Dashboard';
import { FieldPage } from '../ui/dashboard/FieldPage';
import { DerivationPad } from '../ui/knowledge/DerivationPad';
import { KnowledgeScreen } from '../ui/knowledge/KnowledgeScreen';
import { LawCard } from '../ui/knowledge/LawCard';
import { KnowledgeNavProvider, type KnowledgeNav } from '../ui/knowledge/nav';
import { ExamScreen } from '../ui/exam/ExamScreen';
import { DocsScreen } from '../ui/docs/DocsScreen';
import { TermLinkProvider, type TermLinker } from '../ui/math/term-links';
import { linkTerms } from './services/term-links';
import { AreaPage, EntryPage, SkillPage } from '../ui/knowledge/Lexicon';
import { SymbolSheet, type SheetRequest } from '../ui/knowledge/SymbolSheet';
import { cityWorld, jobItems } from './services/city';
import { practiceItems } from './services/exercises';
import { CityScreen } from '../ui/city/CityScreen';
import { Home } from '../ui/home/Home';
import { LabsScreen } from '../ui/labs/LabsScreen';
import { CalculatorScreen } from '../ui/calculator/CalculatorScreen';
import { NotesScreen, type NotesPad } from '../ui/notes/NotesScreen';
import { LabView } from '../ui/labs/LabView';
import { PlacementRunner } from '../ui/placement/PlacementRunner';
import { LawSession } from '../ui/laws/LawSession';
import { SessionRunner } from '../ui/session/SessionRunner';
import { SolverScreen } from '../ui/solver/SolverScreen';
import { Settings } from '../ui/settings/Settings';
import { ContentScreen, type ContentFocus } from '../ui/settings/ContentScreen';
import { AutosaveProvider, useAutosave } from './autosave-context';
import { AppProvider, useApp } from './context';
import { BackupBanner } from '../ui/backup/BackupBanner';
import { UpdateBanner } from '../ui/shell/UpdateBanner';
import { BackStackProvider, useBackLayer } from '../ui/nav/backstack';
import { Onboarding } from '../ui/onboarding/Onboarding';
import type { SessionSnapshot } from './services/resume';
import { registry, warmUp } from './registry';
import { sheetGroups, sheetById } from './services/sheets';
import { SheetScreen } from '../ui/sheets/SheetScreen';
import { ThreeDotMenu } from '../ui/nav/ThreeDotMenu';
import { useKnowledgeNav } from '../ui/knowledge/nav';

type Tab = 'train' | 'city' | 'dash' | 'know' | 'labs' | 'more';
type Overlay =
  { kind: 'law'; id: LawId } | { kind: 'derive'; id: LawId } | { kind: 'lab'; id: LabId } | { kind: 'entry'; id: string } | { kind: 'skill'; id: SkillId } | { kind: 'area'; id: ModuleId } | { kind: 'sheet'; id: string; section?: string } | { kind: 'field'; id: ModuleId } | { kind: 'calc' } | { kind: 'notes'; pad: NotesPad };
const icon = (d: string) => (
  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);
const TABS: { id: Tab; icon: ReturnType<typeof icon>; label: string }[] = [
  { id: 'train', icon: icon('M18 4H6l6 8-6 8h12'), label: 'Training' },
  { id: 'city', icon: icon('M3 21h18M5 21V10l5-3v14M10 21V4l5 2v15M15 21v-9l4 2v7M7.2 13v0M7.2 17v0M12.5 9v0M12.5 13v0M12.5 17v0'), label: 'Stadt' },
  {
    id: 'dash',
    icon: icon('M4 20V10M10 20V4M16 20v-7M22 20H2'),
    label: 'Dashboard',
  },
  {
    id: 'know',
    icon: icon('M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h7M8 11h5'),
    label: 'Wissen',
  },
  {
    id: 'labs',
    icon: icon('M9 3v6L4 19a1 1 0 0 0 1 1.5h14a1 1 0 0 0 1-1.5L15 9V3M8 3h8M7 14h10'),
    label: 'Labs',
  },
  {
    id: 'more',
    icon: icon('M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12h2M3 12h2M12 3v2M12 19v2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4'),
    label: 'Mehr',
  },
];
const TITLE: Record<Tab, string> = {
  train: 'IngMath Lab',
  city: 'Rechenstadt',
  dash: 'Dein Stand',
  know: 'Wissen & Formeln',
  labs: 'Visualisierungs-Labs',
  more: 'Einstellungen',
};

function OverlayView({ o, onClose, onReplace }: { o: Overlay; onClose: () => void; onReplace: (o: Overlay) => void }) {
  if (o.kind === 'law') {
    const law = registry.law(o.id);
    if (!law) return null;
    // Wischen/Pfeile: vorige/nächste Karte desselben Moduls
    const siblings = registry.allLaws().filter((l) => l.moduleId === law.moduleId);
    const i = siblings.findIndex((l) => l.id === law.id);
    const step = (d: -1 | 1) =>
      onReplace({
        kind: 'law',
        id: siblings[(i + d + siblings.length) % siblings.length]!.id,
      });
    return <LawCard key={o.id} law={law} onClose={onClose} onStep={step} />;
  }
  if (o.kind === 'entry') return <EntryPage key={o.id} id={o.id} onClose={onClose} />;
  if (o.kind === 'skill') return <SkillPage key={o.id} id={o.id} onClose={onClose} />;
  if (o.kind === 'field') return <FieldPage key={o.id} id={o.id} onClose={onClose} />;
  if (o.kind === 'area') return <AreaPage key={o.id} id={o.id} onClose={onClose} />;
  if (o.kind === 'sheet') {
    const sheet = sheetById(o.id);
    return sheet ? <SheetScreen key={o.id} sheet={sheet} {...(o.section ? { section: o.section } : {})} onClose={onClose} /> : null;
  }
  if (o.kind === 'derive') {
    const law = registry.law(o.id);
    return law ? <DerivationPad key={o.id} law={law} onClose={onClose} /> : null;
  }
  if (o.kind === 'notes') return <NotesScreen pad={o.pad} onClose={onClose} />;
  if (o.kind === 'calc') return <CalculatorScreen onClose={onClose} />;
  const model = registry.lab(o.id);
  return model ? <LabView key={o.id} model={model} keypad={registry.module(model.moduleId)!.keypad} onBack={onClose} /> : null;
}

/** Eine geöffnete Overlay-Ebene: meldet sich für die Zurück-Geste an. */
function OverlayHost({ o, visible, onClose, onReplace }: { o: Overlay; visible: boolean; onClose: () => void; onReplace: (o: Overlay) => void }) {
  useBackLayer(true, onClose);
  return (
    <div className={`fixed inset-0 z-40 mx-auto max-w-xl bg-bg ${visible ? '' : 'hidden'}`}>
      <OverlayView o={o} onClose={onClose} onReplace={onReplace} />
    </div>
  );
}

interface SessionState {
  readonly items: readonly PlannedItem[];
  readonly resume?: SessionSnapshot;
  readonly job?: CityJob;
  /** Weitere Etappen bei „Ich habe 15 Minuten“. */
  readonly queue?: readonly CityJob[];
  readonly n?: number;
}

function Shell() {
  const { ready, states, settings, cityNow } = useApp();
  const [tab, setTab] = useState<Tab>('train');
  const [session, setSession] = useState<SessionState>();
  const [lab, setLab] = useState<LabModel>();
  const [placing, setPlacing] = useState(false);
  const [lawSession, setLawSession] = useState(false);
  const [solver, setSolver] = useState(false);
  const [exam, setExam] = useState(false);
  const [docs, setDocs] = useState(false);
  const [content, setContent] = useState<ContentFocus>();
  const [overlays, setOverlays] = useState<Overlay[]>([]);
  const [sheet, setSheet] = useState<SheetRequest>();

  useEffect(() => {
    warmUp();
  }, []);
  // Sitzung, Klausur oder Einstufung beendet → sofort sichern
  const { ctl: autosave } = useAutosave();
  const busy = !!session || exam || placing || lawSession;
  const wasBusy = useRef(false);
  useEffect(() => {
    if (wasBusy.current && !busy) void autosave?.flush();
    wasBusy.current = busy;
  }, [busy, autosave]);
  useEffect(() => {
    document.documentElement.style.setProperty('--math-scale', String(settings.mathScale ?? 1));
  }, [settings.mathScale]);

  const nav = useMemo<KnowledgeNav>(
    () => ({
      openLaw: (id: LawId) => setOverlays((o) => [...o, { kind: 'law', id }]),
      openDerivation: (id: LawId) => setOverlays((o) => [...o, { kind: 'derive', id }]),
      openLab: (id: LabId) => setOverlays((o) => [...o, { kind: 'lab', id }]),
      practiceSkill: (id: SkillId) => {
        setOverlays([]);
        setSheet(undefined);
        setLab(undefined);
        setSession({ items: practiceItems(id, states.get(id), 4, settings) });
      },
      openEntry: (id: string) => setOverlays((o) => [...o, { kind: 'entry', id }]),
      openSkillPage: (id: SkillId) => setOverlays((o) => [...o, { kind: 'skill', id }]),
      openArea: (id: ModuleId) => setOverlays((o) => [...o, { kind: 'area', id }]),
      openField: (id: ModuleId) => setOverlays((o) => [...o, { kind: 'field', id }]),
      startItems: (items) => {
        if (!items.length) return;
        setOverlays([]);
        setSheet(undefined);
        setLab(undefined);
        setSession((s) => ({ items, n: (s?.n ?? 0) + 1 }));
      },
      openSheet: (id: string, section?: string) => setOverlays((o) => [...o, { kind: 'sheet', id, ...(section ? { section } : {}) }]),
      explainFormula: (latex: string, keyLabel?: string) => setSheet({ latex, ...(keyLabel ? { keyLabel } : {}) }),
      openCalculator: () => setOverlays((o) => [...o, { kind: 'calc' }]),
      openNotes: (pad: NotesPad) => setOverlays((o) => [...o, { kind: 'notes', pad }]),
      covered: overlays.length > 0 || !!sheet,
    }),
    [states, settings, overlays.length, sheet],
  );
  const termLinker = useMemo<TermLinker>(
    () => ({
      split: (text, seen) => (settings.termLinks === false ? [text] : linkTerms(text, undefined, seen)),
      open: (id) => setOverlays((o) => [...o, { kind: 'entry', id }]),
    }),
    [settings.termLinks],
  );
  const top = overlays.at(-1);
  // Zurück-Geste: Reiter → Training; Vollbild-Ebenen schließen sich (Sitzung fragt selbst nach)
  useBackLayer(tab !== 'train', () => setTab('train'));
  useBackLayer(lawSession, () => setLawSession(false));
  useBackLayer(solver, () => setSolver(false));
  useBackLayer(!!content, () => setContent(undefined));
  useBackLayer(placing, () => setPlacing(false));
  useBackLayer(!!lab, () => setLab(undefined));

  /** Startet die erste noch offene Etappe; der Rest wartet als „Nächste Etappe“. */
  const startJobs = (jobs: readonly CityJob[]) => {
    const city = cityNow();
    if (!city) return;
    const world = cityWorld(settings, states);
    for (let i = 0; i < jobs.length; i++) {
      const job = jobs[i]!;
      const items = jobOpen(city, world, job) ? jobItems(job, city, world, settings) : [];
      if (items.length) return setSession((s) => ({ items, job, queue: jobs.slice(i + 1), n: (s?.n ?? 0) + 1 }));
    }
    setSession(undefined);
  };
  const startJob = (job: CityJob) => startJobs([job]);

  let base: ReactElement;
  if (lawSession) base = <LawSession onExit={() => setLawSession(false)} />;
  else if (solver) base = <SolverScreen onExit={() => setSolver(false)} />;
  else if (exam) base = <ExamScreen onExit={() => setExam(false)} />;
  else if (docs) base = <DocsScreen onExit={() => setDocs(false)} />;
  else if (content) base = <ContentScreen focus={content} onExit={() => setContent(undefined)} />;
  else if (placing) base = <PlacementRunner onExit={() => setPlacing(false)} />;
  else if (session) base = <SessionRunner key={`${session.n ?? 0}/${session.items[0]?.skillId}`} items={session.items} {...(session.resume ? { resume: session.resume } : {})} {...(session.job ? { job: session.job } : {})} onTry={(skillId) => startJob({ kind: 'trial', skillId })} {...(session.queue?.length ? { next: { left: session.queue.length, run: () => startJobs(session.queue!) } } : {})} onExit={() => setSession(undefined)} />;
  else if (lab) base = <LabView model={lab} keypad={registry.module(lab.moduleId)!.keypad} onBack={() => setLab(undefined)} />;
  else
    base = (
      <MainTabs
        tab={tab}
        setTab={setTab}
        ready={ready}
        onJob={startJob}
        onJobs={startJobs}
        onStart={(items) => setSession({ items })}
        onResume={(resume) => setSession({ items: resume.items, resume })}
        onOpenLab={setLab}
        onPlacement={() => setPlacing(true)}
        onLaws={() => setLawSession(true)}
        onSolver={() => setSolver(true)}
        onExam={() => setExam(true)}
        onDocs={() => setDocs(true)}
        onContent={setContent}
      />
    );

  return (
    <KnowledgeNavProvider value={nav}>
      <TermLinkProvider value={termLinker}>
      <div className={`mx-auto h-full max-w-xl ${top ? 'invisible' : ''}`} aria-hidden={!!top}>
        {base}
      </div>
      {overlays.map((o, i) => (
        <OverlayHost
          key={i}
          o={o}
          visible={i === overlays.length - 1}
          onClose={() => setOverlays((xs) => xs.slice(0, i))}
          onReplace={(n) => setOverlays((xs) => xs.map((x, k) => (k === i ? n : x)))}
        />
      ))}
      {sheet && <SymbolSheet req={sheet} onClose={() => setSheet(undefined)} />}
      {ready && settings.onboardedAt === undefined && <Onboarding onDocs={() => setDocs(true)} />}
      </TermLinkProvider>
    </KnowledgeNavProvider>
  );
}

function MainTabs({
  tab,
  setTab,
  ready,
  onJob,
  onJobs,
  onStart,
  onOpenLab,
  onPlacement,
  onLaws,
  onSolver,
  onExam,
  onDocs,
  onResume,
  onContent,
}: {
  tab: Tab;
  setTab: (t: Tab) => void;
  ready: boolean;
  onJob: (job: CityJob) => void;
  onJobs: (jobs: readonly CityJob[]) => void;
  onStart: (i: PlannedItem[]) => void;
  onResume: (s: SessionSnapshot) => void;
  onOpenLab: (l: LabModel) => void;
  onPlacement: () => void;
  onLaws: () => void;
  onSolver: () => void;
  onExam: () => void;
  onDocs: () => void;
  onContent: (f: ContentFocus) => void;
}) {
  return (
    <div className="mx-auto flex h-full max-w-xl flex-col">
      <header className="flex shrink-0 items-center justify-between px-4 pb-1 pt-[max(env(safe-area-inset-top),12px)]">
        <h1 className="text-lg font-semibold tracking-tight">
          {TITLE[tab]}
          {tab === 'train' && <span className="ml-1.5 text-xs font-normal text-muted">2.0</span>}
        </h1>
        <div className="flex items-center gap-1">
          {!ready && <span className="text-xs text-muted">lädt…</span>}
          <MainMenu onKnowledge={() => setTab('know')} />
        </div>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto">
        <UpdateBanner />
        {tab === 'train' && <BackupBanner />}
        {tab === 'train' && <Home onStart={onStart} onPlacement={onPlacement} onLaws={onLaws} onResume={onResume} onSolver={onSolver} onExam={onExam} onContent={onContent} />}
        {tab === 'city' && <CityScreen onJob={onJob} onJobs={onJobs} onResume={onResume} onLaws={onLaws} onExam={onExam} onLabs={() => setTab('labs')} />}
        {tab === 'dash' && <Dashboard onStart={onStart} />}
        {tab === 'know' && <KnowledgeScreen />}
        {tab === 'labs' && <LabsScreen onOpen={onOpenLab} />}
        {tab === 'more' && <Settings onPlacement={onPlacement} onContent={() => onContent({})} onDocs={onDocs} />}
      </main>
      <nav className="safe-bottom grid shrink-0 grid-cols-6 border-t border-line bg-bg/95 backdrop-blur">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} className={`flex min-h-14 flex-col items-center justify-center gap-0.5 ${tab === t.id ? 'text-accent' : 'text-muted'}`}>
            {t.icon}
            <span className="text-[10.5px] font-medium">{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

/** ⋮ oben rechts: Themenkarten jederzeit öffnen. */
function MainMenu({ onKnowledge }: { onKnowledge: () => void }) {
  const nav = useKnowledgeNav();
  const items = [
    ...sheetGroups().map((g) => ({
      label: g.title,
      hint: g.sheets.length === 1 ? '1 Karte' : `${g.sheets.length} Karten`,
      testId: `menu-group-${g.id}`,
      items: g.sheets.map((s) => ({ icon: s.icon, label: s.title, hint: `ca. ${s.minutes} Min.`, onSelect: () => nav.openSheet(s.id), testId: `menu-sheet-${s.id}` })),
    })),
    { icon: '🧮', label: 'Rechner', hint: 'bedient sich wie der fx-87DE X', onSelect: () => nav.openCalculator(), testId: 'menu-calculator' },
    { icon: '📚', label: 'Alle Karten in Wissen', onSelect: onKnowledge },
  ];
  return <ThreeDotMenu title="Rechner und Themenkarten" items={items} />;
}

export function App() {
  return (
    <AppProvider>
      <BackStackProvider>
        <AutosaveProvider>
          <div className="h-full">
            <Shell />
          </div>
        </AutosaveProvider>
      </BackStackProvider>
    </AppProvider>
  );
}
