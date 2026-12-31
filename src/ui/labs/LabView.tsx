/**
 * Bidirektionales Lab: Slider → Formel + Grafik; eigene Formel → Slider + Grafik.
 * Farbrollen verbinden Formelteile und geometrische Teile.
 */
import { FunctionPlot } from '../math/FunctionPlot';
import { LAB_TRY } from '@core/city';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toLatex, withDecimalDisplay } from '@core/math/latex';
import type { LabModel, LabShape, TermRole } from '@core/plugin/lab';
import { asLatex } from '@core/math/types';
import type { KeypadSpec } from '@core/plugin/keypad';
import { useApp } from '../../app/context';
import { adapter } from '../../app/registry';
import { Keypad } from '../keypad/Keypad';
import { MathField, type MathFieldHandle } from '../math/MathField';
import { MathStatic } from '../math/MathStatic';
import { LabSound } from './LabSound';
import { fitLabel, labText } from './lab-text';
import { Button } from '../primitives';

const ROLE_COLOR: Record<TermRole, string> = {
  base: 'var(--c-accent)',
  exponent: 'var(--c-warn)',
  'factor-a': 'var(--c-accent)',
  'factor-b': 'var(--c-violet)',
  'cross-term': 'var(--c-bad)',
  result: 'var(--c-ok)',
  muted: 'var(--c-muted)',
};

function Shape({ s, width }: { s: LabShape; width: number }) {
  const c = ROLE_COLOR[s.role];
  switch (s.type) {
    case 'rect':
      return (
        <g>
          <rect x={s.x} y={s.y} width={s.w} height={s.h} rx={4} fill={c} fillOpacity={s.role === 'muted' ? 0.08 : 0.28} stroke={c} strokeWidth={1.5} />
          {s.label && s.w >= 24 && s.h >= 18 && (
            <text x={s.x + s.w / 2} y={s.y + s.h / 2 + 5} fill={s.role === 'muted' ? 'var(--c-text)' : c} fontSize={14} textAnchor="middle" fontFamily="ui-sans-serif, system-ui">
              {labText(s.label)}
            </text>
          )}
        </g>
      );
    case 'grid':
      return (
        <g>
          {Array.from({ length: s.rows * s.cols }, (_, i) => (
            <rect key={i} x={s.x + (i % s.cols) * s.cell} y={s.y + Math.floor(i / s.cols) * s.cell} width={s.cell} height={s.cell} fill={c} fillOpacity={0.14} stroke={c} strokeWidth={1} />
          ))}
        </g>
      );
    case 'segment':
      return <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={c} strokeWidth={2} strokeLinecap="round" />;
    case 'label': {
      const { lines, size } = fitLabel(labText(s.text), 2 * Math.min(s.x, width - s.x) - 6);
      return (
        <>
          {lines.map((line, i) => (
            <text key={i} x={s.x} y={s.y + (i - (lines.length - 1) / 2) * 16} fill={c} fontSize={size} textAnchor="middle" fontFamily="ui-sans-serif, system-ui">
              {line}
            </text>
          ))}
        </>
      );
    }
  }
}

/**
 * Zählt ein Lab als ausprobiert: 30 Sekunden offen und drei verschiedene Einstellungen,
 * auf denen man kurz stehen bleibt (ein Zug am Regler zählt also einmal).
 */
