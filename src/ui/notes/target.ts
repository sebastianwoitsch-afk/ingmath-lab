/** Das Eingabefeld der laufenden Aufgabe: Dorthin geht eine Zeile vom freien Schmierblatt. */
import { useEffect, useRef } from 'react';

type Put = (latex: string) => void;
let active: Put | undefined;
/** Meldet das Feld an, solange `on` gilt. */
export function useNoteTarget(put: Put, on: boolean): void {
  const latest = useRef(put);
  latest.current = put;
  useEffect(() => {
    if (!on) return;
    const mine: Put = (l) => latest.current(l);
    active = mine;
    return () => {
      if (active === mine) active = undefined;
    };
  }, [on]);
}
export const noteTarget = (): Put | undefined => active;
/** Für ein Wertefeld zählt nur, was hinter dem letzten Gleichheitszeichen steht: Aus p = 2 wird 2. */
export const valuePart = (latex: string): string => latex.replace(/^.*(?:=|\\approx)(?![^{]*\})/, '').trim();
