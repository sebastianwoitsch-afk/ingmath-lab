/**
 * Erzwingt die Schichtregeln aus ARCHITECTURE.md durch Import-Analyse.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const SRC = dirname(fileURLToPath(import.meta.url));

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f) ? [p] : [];
  });
}

function imports(file: string): string[] {
  const src = readFileSync(file, 'utf8');
  return [...src.matchAll(/^\s*import[^'"]*from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1]!);
}

/** Import-Ziel als Pfad relativ zu src/ (oder Paketname). */
function target(file: string, spec: string): string {
  if (spec.startsWith('@core/')) return `core/${spec.slice(6)}`;
  if (spec.startsWith('@modules/')) return `modules/${spec.slice(9)}`;
  if (spec.startsWith('@ui/')) return `ui/${spec.slice(4)}`;
  if (spec.startsWith('.')) return relative(SRC, resolve(dirname(file), spec));
  return `pkg:${spec}`;
}

const LAYER_ORDER = ['core/ids', 'core/math', 'core/cas', 'core/learning', 'core/knowledge', 'core/plugin', 'core/persistence'] as const;
const layerOf = (p: string): number => LAYER_ORDER.findIndex((l) => p === l || p.startsWith(`${l}/`) || p === `${l}.ts`);

const violations = (pred: (from: string, to: string) => string | undefined): string[] =>
  files(join(SRC, 'core')).flatMap((f) => {
    const from = relative(SRC, f);
    return imports(f)
      .map((s) => pred(from, target(f, s)))
      .filter((x): x is string => x !== undefined);
  });

describe('Architekturregeln', () => {
  it('core importiert weder ui/ noch modules/ noch React', () => {
    expect(
      violations((from, to) =>
        to.startsWith('ui/') || to.startsWith('modules/') || to.startsWith('pkg:react') ? `${from} → ${to}` : undefined,
      ),
    ).toEqual([]);
  });

  it('nur core/cas/adapter spricht mit der Compute Engine', () => {
    expect(
      violations((from, to) =>
        to.startsWith('pkg:@cortex-js') && !from.startsWith('core/cas/adapter/') ? `${from} → ${to}` : undefined,
      ),
    ).toEqual([]);
  });

  it('Schichten zeigen nur nach unten (ids ← math ← cas ← learning ← plugin)', () => {
    expect(
      violations((from, to) => {
        const a = layerOf(from);
        const b = layerOf(to);
        // learning/types darf cas/types referenzieren (Zielformen); plugin darf alles darunter
        return a >= 0 && b >= 0 && b > a ? `${from} → ${to}` : undefined;
      }),
    ).toEqual([]);
  });
});
