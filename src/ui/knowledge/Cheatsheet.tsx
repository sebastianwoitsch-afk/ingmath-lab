/** Mein Merkzettel: angeheftete Karten und Schemata auf einer Seite, zum Wiederholen und Drucken. */
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../../app/context';
import { movePin, pinsOf, togglePin, type Pin } from '../../app/services/personal';
import { SchemeSheet } from '../city/SchemeSheet';
import { MathStatic, RichText } from '../math/MathStatic';
import { Button } from '../primitives';
import { useKnowledgeNav } from './nav';

const lineOf = (p: Pin): string => (p.kind === 'scheme' ? p.scheme.faster : (p.note ?? p.law.mnemonics[0]?.text ?? ''));

function Entry({ pin, print = false }: { pin: Pin; print?: boolean }) {
  return (
    <>
      <div className="text-sm font-semibold">{pin.kind === 'law' ? `${pin.law.code} · ${pin.law.title}` : `${pin.scheme.icon} ${pin.scheme.title}`}</div>
      <div className={print ? '' : 'overflow-x-auto'}>{pin.kind === 'law' ? <MathStatic latex={pin.law.statement} fit /> : <RichText text={pin.scheme.form} />}</div>
      {pin.kind === 'law' && <div className="text-xs text-muted">{pin.law.conditionsText}</div>}
      {lineOf(pin) && (
        <div className="mt-0.5 text-sm">
          {pin.kind === 'law' && pin.note ? '✍️ ' : ''}
          <RichText text={lineOf(pin)} />
        </div>
      )}
    </>
  );
}

export function Cheatsheet() {
  const { settings, saveSettings } = useApp();
  const nav = useKnowledgeNav();
  const pins = pinsOf(settings);
  const [scheme, setScheme] = useState<string>();
  const [hide, setHide] = useState(false);
  const [open, setOpen] = useState<readonly string[]>([]);
  if (!pins.length)
    return (
      <div className="mt-6 rounded-2xl border border-dashed border-line p-5 text-center" data-testid="cheatsheet">
        <div className="text-3xl">📌</div>
        <p className="mt-2 font-medium">Dein Merkzettel ist noch leer</p>
        <p className="mt-1 text-sm text-muted">Öffne eine Karte oder ein Rechenschema und tipp oben auf die Stecknadel. Es erscheint dann hier, zusammen mit deiner eigenen Eselsbrücke.</p>
      </div>
    );
  return (
    <div data-testid="cheatsheet">
      <p className="mt-3 text-sm text-muted">{pins.length === 1 ? '1 Eintrag' : `${pins.length} Einträge`}. Ob du so einen Zettel in die Klausur mitnehmen darfst, steht in deinen Prüfungsregeln.</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Button
          tone="ghost"
          onClick={() => {
            setHide(!hide);
            setOpen([]);
          }}
        >
          {hide ? 'Alles zeigen' : 'Abfragen'}
        </Button>
        <Button tone="ghost" onClick={() => window.print()}>
          🖨️ Drucken
        </Button>
      </div>
      <ol className="mt-3 space-y-2">
        {pins.map((p, i) => (
          <li key={p.key} className="rounded-2xl border border-line bg-surface p-3" data-testid="pin-entry">
            {hide && !open.includes(p.key) ? (
              <button type="button" className="flex min-h-11 w-full items-center justify-between gap-2 text-left" onClick={() => setOpen([...open, p.key])}>
                <span className="font-medium">{p.kind === 'law' ? p.law.title : `${p.scheme.icon} ${p.scheme.title}`}</span>
                <span className="shrink-0 text-sm text-accent">Weißt du es noch?</span>
              </button>
            ) : (
              <button type="button" className="block w-full text-left" onClick={() => (p.kind === 'law' ? nav.openLaw(p.law.id) : setScheme(p.scheme.id))}>
                <Entry pin={p} />
              </button>
            )}
            {!hide && (
              <div className="mt-1 flex justify-end gap-1 text-sm text-accent">
                <button type="button" className="h-10 w-10 rounded-lg disabled:text-muted/40" disabled={i === 0} aria-label="Nach oben" onClick={() => void saveSettings(movePin(settings, p.key, -1))}>
                  ↑
                </button>
                <button type="button" className="h-10 w-10 rounded-lg disabled:text-muted/40" disabled={i === pins.length - 1} aria-label="Nach unten" onClick={() => void saveSettings(movePin(settings, p.key, 1))}>
                  ↓
                </button>
                <button type="button" className="h-10 rounded-lg px-2 text-muted" onClick={() => void saveSettings(togglePin(settings, p.key))}>
                  Abnehmen
                </button>
              </div>
            )}
          </li>
        ))}
      </ol>
      {scheme && <SchemeSheet id={scheme} onClose={() => setScheme(undefined)} />}
      {createPortal(
        <div className="print-only" aria-hidden>
          <h1>Mein Merkzettel</h1>
          <div className="print-columns">
            {pins.map((p) => (
              <section key={p.key}>
                <Entry pin={p} print />
              </section>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
