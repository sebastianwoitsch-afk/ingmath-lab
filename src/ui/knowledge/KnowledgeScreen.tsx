/** Formelsammlung: alle Wissenskarten mit Suche und Filtern. */
import { PrimesTable, SquaresTable, UnitsTable } from './BasicTables';
import { BinomialTable } from './BinomialTable';
import { PhiTable } from './PhiTable';
import { UnitCircleTable } from './UnitCircleTable';
import { FunctionProfiles } from './FunctionProfiles';
import { SigmaRules, TestGuide } from './StochasticsGuides';
import { isLawHidden, isLawTest } from '../../app/services/tracks';
import { useApp } from '../../app/context';
import { useMemo, useState } from 'react';
import type { Law } from '@core/knowledge/types';
import { registry } from '../../app/registry';
import { MathStatic } from '../math/MathStatic';
import { Chip, SectionTitle } from '../primitives';
import { KIND_LABEL } from './LawCard';
import { useKnowledgeNav } from './nav';
import { Cheatsheet } from './Cheatsheet';
import { Lexicon } from './Lexicon';
import { SchemesView } from './SchemesView';
import { sheetGroups } from '../../app/services/sheets';
import { SheetGroups, sheetMatches } from '../sheets/SheetList';

type Filter = 'all' | 'sheets' | Law['kind'] | 'klausur';
const FILTERS: [Filter, string][] = [
  ['all', 'Alle'],
  ['sheets', '📄 Themenkarten'],
  ['definition', 'Definitionen'],
  ['law', 'Grundgesetze'],
  ['consequence', 'Folgerungen'],
  ['shortcut', '⚡ Abkürzungen'],
  ['klausur', 'Klausur'],
];

const haystack = (l: Law): string =>
  [
    l.code,
    l.title,
    l.conditionsText,
    l.derivation?.idea ?? '',
    ...(l.derivation?.steps.map((s) => s.because) ?? []),
    ...l.mnemonics.map((m) => m.text),
    ...l.howTo,
    ...(l.mistakes ?? []),
    ...(l.outlook ?? []),
  ]
    .join(' ')
    .toLowerCase();

