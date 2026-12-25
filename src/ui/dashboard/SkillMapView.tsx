/** Lernlandkarte eines Bereichs: Was baut worauf auf – mit deinem Stand je Skill. Antippen öffnet die Skill-Seite. */
import { useMemo, useState } from 'react';
import type { ModuleId } from '@core/ids';
import { nowMs, useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { skillMap } from '../../app/services/skill-map';
import { isSkillLearning } from '../../app/services/tracks';
import { practiceUse } from '../../app/services/why';
import { useKnowledgeNav } from '../knowledge/nav';

const NW = 132;
const NH = 52;
const GX = 36;
const GY = 12;

export function SkillMapView() {
  const { states, scheduler, settings } = useApp();
  const nav = useKnowledgeNav();
  const modules = registry.modules();
  const [mod, setMod] = useState<ModuleId>(modules[0]!.manifest.id);
  const map = useMemo(() => skillMap(mod), [mod]);
  const now = nowMs();
  const W = map.cols * (NW + GX) - GX + 16;
  const H = map.rows * (NH + GY) - GY + 16;
  const pos = new Map(map.nodes.map((n) => [n.skill.id, { x: 8 + n.col * (NW + GX), y: 8 + n.row * (NH + GY) }]));
  const tone = (id: string) => {
    if (!isSkillLearning(id as never, settings)) return { stroke: 'var(--c-line)', dash: '4 3', fill: 'var(--c-surface)', label: 'aus/Test' };
    const st = states.get(id as never);
    if (!st || st.phase === 'new') return { stroke: 'var(--c-line)', dash: '', fill: 'var(--c-surface)', label: 'neu' };
    if (st.entry) return { stroke: 'var(--c-accent)', dash: '', fill: 'color-mix(in srgb, var(--c-accent) 12%, var(--c-surface))', label: 'im Einstieg' };
    const r = scheduler.retrievability(st, now);
    return r >= 0.85 ? { stroke: 'var(--c-ok)', dash: '', fill: 'color-mix(in srgb, var(--c-ok) 12%, var(--c-surface))', label: 'sicher' } : { stroke: 'var(--c-warn)', dash: '', fill: 'color-mix(in srgb, var(--c-warn) 12%, var(--c-surface))', label: 'wird gelernt' };
  };
  return (
    <div data-testid="skill-map">
      <div className="flex flex-wrap gap-1.5">
        {modules.map((m) => (
          <button key={m.manifest.id} type="button" onClick={() => setMod(m.manifest.id)} className={`min-h-9 rounded-full border px-3 text-sm ${m.manifest.id === mod ? 'border-accent bg-accent/10 text-accent' : 'border-line'}`}>
            {m.manifest.shortTitle}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted">Von links nach rechts: Was weiter rechts steht, baut auf den verbundenen Skills links auf. Antippen öffnet die Skill-Seite mit „Wofür brauchst du das?“.</p>
      <div className="mt-2 overflow-x-auto rounded-xl border border-line bg-surface2">
        <svg width={W} height={H} role="img" aria-label={`Lernlandkarte ${registry.module(mod)?.manifest.title ?? ''}`}>
          {map.edges.map((e, i) => {
            const a = pos.get(e.from)!;
            const b = pos.get(e.to)!;
            const x1 = a.x + NW;
            const y1 = a.y + NH / 2;
            const x2 = b.x;
            const y2 = b.y + NH / 2;
            return <path key={i} d={`M${x1} ${y1} C${x1 + GX / 2} ${y1} ${x2 - GX / 2} ${y2} ${x2} ${y2}`} fill="none" stroke="var(--c-muted)" strokeOpacity={0.5} />;
          })}
          {map.nodes.map((n) => {
            const p = pos.get(n.skill.id)!;
            const t = tone(n.skill.id);
            const words = n.skill.title.split(' ');
            const lines: string[] = [''];
            for (const w of words) {
              if ((lines.at(-1)! + ' ' + w).trim().length > 19 && lines.at(-1)) lines.push(w);
              else lines[lines.length - 1] = (lines.at(-1)! + ' ' + w).trim();
            }
            return (
              <g key={n.skill.id} role="button" tabIndex={0} aria-label={`${n.skill.title}: ${t.label}. ${practiceUse(n.skill.id) ?? ''}`} onClick={() => nav.openSkillPage(n.skill.id)} onKeyDown={(e) => (e.key === 'Enter' ? nav.openSkillPage(n.skill.id) : undefined)} style={{ cursor: 'pointer' }}>
                <rect x={p.x} y={p.y} width={NW} height={NH} rx={10} fill={t.fill} stroke={t.stroke} strokeWidth={1.5} strokeDasharray={t.dash} />
                {lines.slice(0, 2).map((l, i) => (
                  <text key={i} x={p.x + 8} y={p.y + (lines.length > 1 ? 18 : 27) + i * 14} fontSize={11.5} fill="var(--c-text)">
                    {i === 1 && lines.length > 2 ? `${l} …` : l}
                  </text>
                ))}
                {n.external.length > 0 && (
                  <text x={p.x + NW - 6} y={p.y + NH - 5} fontSize={9} textAnchor="end" fill="var(--c-muted)">
                    +{n.external.length} extern
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
        <span>
          <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm border border-ok bg-ok/20" />
          sicher
        </span>
        <span>
          <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm border border-warn bg-warn/20" />
          wird gelernt
        </span>
        <span>
          <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm border border-accent bg-accent/20" />
          im Einstieg
        </span>
        <span>
          <span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm border border-line" />
          neu
        </span>
        <span>„extern“: Voraussetzung aus einem anderen Bereich</span>
      </div>
    </div>
  );
}
