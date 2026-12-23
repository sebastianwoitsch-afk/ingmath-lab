/** Abnahme und Zeitalter-Prüfung: nur der Denkanstoß ist erlaubt. */
import { createContext, useContext } from 'react';

const StrictCtx = createContext(false);
export const StrictProvider = StrictCtx.Provider;
/** Höchste erlaubte Hinweisstufe und Beschriftung des Lösungs-Knopfs. */
export const useHintLimit = (): { readonly max: 1 | 3; readonly reveal: string } => (useContext(StrictCtx) ? { max: 1, reveal: 'Aufgeben' } : { max: 3, reveal: 'Lösung zeigen' });
