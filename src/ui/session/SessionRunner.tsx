/** Führt eine Sitzung (Liste geplanter Aufgaben) durch und speichert jeden Versuch. */
import { FormulaPressArea } from '../knowledge/SymbolSheet';
import { creatureTask, finishJob, hintPrice, hintsCost, isStrict, noteAttempt, noteLawCard, bestPass, dropPass, passesOf, noteSchemes, ownsScheme, payMode, payTask, schemesFor, taskPassed, wrongAllowed, type CityJob, type CreatureEvent, type JobEntry, type JobSummary, type Milestone, type ProtocolEntry, type TaskResult } from '@core/city';
import { isDaily, isLawOutOfPlan, isSkillLearning, withDaily } from '../../app/services/tracks';
import { asksEstimate, noteEstimate, noteFieldTask } from '@core/learning/field';
import { schemeById } from '@core/city';
import { growItem, trapBug } from '../../app/services/field';
import { couldSlip, exerciseForItem, jobTitle } from '../../app/services/city';
import { bumpStreak } from '../city/streak';
import { creatureLine } from '../city/CreatureNews';
import { SchemeSheet } from '../city/SchemeSheet';
import { Sparkle } from '../city/Sparkle';
import { JobResult } from './JobResult';
import { TaskRulesProvider, type TaskRules } from './limits';
import { MODE_LABEL, RATING_LABEL, reasonLabel } from './labels';
import type { SessionMiss } from './ReviewList';
import { SessionEnd, type CheckResult } from './SessionEnd';
import { SessionHeader } from './SessionHeader';
import { ExerciseView } from './ExerciseView';
import { SheetIntro, SheetLayer } from './SheetIntro';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { BugPatternId, SkillId } from '@core/ids';
import { isNewSkill as isFresh } from '@core/learning/entry/entry';
import type { MissNote } from '@core/learning/miss';
import type { Exercise, PlannedItem, Rating } from '@core/learning/types';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { checkItems, contrastItems } from '../../app/services/exercises';
import { isPassed, missNote, similarTask } from '../../app/services/misses';
import { applyPlacement } from '../../app/services/placement';
import { MiniLesson } from '../knowledge/MiniLesson';
import { LawReview } from '../laws/LawReview';
import { bringLawsForward, dueLaws, recordLawReview, type LawDue } from '../../app/services/laws';
import { nowMs } from '../../app/context';
import { recordAttempt, type ExerciseOutcome } from '../../app/services/progress';
import { clearDraft, clearSession, saveSession, type SessionSnapshot } from '../../app/services/resume';
import { useBackLayer } from '../nav/backstack';
import { ConfirmDialog } from '../primitives/ConfirmDialog';
import { SwipeArea } from '../nav/swipe';
import { practiceUse } from '../../app/services/why';
import { Button } from '../primitives';
import type { MenuItem } from '../nav/ThreeDotMenu';
import { useKnowledgeNav } from '../knowledge/nav';
import { NotesButton } from '../notes/NotesButton';
import { warningFor } from '../../app/services/personal';
import { MathStatic, RichText } from '../math/MathStatic';
import { isSheetSeen, sectionForSkill, sheetForSkill, sheetsAround, withSheetSeen } from '../../app/services/sheets';


function safeGenerate(item: PlannedItem): Exercise | undefined {
  for (let attempt = 1; ; attempt++) {
    try {
      return exerciseForItem(item);
    } catch (e) {
      if (attempt < 3) continue; // anderer Zufallswert
      console.warn('Aufgabe konnte nicht erzeugt werden', item, e);
      return undefined;
    }
  }
}

/** Die wichtigste Meldung: Fang vor Ausbruch vor Treffer. */
const NEWS_RANK = { gold: 0, caught: 1, escaped: 2, appeared: 3, slip: 4, hit: 5 } as const;
const topNews = (events: readonly CreatureEvent[] = []): readonly CreatureEvent[] => [...events].sort((a, b) => NEWS_RANK[a.kind] - NEWS_RANK[b.kind]).slice(0, 1);

const LESSON_THRESHOLD = 3;
const LESSON_WINDOW_MS = 14 * 86_400_000;
/** Zweite Versuche am Ende einer Sitzung. */
const MAX_RETRIES = 3;

