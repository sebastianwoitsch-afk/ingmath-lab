/** Knopf „Anhören“: spielt die eingestellten Sinuswellen mit dem Klangbaustein des Browsers, ohne Datei und ohne Internet. */
import { useEffect, useRef, useState } from 'react';
import { Button } from '../primitives';

interface Tone { readonly hertz: number; readonly waves: readonly number[] }
interface Player { readonly ctx: AudioContext; readonly osc: OscillatorNode; readonly gain: GainNode }
const LOUD = 0.12;

export function LabSound({ tone }: { tone: Tone }) {
  const [on, setOn] = useState(false);
  const player = useRef<Player>(undefined);
  const silent = tone.waves.every((v) => v === 0);
  const apply = ({ ctx, osc, gain }: Player): void => {
    const sin = new Float32Array([0, ...tone.waves]);
    osc.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(sin.length), sin));
    osc.frequency.value = tone.hertz;
    // sanft ein- und ausblenden, sonst knackt es
    gain.gain.setTargetAtTime(silent ? 0 : LOUD, ctx.currentTime, 0.03);
  };
  const stop = (): void => {
    const p = player.current;
    player.current = undefined;
    setOn(false);
    if (!p) return;
    p.gain.gain.setTargetAtTime(0, p.ctx.currentTime, 0.03);
    window.setTimeout(() => void p.ctx.close(), 200);
  };
  const start = (): void => {
    if (typeof AudioContext === 'undefined') return;
    const ctx = new AudioContext();
    const [osc, gain] = [ctx.createOscillator(), ctx.createGain()];
    gain.gain.value = 0;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    player.current = { ctx, osc, gain };
    apply(player.current);
    setOn(true);
  };
  const key = `${tone.hertz}|${tone.waves.join()}`;
  useEffect(() => { if (player.current) apply(player.current); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const hide = (): void => { if (document.visibilityState !== 'visible') stop(); };
    document.addEventListener('visibilitychange', hide);
    return () => { document.removeEventListener('visibilitychange', hide); stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="mt-3"><Button tone="ghost" className="w-full" onClick={on ? stop : start} aria-pressed={on}>{on ? '⏹ Ton aus' : '🔊 Anhören'}</Button></div>;
}
