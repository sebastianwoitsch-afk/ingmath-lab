/** Kontext für antippbare Fachbegriffe in RichText (vom App-Rahmen bereitgestellt). */
import { createContext, useContext, type ReactNode } from 'react';

export type TermPiece = string | { readonly text: string; readonly id: string; readonly name: string };

export interface TermLinker {
  split(text: string, seen: Set<string>): readonly TermPiece[];
  open(id: string): void;
}

const Ctx = createContext<TermLinker | undefined>(undefined);
export const TermLinkProvider = ({ value, children }: { value: TermLinker; children: ReactNode }) => <Ctx.Provider value={value}>{children}</Ctx.Provider>;
export const useTermLinker = (): TermLinker | undefined => useContext(Ctx);
