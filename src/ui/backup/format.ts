/** Anzeige-Helfer der automatischen Sicherung. */
import type { AutosaveStatus, FileInfo } from '../../app/services/autosave';

export function fmtWhen(at: number, now = Date.now()): string {
  const d = new Date(at);
  const time = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  const today = new Date(now);
  if (d.toDateString() === today.toDateString()) return `heute ${time}`;
  return `${d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })}, ${time}`;
}

export const fileLine = (f: FileInfo): string => `${fmtWhen(f.at)}${f.device ? ` (${f.device})` : ''} · ${f.skills} ${f.skills === 1 ? "Skill" : "Skills"}`;

export const STATUS_TEXT: Record<AutosaveStatus, string> = {
  unsupported: 'In diesem Browser nicht verfügbar',
  off: 'Keine Sicherungsdatei festgelegt',
  ok: 'Aktuell',
  pending: 'Änderungen warten',
  saving: 'Wird gesichert …',
  paused: 'Pausiert – Zugriff erlauben',
  blocked: 'Angehalten – Datei enthält mehr Fortschritt',
  error: 'Fehler beim Sichern',
};

export const STATUS_DOT: Record<AutosaveStatus, string> = {
  unsupported: 'bg-line',
  off: 'bg-line',
  ok: 'bg-ok',
  pending: 'bg-warn',
  saving: 'bg-warn',
  paused: 'bg-bad',
  blocked: 'bg-bad',
  error: 'bg-bad',
};
