/**
 * Rückmeldung ohne Hinsehen: kurzes Vibrieren und (optional) ein leiser Ton.
 * richtig = ein kurzer Puls, Folgerung = zwei leichte, falsch = zwei kräftige, geschafft = kleine Fanfare.
 */
import type { StepVerdict } from '@core/cas/types';

export type SignalKind = 'ok' | 'warn' | 'bad' | 'done';

const VIBRATION: Record<SignalKind, number[]> = { ok: [12], warn: [18, 50, 18], bad: [45, 70, 45], done: [15, 40, 15, 40, 35] };
const TONES: Record<SignalKind, readonly [number, number][]> = {
  ok: [[880, 0.07]],
  warn: [[620, 0.07], [620, 0.07]],
  bad: [[240, 0.12], [200, 0.14]],
  done: [[660, 0.08], [880, 0.08], [1175, 0.14]],
};

let audio: AudioContext | undefined;

function beep(seq: readonly [number, number][]): void {
  try {
    const Ctor = (globalThis as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext }).AudioContext ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    audio ??= new Ctor();
    let t = audio.currentTime;
    for (const [hz, dur] of seq) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = hz;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.08, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + dur + 0.02);
      t += dur + 0.03;
    }
  } catch {
    /* kein Audio – kein Problem */
  }
}

export function signal(kind: SignalKind, opts: { readonly haptics: boolean; readonly sound?: boolean }): void {
  if (opts.haptics) {
    try {
      globalThis.navigator?.vibrate?.(VIBRATION[kind]);
    } catch {
      /* nicht unterstützt */
    }
  }
  if (opts.sound) beep(TONES[kind]);
}

/** Welches Signal passt zu einem Prüfergebnis? (undefined = keins, z. B. Tippfehler) */
export function signalFor(verdict: StepVerdict, done: boolean): SignalKind | undefined {
  if (done) return 'done';
  if (verdict === 'equivalent' || verdict === 'equivalent-restricted') return 'ok';
  if (verdict === 'implied' || verdict === 'unchanged' || verdict === 'rounded') return 'warn';
  if (verdict === 'not-equivalent' || verdict === 'lost-solutions') return 'bad';
  return undefined;
}