function useLabTry(id: string, params: Readonly<Record<string, number>>): { readonly done: boolean; readonly seconds: number; readonly tried: number } {
  const { settings, saveSettings } = useApp();
  const known = settings.labsTried?.includes(id) === true;
  const [seconds, setSeconds] = useState(0);
  const [seen, setSeen] = useState<readonly string[]>([]);
  const start = useRef(JSON.stringify(params));
  const key = JSON.stringify(params);
  useEffect(() => {
    if (known) return;
    const t = window.setInterval(() => document.visibilityState === 'visible' && setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [known]);
  useEffect(() => {
    if (known || key === start.current) return;
    const t = window.setTimeout(() => setSeen((x) => (x.includes(key) ? x : [...x, key])), 500);
    return () => clearTimeout(t);
  }, [known, key]);
  const ready = seconds >= LAB_TRY.seconds && seen.length >= LAB_TRY.settings;
  useEffect(() => {
    if (!known && ready) void saveSettings({ ...settings, labsTried: [...(settings.labsTried ?? []), id] });
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  return { done: known || ready, seconds: Math.min(LAB_TRY.seconds, seconds), tried: Math.min(LAB_TRY.settings, seen.length) };
}

export function LabView({ model, keypad, onBack }: { model: LabModel; keypad: KeypadSpec; onBack: () => void }) {
  const { settings, city } = useApp();
  const [editing, setEditing] = useState(false);
  const [params, setParams] = useState<Record<string, number>>(() => Object.fromEntries(model.params.map((p) => [p.key, p.initial])));
  const [msg, setMsg] = useState<string>();
  const lab = useLabTry(model.id, params);
  const field = useRef<MathFieldHandle>(null);
  const term = useMemo(() => model.toTerm(params), [model, params]);
  const shown = withDecimalDisplay(!!model.decimals, () => toLatex(term));
  const scene = useMemo(() => model.scene(params), [model, params]);

  const applyFormula = () => {
    const parsed = adapter.parse(asLatex(field.current?.getValue() ?? ''));
    if (!parsed.ok) return setMsg('Formel nicht lesbar.');
    // Unverändert abgeschickt: Die Regler passen schon
    if (toLatex(parsed.term.ast) === toLatex(term)) {
      setMsg(undefined);
      return setEditing(false);
    }
    const p = model.fromTerm(parsed.term.ast);
    if (!p) return setMsg('Diese Formel passt nicht zu diesem Lab (z. B. Zahlen außerhalb der Slider).');
    setMsg(undefined);
    setParams({ ...p });
    setEditing(false);
  };

  return (
    <div className="flex h-full flex-col">
      <header className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-2">
        <button type="button" onClick={onBack} aria-label="Zurück" className="flex h-11 w-11 items-center justify-center rounded-xl text-xl text-muted">
          ←
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">{model.title}</div>
          {city && (
            <div className={`text-xs ${lab.done ? 'text-ok' : 'text-muted'}`} data-testid="lab-try">
              {lab.done ? '🎓 Ausprobiert: Forschung ist 1 % günstiger' : `🎓 Ausprobieren: ${lab.seconds} von ${LAB_TRY.seconds} s, ${lab.tried} von ${LAB_TRY.settings} Einstellungen`}
            </div>
          )}
        </div>
      </header>
    <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-8">
      <div className="mt-3 rounded-2xl border border-line bg-surface p-3">
        {scene.plot && <FunctionPlot spec={scene.plot} label={`${model.title}: ${toLatex(term)}`} />}
        {scene.shapes.length > 0 && (
          <svg viewBox={`0 0 ${scene.width} ${scene.height}`} className="h-auto w-full" role="img" aria-label={`${model.title}: ${toLatex(term)}`}>
            {scene.shapes.map((s, i) => (
              <Shape key={i} s={s} width={scene.width} />
            ))}
          </svg>
        )}
      </div>

      <div className="mt-3 rounded-2xl border border-line bg-surface p-3 text-center">
        <MathStatic latex={shown} className={shown.length > 45 ? '!text-base' : '!text-2xl'} />
      </div>
      {model.sound && <LabSound tone={model.sound(params)} />}

      <div className="mt-3 space-y-3">
        {model.params.map((p) => (
          <label key={p.key} className="block">
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-muted">{p.key === 'op' ? 'Gesetz' : p.label}</span>
              <span className="font-semibold tabular-nums">{p.key === 'op' ? ['Produkt', 'Quotient', 'Potenz'][params[p.key]!] : labText(String(params[p.key]))}</span>
            </div>
            <input
              type="range"
              min={p.min}
              max={p.max}
              step={p.step}
              value={params[p.key]}
              onChange={(e) => setParams((x) => ({ ...x, [p.key]: Number(e.target.value) }))}
              className="h-11 w-full accent-[var(--c-accent)]"
            />
          </label>
        ))}
      </div>

      {!model.fixedFormula && <div className="mt-4">
        {editing ? (
          <>
            <div className="mb-1 text-xs text-muted">Formel ändern – die Grafik folgt:</div>
            <MathField ref={field} initial={shown} ariaLabel="Lab-Formel" onEnter={applyFormula} />
          </>
        ) : (
          <Button tone="ghost" className="w-full" onClick={() => setEditing(true)}>
            ✎ Formel selbst eingeben
          </Button>
        )}
        {msg && <p className="mt-1 text-sm text-warn">{msg}</p>}
      </div>}
    </div>
      {editing && (
        <Keypad spec={keypad} variables={['a', 'x', 'b']} field={() => field.current} haptics={settings.haptics} onSubmit={applyFormula} submitLabel="Zeigen" />
      )}
    </div>
  );
}
