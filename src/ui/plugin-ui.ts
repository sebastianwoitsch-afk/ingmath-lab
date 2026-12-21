/**
 * UI-Erweiterungen eines Moduls. Liegt bewusst in ui/, damit core/
 * frei von React bleibt. Lab-Views werden lazy geladen (Code-Splitting).
 */
import type { ComponentType } from 'react';
import type { LabId, ModuleId } from '@core/ids';
import type { LabModel } from '@core/plugin/lab';

export interface LabViewProps<K extends string = string> {
  readonly model: LabModel<K>;
  readonly params: Readonly<Record<K, number>>;
  readonly onParamsChange: (next: Readonly<Record<K, number>>) => void;
  readonly reducedMotion: boolean;
}

export interface LabViewDefinition {
  readonly labId: LabId;
  readonly load: () => Promise<{ readonly default: ComponentType<LabViewProps> }>;
}

export interface ModuleUiExtension {
  readonly moduleId: ModuleId;
  readonly labViews: readonly LabViewDefinition[];
}