export function SessionRunner({
  items: initial,
  resume,
  job: startJob,
  onExit,
  onTry,
  next,
}: {
  items: readonly PlannedItem[];
  resume?: SessionSnapshot;
  /** Etappe der Rechenstadt (fehlt = normales Training). */
  job?: CityJob;
  onExit: () => void;
  /** Nach dem Schnuppern: fehlende Grundlage ausprobieren. */
  onTry?: (id: SkillId) => void;
  /** Bei „Ich habe 15 Minuten“ folgen weitere Etappen. */
  next?: { readonly left: number; readonly run: () => void };
}) {
  const { store, scheduler, reload, states, settings, saveSettings, updateField, city, cityWorld: world, updateCity } = useApp();
  const job = resume?.job ?? startJob;
  // Für die Dauer der Sitzung fest: Nach dem Abschluss ist der Auftrag schon aus der Stadt verschwunden
  const [strict] = useState(() => isStrict(city, job));
  const [mode] = useState(() => payMode(city, job));
  // Eine Abnahme mit Risiko geht dort weiter, wo sie verlassen wurde
  const [log, setLog] = useState<readonly JobEntry[]>(() => resume?.log ?? (job?.kind === 'build' ? city?.orders.find((o) => o.id === job.orderId)?.attempt?.log : undefined) ?? []);
  const [paid, setPaid] = useState<ReadonlySet<number>>(new Set(resume?.paid ?? []));
  const [events, setEvents] = useState<readonly CreatureEvent[]>([]);
  const [lastNews, setLastNews] = useState<{ readonly events: readonly CreatureEvent[]; readonly pay: number; readonly streak: number }>();
  const [scheme, setScheme] = useState<string>();
  const usedSchemes = useRef(new Set<string>());
  const [summary, setSummary] = useState<JobSummary>();
  const [reached, setReached] = useState<readonly Milestone[]>([]);
  const [tried, setTried] = useState<readonly SkillId[]>([]);
  const [heading] = useState(() => (job ? jobTitle(job, city) : undefined));
  const nav = useKnowledgeNav();
  // Der Stand vor der Aufgabe entscheidet, ob geschätzt wird – sonst verschwände die Frage nach dem Antippen
  const estimates = useRef(settings.field);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [introAt, setIntroAt] = useState<number>();
  const [items, setItems] = useState<readonly PlannedItem[]>(resume?.items ?? initial);
  const [confirmExit, setConfirmExit] = useState(false);
  const [lesson, setLesson] = useState<{
    patternId: BugPatternId;
    count: number;
  }>();
  const lessonsShown = useRef(new Set<BugPatternId>());
  // Fehler-Check: beim ersten Auftreten eines Fehlermusters in der Sitzung sofort nacharbeiten
  const [quick, setQuick] = useState<BugPatternId>();
  const quickShown = useRef(new Set<BugPatternId>());
  const [pendingLaw, setPendingLaw] = useState<LawDue>();
  const lawsShown = useRef(0);
  const MAX_LAWS_PER_SESSION = 2;
  const [index, setIndex] = useState(resume?.index ?? 0);
  const [results, setResults] = useState<Rating[]>([...(resume?.results ?? [])]);
  const [lastRating, setLastRating] = useState<Rating>();
  const [lastTest, setLastTest] = useState(false);
  const [tested, setTested] = useState(0);
  const [misses, setMisses] = useState<readonly SessionMiss[]>(resume?.misses ?? []);
  const [checked, setChecked] = useState<CheckResult>();
  const checkOk = useRef(true);
  // Zweiter Versuch zur letzten Aufgabe; wer gleich nacharbeitet, braucht ihn nicht mehr
  const retry = useRef<PlannedItem>(undefined);
  const item = items[index];
  // Themenkarte vor dem ersten Skill eines neuen Themas
  // neu = im Tagesplan als neuer Skill eingeplant oder noch nie geübt (auch beim freien Üben)
  const isNewSkill = !!item && isFresh(states.get(item.skillId));
  const introSheet = item && isNewSkill && !strict && !settings.focusMode ? sheetForSkill(item.skillId) : undefined;
  const needsIntro = !!introSheet && !isSheetSeen(settings, introSheet.id);
  const markSeen = () => {
    if (introSheet) void saveSettings(withSheetSeen(settings, introSheet.id));
    setSheetOpen(false);
    setIntroAt(index);
  };
  // Weitere Skills eines schon gesehenen Themas: Hinweis auf den passenden Abschnitt
  const hintSheet = item && isNewSkill && !strict && !settings.focusMode && !needsIntro && introAt !== index ? sheetsAround(item.skillId).find((sh) => sectionForSkill(sh, item.skillId)) : undefined;
  const hintSection = hintSheet && item ? sectionForSkill(hintSheet, item.skillId) : undefined;
  const menuItems: MenuItem[] = item
    ? [
        ...sheetsAround(item.skillId).map((sh) => ({ icon: sh.icon, label: `Themenkarte: ${sh.title}`, hint: `ca. ${sh.minutes} Min.`, onSelect: () => nav.openSheet(sh.id, sectionForSkill(sh, item.skillId)?.id), testId: `menu-sheet-${sh.id}` })),
        { icon: '📖', label: 'Skill im Lexikon', hint: registry.skill(item.skillId)?.title ?? '', onSelect: () => nav.openSkillPage(item.skillId) },
      ]
    : [];
  // Beim Fortsetzen dieselbe Aufgabe wie zuvor (nur für die Position, an der unterbrochen wurde)
  const resumed = useRef(resume?.exercise ? { index: resume.index, exercise: resume.exercise } : undefined);
  const exercise = useMemo(() => {
    if (!item) return undefined;
    const r = resumed.current;
    if (r && r.index === index) return r.exercise;
    // Ab und zu große Zahlen; in Prüfungen, Jagden und auf Baustellen bleibt alles wie geplant
    const may = !strict && !mode.risk && (!job || job.kind === 'small' || job.kind === 'build' || job.kind === 'trip') && isDaily(item.skillId, settings, states);
    return safeGenerate(may ? growItem(item, settings, states.get(item.skillId)) : item);
  }, [item, index]); // eslint-disable-line react-hooks/exhaustive-deps

  // Vorwarnung: derselbe Denkfehler zuletzt zweimal bei diesem Skill. In Abnahmen und bei „Kann ich schon“ nicht.
  const [warning, setWarning] = useState<BugPatternId>();
  const mayWarn = !!store && !strict && settings.bugWarning !== false && !settings.focusMode && item?.reason !== 'check' && item?.reason !== 'bug-focus';
  useEffect(() => {
    setWarning(undefined);
    if (!exercise || !mayWarn || !store) return;
    let live = true;
    void Promise.all([store.bugEvents(), store.recentAttempts(60)]).then(([events, attempts]) => live && setWarning(warningFor(exercise, events, attempts, nowMs())));
    return () => {
      live = false;
    };
  }, [exercise, mayWarn, store]);
  const warned = warning && registry.bugPattern(warning);

  // Fortschritt laufend sichern; fertige Sitzung löschen
  useEffect(() => {
    if (item) saveSession({ items, index, results, ...(exercise ? { exercise } : {}), ...(job ? { job } : {}), ...(log.length ? { log } : {}), ...(paid.size ? { paid: [...paid] } : {}), ...(misses.length ? { misses } : {}) });
    else clearSession();
  }, [items, index, results, exercise, item, job, log, paid, misses]);

  // Zurück-Geste: Sitzung nicht einfach schließen, sondern nachfragen
  const finished = !item;
  useBackLayer(true, onExit, () => {
    if (finished || confirmExit) return false;
    setConfirmExit(true);
    return true;
  });
  const busy = useRef(false);
  /** Nur Skills in der täglichen Übung werden gewertet. */
  const counts = (s: SkillId) => isDaily(s, settings, states);
  const askExit = () => (finished ? onExit() : setConfirmExit(true));

  /** Lohn der Rechenstadt. Läuft vor dem Speichern des Lernstands: Bis hierher zählt der alte Stand. */
  const payCity = async (o: ExerciseOutcome): Promise<void> => {
    estimates.current = settings.field;
    if (!exercise || !item || !city) return;
    const before = states.get(item.skillId);
    const r: TaskResult = {
      skillId: item.skillId,
      level: exercise.difficulty,
      solved: o.solved,
      wrongSteps: o.wrongSteps,
      hint: o.maxHintLevel,
      due: isDaily(item.skillId, settings, states) && !!before && before.phase !== 'new' && before.due <= o.finishedAt,
    };
    // Beim Schnuppern gibt es weder Treffer noch neue Wesen
    const hunting = job?.kind === 'hunt';
    const scored = job?.kind !== 'trial' && (hunting || exercise.skills.some(counts));
    const passed = strict ? taskPassed(r, wrongAllowed(city, mode, o.finishedAt)) : r.solved;
    const schemes = [...usedSchemes.current];
    const protocol: ProtocolEntry | undefined =
      mode.risk && !passed ? { at: o.finishedAt, generator: exercise.generatorId, level: exercise.difficulty, instruction: exercise.instruction, start: 'start' in exercise ? exercise.start.latex : '', lines: o.lines.map((l) => ({ latex: l.latex, verdict: l.verdict })) } : undefined;
    let happened: readonly CreatureEvent[] = [];
    let pay = 0;
    let entries: readonly JobEntry[] = log;
    let result: JobSummary | undefined;
    const last = index + 1 >= items.length;
    const news = await updateCity((c, world, now) => {
      const p = payTask(c, world, r, mode, now);
      pay = p.pay;
      const entry: JobEntry = { skillId: r.skillId, passed, hint: r.hint, pay, ...(schemes.length ? { scheme: true } : {}), ...(!passed && o.bugs[0] ? { bug: o.bugs[0] } : {}), ...(protocol ? { protocol } : {}) };
      entries = [...log, entry];
      let town = noteAttempt(p.city, job, entry);
      if (r.solved) town = noteSchemes(town, r.skillId, schemes, r.hint === 0, now);
      if (scored) {
        const dodged = o.solved && o.maxHintLevel < 3 ? Object.keys(town.creatures ?? {}).filter((id) => town.creatures![id]!.at && couldSlip(exercise, id)) : [];
        const n = creatureTask(town, world, { skillId: r.skillId, slips: o.bugs, dodged }, now);
        town = n.city;
        happened = n.events;
      }
      if (!job || !last) return town;
      const f = finishJob(town, world, job, entries, now);
      result = f.summary;
      return f.city;
    }, last && !!job && job.kind !== 'trial');
    usedSchemes.current = new Set();
    setPaid(new Set());
    setEvents((x) => [...x, ...happened]);
    setLastNews({ events: happened, pay: strict ? 0 : pay, streak: bumpStreak(passed && o.solved) });
    setLog(entries);
    if (result) setSummary(result);
    if (news.length) setReached((x) => [...x, ...news]);
  };

  const done = async (o: ExerciseOutcome) => {
    if (busy.current) return; // Doppeltipp auf „Weiter“
    busy.current = true;
    try {
      await finishTask(o);
    } finally {
      busy.current = false;
    }
  };

  /** Rückblick führen und am Ende der Sitzung eine ähnliche Aufgabe anhängen. */
  const review = (o: ExerciseOutcome): MissNote | undefined => {
    retry.current = undefined;
    if (!exercise || !item) return undefined;
    if (isPassed(o)) {
      setMisses((x) => x.map((m) => (m.note.generatorId === exercise.generatorId ? { ...m, fixed: true } : m)));
      return undefined;
    }
    const note = missNote(exercise, item, o, settings.intervalStyle);
    // Ein misslungener zweiter Versuch ersetzt den Eintrag des ersten nicht
    if (note) setMisses((x) => [...x, { note }]);
    // Etappen der Stadt bleiben kurz, und die Probe „Kann ich schon“ hat genau zwei Aufgaben
    if (!job && item.reason !== 'retry' && item.reason !== 'check' && items.filter((i) => i.reason === 'retry').length < MAX_RETRIES) {
      const again = similarTask(item, 'retry');
      if (again) {
        retry.current = again;
        setItems((xs) => [...xs, again]);
      }
    }
    return note;
  };
  const dropRetry = () => {
    const again = retry.current;
    if (again) setItems((xs) => xs.filter((x) => x !== again));
    retry.current = undefined;
  };

  /** „Kann ich schon“: zwei Aufgaben auf Stufe 3, beide geschafft ⇒ aufgenommen ohne Einstieg. */
  const finishCheck = async (o: ExerciseOutcome) => {
    checkOk.current &&= isPassed(o);
    const skill = item!.skillId;
    if (items[index + 1]?.reason !== 'check') {
      const ok = checkOk.current;
      checkOk.current = true;
      if (ok && store) {
        await applyPlacement(store, scheduler, [skill], o.finishedAt);
        await saveSettings(withDaily(settings, [skill]));
        await reload();
        const news = await updateCity((c) => c);
        if (news.length) setReached((x) => [...x, ...news]);
      }
      setChecked({ skill, ok });
      setTried((x) => (ok ? x.filter((id) => id !== skill) : isDaily(skill, settings, states) || x.includes(skill) ? x : [...x, skill]));
    }
    setLastRating(undefined);
    setLastTest(true);
    clearDraft();
    setIndex((i) => i + 1);
  };

  const finishTask = async (o: ExerciseOutcome) => {
    await payCity(o);
    const note = review(o);
    if (exercise && item && job?.kind !== 'trial' && counts(item.skillId)) {
      const trap = trapBug(exercise.generatorId);
      const fresh = await updateField((f) => noteFieldTask(f, { skillId: item.skillId, generatorId: exercise.generatorId, size: exercise.size ?? 'small', solved: isPassed(o) && (!trap || o.wrongSteps === 0), ...(trap ? { trap } : {}) }));
      if (fresh.length) setReached((x) => [...x, ...fresh]);
    }
    if (item?.reason === 'check') return finishCheck(o);
    // Abnahme mit Risiko: Nur die Stadt kann fallen, der Lernstand bleibt unberührt
    if (mode.risk) {
      setLastRating(undefined);
      setLastTest(false);
      clearDraft();
      setIndex((i) => i + 1);
      return;
    }
    // Nicht in der täglichen Übung: üben ja, speichern nein (kein FSRS, keine Statistik, kein Fehlerprofil)
    if (exercise && !exercise.skills.some(counts)) {
      if (item && !tried.includes(item.skillId)) setTried((x) => [...x, item.skillId]);
      setTested((n) => n + 1);
      setLastRating(undefined);
      setLastTest(true);
      clearDraft();
      setIndex((i) => i + 1);
      return;
    }
    setLastTest(false);
    if (store && exercise) {
      const learned = exercise.skills.filter(counts);
      const r = await recordAttempt(store, scheduler, learned.length === exercise.skills.length ? exercise : { ...exercise, skills: learned }, o, note);
      setResults((x) => [...x, r.rating]);
      setLastRating(r.rating);
      // Mini-Lektion, wenn ein Fehlermuster zum dritten Mal in 14 Tagen auftritt
      let lessonOpened = false;
      // Etappen bleiben kurz: keine eingeschobenen Lektionen und Karten
      if (!job && o.bugs.length) {
        const events = await store.bugEvents();
        for (const b of o.bugs) {
          const count = events.filter((e) => e.patternId === b && o.finishedAt - e.at <= LESSON_WINDOW_MS).length;
          if (count >= LESSON_THRESHOLD && !lessonsShown.current.has(b)) {
            lessonsShown.current.add(b);
            setLesson({ patternId: b, count });
            lessonOpened = true;
            break;
          }
        }
      }
      // Sonst: kurzer Fehler-Check mit einer ähnlichen Aufgabe direkt danach (nicht im Bug-Hunt – dort ist der Fehler vorgegeben)
      const own = !job && exercise.mode !== 'bug-hunt' ? o.bugs.find((b) => !quickShown.current.has(b) && !lessonsShown.current.has(b) && registry.bugPattern(b)) : undefined;
      if (!lessonOpened && own && settings.bugCheck !== false) {
        quickShown.current.add(own);
        setQuick(own);
      }
      // Gesetzeskarten: Fehlermuster ziehen ihre Karte vor; danach höchstens 2 passende Karten einstreuen
      await bringLawsForward(store, o.bugs, o.finishedAt);
      if (!job && lawsShown.current < MAX_LAWS_PER_SESSION) {
        const skillStates = new Map([...states, ...r.states]);
        const related = dueLaws(await store.lawStates(), skillStates, nowMs(), 1, 50, (l) => isLawOutOfPlan(l, settings)).find((d) => d.law.skills.some((s) => exercise.skills.includes(s)));
        if (related) {
          lawsShown.current++;
          setPendingLaw(related);
        }
      }
      await reload();
      // Der neue Lernstand kann Meilensteine auslösen (Nebel vertrieben)
      const news = await updateCity((c) => c);
      if (news.length) setReached((x) => [...x, ...news]);
    }
    clearDraft();
    setIndex((i) => i + 1);
  };

  const finishLaw = async (rating: Rating, kind: string, ms: number) => {
    if (store && pendingLaw) {
      await recordLawReview(store, scheduler, pendingLaw.law, pendingLaw.state, rating, kind, nowMs(), ms);
      if (kind !== 'none') await updateCity((c, _w, now) => noteLawCard(c, pendingLaw.law.id, !!pendingLaw.state, now).city);
    }
    setPendingLaw(undefined);
    await reload();
  };

  const finishLesson = (practice: boolean) => {
    const anchor = items[index - 1] ?? item;
    if (practice && lesson && anchor) {
      dropRetry();
      const extra = contrastItems(lesson.patternId, anchor.skillId, (s) => states.get(s), settings);
      setItems((xs) => [...xs.slice(0, index), ...extra, ...xs.slice(index)]);
    }
    setLesson(undefined);
  };

  const finishQuick = (practice: boolean) => {
    const anchor = items[index - 1];
    if (practice && quick && anchor) {
      dropRetry();
      const gen = registry.generator(anchor.generatorId);
      const mode = gen?.modes.includes('scratchpad') ? 'scratchpad' : anchor.mode;
      const similar: PlannedItem = { skillId: anchor.skillId, generatorId: anchor.generatorId, mode, difficulty: anchor.difficulty, reason: 'bug-focus', focusBug: quick };
      setItems((xs) => [...xs.slice(0, index), similar, ...xs.slice(index)]);
    }
    setQuick(undefined);
  };

  // Eigene Schemata zu dieser Aufgabe; in Abnahme und Prüfung bleiben sie im Archiv
  const applicable = item && city && !strict ? schemesFor(item.skillId).filter((s) => ownsScheme(city, s.id)) : [];
  const help = exercise?.help && !strict ? schemeById(exercise.help) : undefined;
  const rules: TaskRules = {
    strict,
    ...(help ? { help: { title: help.title, icon: help.icon, open: () => setScheme(help.id) } } : {}),
    ...(exercise?.estimate && !strict ? { estimate: { ask: asksEstimate(estimates.current, exercise.seed), note: (hit: boolean) => void updateField((f) => noteEstimate(f, hit)) } } : {}),
    tries: 1 + wrongAllowed(city, mode, nowMs()),
    ...(city && exercise && hintsCost(job)
      ? {
          shop: {
            coins: city.coins,
            paid,
            price: (level) => hintPrice(city, world, exercise.difficulty, level, nowMs()),
            passes: (level) => passesOf(city, `hint${level}`).filter((l) => l >= exercise.difficulty).length,
            buy: async (level, withPass) => {
              let ok = false;
              await updateCity((c, w, now) => {
                if (withPass) {
                  const pass = bestPass(c, `hint${level}`, exercise.difficulty);
                  ok = pass !== undefined;
                  return pass !== undefined ? dropPass(c, `hint${level}`, pass) : c;
                }
                const cost = hintPrice(c, w, exercise.difficulty, level, now);
                ok = c.coins >= cost;
                return ok ? { ...c, coins: c.coins - cost } : c;
              });
              if (ok) setPaid((s) => new Set([...s, level]));
              return ok;
            },
          },
        }
      : {}),
  };

  const header = (title?: string, subtitle?: string) => {
    const skill = item ? (registry.skill(item.skillId)?.title ?? '') : '';
    // Im Einstieg und beim zweiten Versuch zuerst der Anlass: Auf dem Handy wird hinten abgeschnitten
    const reason = item ? reasonLabel(item, states.get(item.skillId)) : '';
    const sub = !item
      ? 'Sitzung abgeschlossen'
      : heading
        ? `${heading.sub} · ${skill} · Stufe ${item.difficulty}`
        : item.reason === 'check'
          ? `Kann ich schon? · ${skill} · Stufe ${item.difficulty}`
          : counts(item.skillId)
            ? [item.reason === 'entry' || item.reason === 'new-skill' || item.reason === 'retry' ? [reason, skill] : [skill, reason], `Stufe ${item.difficulty}`].flat().join(' · ')
            : `${isSkillLearning(item.skillId, settings) ? 'Ausprobieren' : 'Test'} – nicht gewertet · ${skill}`;
    return (
      <SessionHeader
        title={title ?? heading?.title ?? (item ? MODE_LABEL[item.mode] : 'Fertig')}
        sub={settings.focusMode ? undefined : (subtitle ?? sub)}
        index={index}
        count={items.length}
        menu={menuItems}
        // Im Blitz geht es um Tempo, dort gibt es kein Blatt
        action={exercise && exercise.mode !== 'blitz' && !needsIntro && !lesson && !quick && !pendingLaw ? <NotesButton pad={{ kind: 'task', exercise, check: !strict }} /> : undefined}
        onExit={askExit}
      />
    );
  };

  const dialog = confirmExit && (
    <ConfirmDialog
      title="Sitzung beenden?"
      text={mode.risk ? 'Das Risiko bleibt stehen: Erledigte Aufgaben zählen, und bei der nächsten Abnahme geht es mit den übrigen weiter.' : 'Erledigte Aufgaben und dein Entwurf sind gespeichert. Auf der Startseite im Training machst du dort weiter, wo du aufgehört hast.'}
      confirm="Beenden"
      cancel="Weiter üben"
      onConfirm={() => {
        setConfirmExit(false);
        onExit();
      }}
      onCancel={() => setConfirmExit(false)}
    />
  );

  if (quick && !lesson) {
    return (
      <div className="flex h-full flex-col">
        {dialog}
        {header('Fehler-Check', registry.bugPattern(quick)?.title)}
        <div className="min-h-0 flex-1">
          <MiniLesson patternId={quick} count={1} variant="quick" onContinue={finishQuick} />
        </div>
      </div>
    );
  }

  if (pendingLaw && !lesson) {
    return (
      <div className="flex h-full flex-col">
        {dialog}
        {header('Gesetzeskarte', `${pendingLaw.law.code} · ${pendingLaw.law.title}`)}
        <div className="min-h-0 flex-1">
          <SwipeArea className="h-full">
            <LawReview law={pendingLaw.law} state={pendingLaw.state} onDone={(r, k, ms) => void finishLaw(r, k, ms)} />
          </SwipeArea>
        </div>
      </div>
    );
  }

  if (lesson) {
    return (
      <div className="flex h-full flex-col">
        {dialog}
        {header('Mini-Lektion', registry.bugPattern(lesson.patternId)?.title)}
        <div className="min-h-0 flex-1">
          <MiniLesson patternId={lesson.patternId} count={lesson.count} onContinue={finishLesson} />
        </div>
      </div>
    );
  }

  if (!item) {
    if (summary)
      return (
        <div className="flex h-full flex-col">
          {header('Etappe beendet', heading?.title)}
          <JobResult summary={summary} strict={strict} reached={reached} events={events} misses={misses} {...(next ? { next } : {})} onExit={onExit} {...(onTry ? { onTry } : {})} />
        </div>
      );
    /** Weiterüben: Die Sitzung geht mit den neuen Aufgaben weiter. */
    const goOn = (more: readonly PlannedItem[]) => setItems((xs) => [...xs, ...more]);
    return (
      <div className="flex h-full flex-col">
        {dialog}
        {header()}
        <SessionEnd
          results={results}
          tested={tested}
          earned={log.reduce((sum, e) => sum + e.pay, 0)}
          events={events}
          reached={reached}
          tried={tried}
          misses={misses}
          check={checked}
          onPractice={(n) => {
            const again = similarTask(n, 'practice');
            if (again) goOn([again]);
          }}
          onCheck={(id) => goOn(checkItems(id, settings))}
          onExit={onExit}
        />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {dialog}
      {header()}
      {(lastRating !== undefined || lastTest || !!lastNews) && index > 0 && !settings.focusMode && (
        <div className="shrink-0 bg-surface2 px-4 py-1 text-xs text-muted">
          <div className="flex items-center justify-between gap-3">
            <span>
              {mode.risk ? `Bisher richtig: ${log.filter((e) => e.passed).length} von ${log.length}` : `Letzte Aufgabe: ${lastTest || lastRating === undefined ? 'nur ausprobiert – nicht gewertet' : RATING_LABEL[lastRating]}`}
            </span>
            {lastNews && lastNews.pay > 0 && <Sparkle pay={lastNews.pay} streak={lastNews.streak} calm={settings.reducedMotion === true} />}
          </div>
          {/* Höchstens eine Meldung nach einer Aufgabe, der Rest steht am Ende der Sitzung */}
          {topNews(lastNews?.events).map((e) => (
            <div key={e.id} className={e.kind === 'slip' || e.kind === 'escaped' ? 'text-warn' : 'text-ok'} data-testid="creature-line">
              {creatureLine(e)}
            </div>
          ))}
        </div>
      )}
      {/* Bei großen Zahlen steht die passende Hilfe schon neben der Aufgabe */}
      {applicable.length > 0 && !needsIntro && !help && (
        <div className="flex shrink-0 gap-2 overflow-x-auto border-b border-line px-3 py-1.5">
          {applicable.map((s) => (
            <button key={s.id} type="button" onClick={() => setScheme(s.id)} className="min-h-9 shrink-0 rounded-full border border-line px-3 text-xs font-medium active:bg-surface2" data-testid={`scheme-${s.id}`}>
              {s.icon} Schema: {s.title}
            </button>
          ))}
        </div>
      )}
      {scheme && <SchemeSheet key={scheme} id={scheme} onUse={() => usedSchemes.current.add(scheme)} onClose={() => setScheme(undefined)} />}
      {item?.reason === 'new-skill' && isNewSkill && !settings.focusMode && practiceUse(item.skillId) && (
        <div className="shrink-0 border-b border-line bg-violet/5 px-4 py-1.5 text-xs" data-testid="skill-use">
          <span className="font-medium text-violet">Wofür?</span> {practiceUse(item.skillId)}
        </div>
      )}
      {warned && !needsIntro && (
        <details className="shrink-0 border-b border-line bg-warn/10 px-4 py-1.5 text-sm" data-testid="bug-warning">
          <summary className="cursor-pointer">
            <span className="font-medium text-warn">Zuletzt zweimal passiert:</span> {warned.title}
          </summary>
          <div className="mt-1 overflow-x-auto">
            <span className="text-muted">Richtig ist</span> <MathStatic latex={warned.correctLaw} />
          </div>
          <p className="pb-1 text-xs text-muted">
            <RichText text={warned.misconception} />
          </p>
        </details>
      )}
      {hintSheet && hintSection && (
        <button type="button" onClick={() => nav.openSheet(hintSheet.id, hintSection.id)} className="shrink-0 border-b border-line bg-accent/5 px-4 py-1.5 text-left text-xs" data-testid="sheet-hint">
          <span className="font-medium text-accent">Neu:</span> {registry.skill(item!.skillId)?.title} – Themenkarte {hintSheet.title}, {hintSection.title} ›
        </button>
      )}
      <div className="min-h-0 flex-1">
        {sheetOpen && introSheet ? (
          <SheetLayer sheet={introSheet} onDone={markSeen} />
        ) : needsIntro && introSheet ? (
          <SheetIntro sheet={introSheet} onOpen={() => setSheetOpen(true)} onSkip={markSeen} />
        ) : exercise ? (
          <SwipeArea className="h-full">
            <FormulaPressArea className="h-full">
              <TaskRulesProvider value={rules}>
                <ExerciseView exercise={exercise} onDone={(o) => void done(o)} />
              </TaskRulesProvider>
            </FormulaPressArea>
          </SwipeArea>
        ) : (
          <div className="p-6 text-center text-muted">
            Für diesen Eintrag ließ sich keine Aufgabe erzeugen.
            <Button tone="ghost" className="mt-3 w-full" onClick={() => setIndex((i) => i + 1)}>
              Überspringen
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
