/** Composition Root: alle Module registrieren und validieren. */
import { createLiteAdapter } from '@core/cas/adapter/lite';
import { CORE_BUG_PATTERNS, CORE_SET_PATTERNS, CORE_VALUE_PATTERNS } from '@core/cas/bugs/library';
import { createStepEngine } from '@core/cas/engine';
import { CORE_TARGET_FORMS, coreTargetFormLookup } from '@core/cas/target-forms';
import type { TargetFormChecker, TargetFormId } from '@core/cas/types';
import { createRegistry } from '@core/plugin/registry';
import { withApplied } from '@modules/applied';
import { complexModule } from '@modules/complex';
import { numericsModule } from '@modules/numerics';
import { matricesModule } from '@modules/matrices';
import { vectorsModule } from '@modules/vectors';
import { basicsArithmeticModule } from '@modules/basics-arithmetic';
import { equationsModule } from '@modules/equations';
import { fractionsTermsModule } from '@modules/fractions-terms';
import { powersRootsModule } from '@modules/powers-roots';
import { numberSystemsModule } from '@modules/number-systems';
import { stochasticsModule } from '@modules/stochastics';
import { functionsModule } from '@modules/functions';
import { sequencesModule } from '@modules/sequences';
import { derivativesModule } from '@modules/derivatives';
import { integralsModule } from '@modules/integrals';
import { odesModule } from '@modules/odes';
import { illustrated } from './pictures';

export const APP_VERSION = '2.0.0-p50';

export const registry = createRegistry({ bugPatterns: [...CORE_BUG_PATTERNS, ...CORE_SET_PATTERNS, ...CORE_VALUE_PATTERNS], targetForms: CORE_TARGET_FORMS });
// Reihenfolge = Kursreihenfolge aus dem Konzept
registry.register(illustrated(basicsArithmeticModule));
registry.register(illustrated(withApplied(powersRootsModule)));
registry.register(illustrated(withApplied(fractionsTermsModule)));
registry.register(illustrated(withApplied(equationsModule)));
registry.register(illustrated(withApplied(stochasticsModule)));
registry.register(illustrated(numberSystemsModule));
registry.register(illustrated(functionsModule));
registry.register(illustrated(sequencesModule));
registry.register(illustrated(derivativesModule));
registry.register(illustrated(integralsModule));
registry.register(illustrated(odesModule));
registry.register(illustrated(complexModule));
registry.register(illustrated(numericsModule));
registry.register(illustrated(vectorsModule));
registry.register(illustrated(matricesModule));

const issues = registry.validate();
if (issues.length) {
  // Im Dev-Build laut, im Produktiv-Build nur Konsole – die App bleibt nutzbar.
  console.error('Modul-Validierung fehlgeschlagen', issues);
  if (import.meta.env.DEV) throw new Error(issues.map((i) => i.message).join('\n'));
}

/** Eigener Parser sofort; die Compute Engine (≈6 MB) wird nur im PWA-Build im Leerlauf nachgeladen. */
export const adapter = createLiteAdapter();
export const engine = createStepEngine({ adapter, extraTargetForms: registry.modules().flatMap((m) => [...m.targetForms]) });
export const lookupTargetForm = (id: TargetFormId): TargetFormChecker | undefined => coreTargetFormLookup(id) ?? registry.targetForm(id);

/** Compute Engine im Leerlauf vorwärmen, damit die erste Prüfung schnell ist. */
export function warmUp(): void {
  if (import.meta.env.MODE === 'single') return; // Einzeldatei: ohne Compute Engine (Numerik ist exakt)
  const load = () =>
    void import('@core/cas/adapter/cortex')
      .then(({ createCortexAdapter }) => {
        const ce = createCortexAdapter();
        ce.parse('x' as never); // Engine initialisieren
        adapter.attachProver({ provesZero: (e, d) => ce.provesZero(e, d), canonical: (a) => ce.canonical(a) });
      })
      .catch(() => {
        /* offline ohne Chunk: rein numerische Prüfung */
      });
  if ('requestIdleCallback' in window) window.requestIdleCallback(load, { timeout: 4000 });
  else setTimeout(load, 1500);
}