export function KnowledgeScreen() {
  const [view, setView] = useState<'cards' | 'schemes' | 'lexicon' | 'pins'>('cards');
  return (
    <div className="px-4 pb-6">
      <div role="tablist" aria-label="Ansicht" className="mt-3 grid grid-cols-[1fr_1.9fr_1.1fr_1.4fr] gap-0.5 rounded-xl bg-surface2 p-1">
        {(
          [
            ['cards', 'Karten'],
            ['schemes', 'Rechenschemata'],
            ['lexicon', 'Lexikon'],
            ['pins', 'Merkzettel'],
          ] as const
        ).map(([v, label]) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={view === v}
            onClick={() => setView(v)}
            className={`min-h-10 min-w-0 rounded-lg text-[13px] ${view === v ? 'bg-surface font-semibold text-accent shadow' : 'text-muted'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {view === 'cards' ? <Cards /> : view === 'schemes' ? <SchemesView /> : view === 'pins' ? <Cheatsheet /> : <Lexicon />}
    </div>
  );
}

function Cards() {
  const nav = useKnowledgeNav();
  const { settings } = useApp();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const laws = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return registry
      .allLaws()
      .filter((l) => filter !== 'sheets' && !isLawHidden(l, settings) && (filter === 'all' || (filter === 'klausur' ? l.tags.includes('klausur') : filter === 'shortcut' ? l.kind === 'shortcut' || !!l.replaces : l.kind === filter)) && (!needle || haystack(l).includes(needle)));
  }, [q, filter, settings]);
  const sheets = useMemo(() => (filter === 'all' || filter === 'sheets' ? sheetGroups((s) => sheetMatches(s, q.trim().toLowerCase())) : []), [q, filter]);

  const sheetCount = sheets.reduce((n, g) => n + g.sheets.length, 0);

  return (
    <div>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Suchen: Wurzel, Kehrwert, P3 …"
        aria-label="Wissenskarten durchsuchen"
        className="mt-3 h-11 w-full rounded-xl border border-line bg-surface px-3 text-base outline-none focus:border-accent"
      />
      <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
        {FILTERS.map(([f, label]) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`min-h-9 shrink-0 rounded-full border px-3 text-sm ${filter === f ? 'border-accent bg-accent/10 text-accent' : 'border-line text-muted'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {sheets.length > 0 && (
        <div data-testid="sheet-section">
          <SectionTitle aside={<span className="text-xs text-muted">{sheetCount} {sheetCount === 1 ? 'Karte' : 'Karten'}</span>}>Themenkarten</SectionTitle>
          <SheetGroups groups={sheets} open={filter === 'sheets' || q.trim() !== ''} />
        </div>
      )}

      {filter !== 'sheets' && (
        <>
      {([['Vorsätze und Einheiten', UnitsTable], ['Quadrat- und Kubikzahlen', SquaresTable], ['Primzahlen und Teilbarkeit', PrimesTable]] as const).map(([title, Table]) => (
        <details key={title} className="mt-2 rounded-2xl border border-line bg-surface p-3">
          <summary className="cursor-pointer text-[15px] font-medium">📋 Tafel: {title}</summary>
          <div className="mt-2">
            <Table />
          </div>
        </details>
      ))}
      <details className="mt-2 rounded-2xl border border-line bg-surface p-3">
        <summary className="cursor-pointer text-[15px] font-medium">📋 Tafel: kumulierte Binomialverteilung</summary>
        <div className="mt-2">
          <BinomialTable />
        </div>
      </details>
      <details className="mt-2 rounded-2xl border border-line bg-surface p-3">
        <summary className="cursor-pointer text-[15px] font-medium">📋 Tafel: Standardnormalverteilung Φ(z)</summary>
        <div className="mt-2">
          <PhiTable />
        </div>
      </details>
      <details className="mt-2 rounded-2xl border border-line bg-surface p-3">
        <summary className="cursor-pointer text-[15px] font-medium">📋 Tafel: Werte am Einheitskreis</summary>
        <div className="mt-2">
          <UnitCircleTable />
        </div>
      </details>
      <details className="mt-2 rounded-2xl border border-line bg-surface p-3">
        <summary className="cursor-pointer text-[15px] font-medium">📈 Steckbriefe der Grundfunktionen</summary>
        <div className="mt-2">
          <FunctionProfiles />
        </div>
      </details>
      <details className="mt-2 rounded-2xl border border-line bg-surface p-3">
        <summary className="cursor-pointer text-[15px] font-medium">📏 σ-Regeln und Quantile</summary>
        <div className="mt-2">
          <SigmaRules />
        </div>
      </details>
      <details className="mt-2 rounded-2xl border border-line bg-surface p-3">
        <summary className="cursor-pointer text-[15px] font-medium">🧪 Hypothesentest: Ablauf und Fehlerarten</summary>
        <div className="mt-2">
          <TestGuide />
        </div>
      </details>
        </>
      )}

      {registry.modules().map((m) => {
        const mine = laws.filter((l) => l.moduleId === m.manifest.id);
        if (mine.length === 0) return null;
        return (
          <div key={m.manifest.id}>
            <SectionTitle aside={<span className="text-xs text-muted">{mine.length} Karten</span>}>{m.manifest.title}</SectionTitle>
            <div className="space-y-2">
              {mine.map((l) => (
                <button key={l.id} type="button" onClick={() => nav.openLaw(l.id)} className="block w-full rounded-2xl border border-line bg-surface p-3 text-left active:bg-surface2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="w-9 shrink-0 text-xs font-semibold text-accent">{l.code}</span>
                      <span className="truncate text-[15px] font-medium">{l.title}</span>
                    </div>
                    <span className="flex shrink-0 gap-1">
                      {isLawTest(l, settings) && <Chip tone="warn">Test</Chip>}
                      {l.replaces && l.kind !== 'shortcut' && <Chip tone="ok">⚡</Chip>}
                      <Chip>{KIND_LABEL[l.kind]}</Chip>
                    </span>
                  </div>
                  <div className="mt-1 pl-11">
                    <MathStatic latex={l.statement} className="!text-base" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {laws.length === 0 && sheets.length === 0 && <p className="mt-6 text-center text-sm text-muted">Keine Karte passt zu „{q}“.</p>}
    </div>
  );
}
