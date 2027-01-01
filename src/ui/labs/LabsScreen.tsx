import type { LabModel } from '@core/plugin/lab';
import { useApp } from '../../app/context';
import { registry } from '../../app/registry';
import { isSkillHidden } from '../../app/services/tracks';
import { Card, Chip, SectionTitle } from '../primitives';

const DESCRIPTION: Record<string, string> = {
  'vg.hook': 'Zwei Seile, eine Last: Stell Kräfte und Winkel ein, bis der Haken ruhig hängt.',
  'vg.space': 'Kipp eine Fläche, bohr schräg hinein und lies Treffpunkt und Winkel ab.',
  'mx.warp': 'Verzieh ein Quadrat mit vier Zahlen und sieh, wie groß es wird und welche Richtungen stehen bleiben.',
  'nu.best-line': 'Vier Messpunkte, eine Gerade: Verschieb sie, bis die Quadrate der Abstände zusammen am kleinsten sind.',
  'nu.tone-builder': 'Misch fünf Sinuswellen, schau dir Kurve und Spektrum an und hör dir den Klang an.',
  'pr.factor-chain': 'Warum werden Exponenten addiert, subtrahiert oder multipliziert? Zähle die Faktoren.',
  'pr.root-square': 'Warum ist √72 = 6√2? Ein Quadrat aus 36 kleinen Quadraten der Fläche 2.',
  'pr.power-stairs': 'Warum ist a⁰ = 1 und a⁻¹ = 1/a? Jede Stufe ist „mal a“ – nach links „durch a“.',
  'fr.fraction-grid': 'Warum Zähler mal Zähler und Nenner mal Nenner? Zeilen und Spalten eines Quadrats überlagern sich.',
  'fr.area-model': 'Woher kommt das 2ab in (a + b)²? Vier Teilrechtecke – tippe auch x² + 5x + 6 ein.',
  'eq.balance': 'Warum darf man auf beiden Seiten dasselbe abziehen? Eine Waage bleibt im Gleichgewicht.',
  'eq.parabola': 'Was sagt die Diskriminante? Scheitel über der x-Achse heißt: keine Lösung.',
  'eq.number-line': 'Warum hat |x − 3| = 5 zwei Lösungen? Betrag ist Abstand – „<“ heißt zwischen, „>“ außerhalb.',
};

export function LabsScreen({ onOpen }: { onOpen: (lab: LabModel) => void }) {
  const { settings, city } = useApp();
  // Ein Lab verschwindet, wenn alle seine Skills auf „Aus“ stehen
  const shown = (lab: LabModel) => !lab.skills.length || lab.skills.some((s) => !isSkillHidden(s, settings));
  return (
    <div className="px-4 pb-6">
      {registry
        .modules()
        .filter((m) => m.labs.some(shown))
        .map((m) => (
          <div key={m.manifest.id}>
            <SectionTitle>{m.manifest.title}</SectionTitle>
            <div className="space-y-2">
              {m.labs.filter(shown).map((lab) => (
                <button key={lab.id} type="button" onClick={() => onOpen(lab)} className="block w-full text-left">
                  <Card className="active:bg-surface2">
                    <div className="flex items-center justify-between">
                      <div className="text-[15px] font-semibold">{lab.title}</div>
                      {city && settings.labsTried?.includes(lab.id) ? <Chip tone="ok">ausprobiert</Chip> : <Chip tone="violet">interaktiv</Chip>}
                    </div>
                    <p className="mt-1 text-sm text-muted">{DESCRIPTION[lab.id] ?? ''}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {lab.skills.map((s) => (
                        <Chip key={s}>{registry.skill(s)?.title}</Chip>
                      ))}
                    </div>
                  </Card>
                </button>
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}
