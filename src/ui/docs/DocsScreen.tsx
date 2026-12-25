/**
 * Eingebaute Dokumentation (Reiter „Mehr“ → Dokumentation): Inhaltsverzeichnis, Suche und
 * aufklappbare Kapitel. Zahlen zu Bereichen und Skills kommen live aus dem Register.
 */
import { useMemo, useRef, useState } from 'react';
import { APP_VERSION, registry } from '../../app/registry';
import { RichText } from '../math/MathStatic';
import { useBackLayer } from '../nav/backstack';
import { DOC_SECTIONS, type DocBlock, type DocSection } from './content';

const plain = (b: DocBlock): string => {
  if ('p' in b) return b.p;
  if ('h' in b) return b.h;
  if ('tip' in b) return b.tip;
  if ('list' in b) return b.list.join(' ');
  if ('steps' in b) return b.steps.join(' ');
  if ('table' in b) return b.table.flat().join(' ');
  return registry
    .modules()
    .map((m) => m.manifest.title)
    .join(' ');
};

/** Treffer der Suche: Kapitel, deren Titel oder Text alle Suchwörter enthält. */
export function searchDocs(query: string, sections: readonly DocSection[] = DOC_SECTIONS): DocSection[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [...sections];
  return sections.filter((s) => {
    const text = `${s.title} ${s.blocks.map(plain).join(' ')}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}

function ModulesTable() {
  const mods = registry.modules();
  const skills = mods.reduce((n, m) => n + m.skills.length, 0);
  const laws = mods.reduce((n, m) => n + (m.laws?.length ?? 0), 0);
  const labs = mods.reduce((n, m) => n + (m.labs?.length ?? 0), 0);
  return (
    <div className="mt-2">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted">
            <th className="py-1 font-normal">Bereich</th>
            <th className="py-1 text-right font-normal">Skills</th>
            <th className="py-1 text-right font-normal">Karten</th>
            <th className="py-1 text-right font-normal">Labs</th>
          </tr>
        </thead>
        <tbody>
          {mods.map((m) => (
            <tr key={m.manifest.id} className="border-t border-line">
              <td className="py-1.5 pr-2">{m.manifest.title}</td>
              <td className="py-1.5 text-right">{m.skills.length}</td>
              <td className="py-1.5 text-right">{m.laws?.length ?? 0}</td>
              <td className="py-1.5 text-right">{m.labs?.length ?? 0}</td>
            </tr>
          ))}
          <tr className="border-t border-line font-semibold">
            <td className="py-1.5">Zusammen</td>
            <td className="py-1.5 text-right">{skills}</td>
            <td className="py-1.5 text-right">{laws}</td>
            <td className="py-1.5 text-right">{labs}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function Block({ b }: { b: DocBlock }) {
  if ('p' in b)
    return (
      <p className="mt-2 text-sm leading-relaxed">
        <RichText text={b.p} terms />
      </p>
    );
  if ('h' in b) return <h4 className="mt-4 text-sm font-semibold">{b.h}</h4>;
  if ('tip' in b)
    return (
      <p className="mt-2 rounded-xl border border-accent/30 bg-accent/5 px-3 py-2 text-sm">
        <b className="text-accent">Tipp:</b> <RichText text={b.tip} />
      </p>
    );
  if ('list' in b)
    return (
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
        {b.list.map((x, i) => (
          <li key={i}>
            <RichText text={x} terms />
          </li>
        ))}
      </ul>
    );
  if ('steps' in b)
    return (
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed">
        {b.steps.map((x, i) => (
          <li key={i}>
            <RichText text={x} />
          </li>
        ))}
      </ol>
    );
  if ('table' in b)
    return (
      <dl className="mt-2 divide-y divide-line rounded-xl border border-line text-sm">
        {b.table.map(([k, v], i) => (
          <div key={i} className="px-3 py-2">
            <dt className="font-medium">
              <RichText text={k} />
            </dt>
            <dd className="mt-0.5 text-muted">
              <RichText text={v} />
            </dd>
          </div>
        ))}
      </dl>
    );
  return <ModulesTable />;
}

export function DocsScreen({ onExit }: { onExit: () => void }) {
  useBackLayer(true, onExit);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set(['overview']));
  const refs = useRef(new Map<string, HTMLDetailsElement>());
  const hits = useMemo(() => searchDocs(query), [query]);
  const searching = query.trim().length > 0;

  const jump = (id: string) => {
    setOpen((o) => new Set([...o, id]));
    setTimeout(() => refs.current.get(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };

  return (
    <div className="flex h-full flex-col">
      <header className="flex shrink-0 items-center gap-3 border-b border-line px-3 py-2">
        <button type="button" onClick={onExit} aria-label="Dokumentation schließen" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
          ✕
        </button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">Dokumentation</div>
          <div className="truncate text-xs text-muted">IngMath Lab {APP_VERSION}</div>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto px-4 pb-10 pt-3" data-testid="docs">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="In der Dokumentation suchen …"
          aria-label="In der Dokumentation suchen"
          className="min-h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm outline-none focus:border-accent"
        />
        {!searching && (
          <nav aria-label="Inhalt" className="mt-3 grid grid-cols-2 gap-1.5">
            {DOC_SECTIONS.map((s) => (
              <button key={s.id} type="button" onClick={() => jump(s.id)} className="flex min-h-10 items-center gap-2 rounded-xl border border-line bg-surface px-2.5 text-left text-[13px]">
                <span aria-hidden>{s.icon}</span>
                <span className="min-w-0 truncate">{s.title}</span>
              </button>
            ))}
          </nav>
        )}
        {searching && <p className="mt-3 text-xs text-muted">{hits.length ? `${hits.length} Kapitel gefunden` : 'Nichts gefunden – versuche ein anderes Wort.'}</p>}
        <div className="mt-3 space-y-2">
          {hits.map((s) => (
            <details
              key={s.id}
              ref={(el) => {
                if (el) refs.current.set(s.id, el);
              }}
              open={searching || open.has(s.id)}
              onToggle={(e) => {
                const isOpen = (e.currentTarget as HTMLDetailsElement).open;
                if (searching) return;
                setOpen((o) => {
                  const n = new Set(o);
                  if (isOpen) n.add(s.id);
                  else n.delete(s.id);
                  return n;
                });
              }}
              className="scroll-mt-2 rounded-2xl border border-line bg-surface p-3"
            >
              <summary className="cursor-pointer text-[15px] font-semibold">
                <span aria-hidden className="mr-1.5">
                  {s.icon}
                </span>
                {s.title}
              </summary>
              {s.blocks.map((b, i) => (
                <Block key={i} b={b} />
              ))}
            </details>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted">Fachbegriffe in dieser Dokumentation sind antippbar und öffnen das Lexikon.</p>
      </div>
    </div>
  );
}
