/** Spektrum, Fourier-Transformation einzelner Impulse und die diskrete Transformation von Messwerten. */
import { shuffle } from '@core/learning/generator/choice';
import type { Rng } from '@core/learning/types';
import { signed } from '../../derivatives/generators/common';
import { nuBug as B, nuGen, nuSkill } from '../../numerics/ids';
import { ALL, ask, choose, d, de, m, option, rd, type Spec, until, VALUES } from '../../numerics/generators/common';

const S = [nuSkill('spectrum')];
const F = [nuSkill('fourier-transform')];
const D = [nuSkill('dft')];
const PI = Math.PI;
const TRIPLES = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17], [9, 12, 15], [7, 24, 25]] as const;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const pick = <T>(rng: Rng, xs: readonly T[], n: number): T[] => rng.shuffle([...xs]).slice(0, n);

export const spectrumRead: Spec = {
  id: nuGen('spectrum-read'), title: 'Grundton und stärkste Frequenz', skills: S, difficulties: [1, 2, 3], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const f0 = l === 3 ? rng.int(5, 30) * 10 : rng.pick([50, 100, 110, 120, 150, 200, 220, 250, 262, 330, 440]);
    const ns = l === 1 ? [1, ...pick(rng, [2, 3, 4, 5], 2)] : l === 2 ? [1, ...pick(rng, [2, 3, 4, 5, 6], 3)] : until(() => { const x = pick(rng, [2, 3, 4, 5, 6, 7], 3); return x.reduce(gcd) === 1 ? x : null; });
    ns.sort((a, b) => a - b);
    const top = l === 1 ? rng.int(0, 2) : rng.int(1, ns.length - 1);
    const amps = pick(rng, [1, 2, 3, 4, 5, 6, 7], ns.length); amps[top] = rng.int(8, 12);
    const list = ns.map((n, i) => `${n * f0} Hz mit Stärke ${amps[i]}`).join(', ');
    const strong = ns[top]! * f0;
    return ask({
      instruction: `Ein Instrument wird aufgenommen. Im Spektrum stehen nur diese Linien: ${list}. Welche Frequenz ist am stärksten, und welche Grundfrequenz hat der Ton (in Hertz)?${l === 3 ? ' Der Grundton selbst kann auch fehlen.' : ''}`,
      find: [{ name: '\\text{am stärksten}', value: strong, wrong: [[amps[top]!, 'Das ist die Stärke. Gefragt ist die Frequenz dazu.'], ...(strong === ns[0]! * f0 ? [] : [[ns[0]! * f0, 'Das ist die tiefste Linie. Schau auf die Stärke.'] as const])] }, { name: 'f_0', value: f0, wrong: [[strong, 'Am lautesten heißt nicht Grundton. Von welcher Zahl sind alle anderen ein Vielfaches?', B('loudest-first')], [ns[0]! * f0, 'Teilt diese Zahl auch die anderen? Such die größte Zahl, die in alle passt.']] }],
      hints: ['Die Stärke sagt, was laut ist. Die Abstände sagen, was der Grundton ist.', l === 3 ? `Such die größte Zahl, die in ${ns.map((n) => n * f0).join(', ')} ohne Rest passt.` : 'Alle Linien sind Vielfache der Grundfrequenz.'],
      solution: `Am stärksten ist ${strong} Hz, der Grundton ist ${f0} Hz.${l === 3 ? ' Dein Ohr hört ihn, obwohl er gar nicht da ist.' : ''}`,
    });
  },
};
export const spectrumAmplitude: Spec = {
  id: nuGen('spectrum-amplitude'), title: 'Aus a und b eine Welle machen', skills: S, difficulties: [2, 3, 4], provokes: [B('amplitudes-added')], ...VALUES,
  makeCore(rng, l) {
    const [p, q, h] = rng.pick(TRIPLES); const s = l === 4 ? 0.1 * rng.int(1, 9) : rng.int(1, 3); const w = rng.int(2, 9);
    const [a, b, A] = [rd(p * s), rd(q * s), rd(h * s)];
    const wrong = [[rd(a + b), 'Die beiden Wellen sind nicht gleichzeitig oben. Rechne wie im rechtwinkligen Dreieck.', B('amplitudes-added')], [rd(A * A), 'Zieh noch die Wurzel.']] as const;
    const phi = (Math.atan2(b, a) * 180) / PI;
    if (l === 2) return ask({
      instruction: `Zur selben Frequenz gehören ${m(`a=${d(a)}`)} (Kosinus) und ${m(`b=${d(b)}`)} (Sinus). Wie hoch ist die Welle ${m(`${d(a)}\\cos(${w}t)+${d(b)}\\sin(${w}t)`)}, also die Linie im Spektrum?`,
      find: [{ name: 'A', value: A, wrong }], hints: ['Die beiden Anteile stehen senkrecht aufeinander.', `${m(`\\sqrt{${d(a)}^2+${d(b)}^2}`)}.`], solution: `${m(`A=${d(A)}`)}.`,
    });
    const sign = l === 4 && rng.chance(0.5) ? -1 : 1;
    return ask({
      instruction: `Schreib ${m(`${d(a)}\\cos(${w}t)${sign < 0 ? '-' : '+'}${d(b)}\\sin(${w}t)`)} als eine einzige Welle ${m(`A\\cdot\\cos(${w}t-\\varphi)`)}. Wie groß sind A und φ in Grad? Runde φ auf ganze Grad.`,
      find: [{ name: 'A', value: A, wrong }, { name: '\\varphi', value: Math.round(sign * phi), tolerance: 0.6, wrong: [[Math.round(sign * (90 - phi)), 'Umgedreht: Oben steht b, unten a.'], ...(sign < 0 ? [[Math.round(phi), 'Das Minus vor dem Sinus dreht den Winkel.'] as const] : [])] }],
      hints: [`${m(`\\tan\\varphi=\\frac{b}{a}`)}.`, `${m(`\\arctan\\frac{${sign < 0 ? '-' : ''}${d(b)}}{${d(a)}}`)}.`], solution: `${m(`A=${d(A)}`)} und φ rund ${de(Math.round(sign * phi))}°. Der Winkel sagt, wann der Höhepunkt kommt.`,
    });
  },
};
export const spectrumDistortion: Spec = {
  id: nuGen('spectrum-distortion'), title: 'Klirrfaktor und Effektivwert', skills: S, difficulties: [4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [p, q, h] = rng.pick(TRIPLES); const s = rng.int(1, 3);
    if (l === 4) { const base = rng.pick([50, 100, 200, 250, 500]); return ask({
      instruction: `Ein Verstärker soll einen reinen Ton ausgeben. Im Spektrum stehen aber Grundton ${base}, zweite Welle ${p * s} und dritte Welle ${q * s}. Wie hoch sind die Oberwellen zusammen, und wie viel Prozent vom Grundton sind das? (Klirrfaktor)`,
      find: [{ name: '\\text{Oberwellen}', value: h * s, wrong: [[(p + q) * s, 'Verschiedene Wellen zählst du über die Quadrate zusammen.', B('amplitudes-added')]] }, { name: 'k', value: rd((h * s * 100) / base), wrong: [[rd(((p + q) * s * 100) / base), 'Erst die Quadrate zusammenzählen und die Wurzel ziehen.', B('amplitudes-added')], [rd((h * s) / base), 'Das ist noch kein Prozentwert.']] }],
      hints: [`${m(`\\sqrt{${p * s}^2+${q * s}^2}`)}.`, `Geteilt durch ${base}, mal 100.`], solution: `Zusammen ${h * s}, das sind ${de((h * s * 100) / base)} %. Unter 1 % hört man bei Musik kaum etwas.`,
    }); }
    return ask({
      instruction: `Ein Strom besteht aus einem Gleichanteil von ${p * s} A und einer Sinuswelle mit dem Effektivwert ${q * s} A. Wie groß ist der Effektivwert von beidem zusammen, und wie viel Watt heizt er in einem Widerstand von 2 Ω?`,
      find: [{ name: 'I', value: h * s, wrong: [[(p + q) * s, 'Zusammengezählt werden die Leistungen, also die Quadrate.', B('amplitudes-added')]] }, { name: 'P', value: 2 * h * h * s * s, wrong: [[2 * h * s, 'Der Strom zählt im Quadrat.'], [2 * ((p + q) * s) ** 2, 'Zusammengezählt werden die Quadrate.', B('amplitudes-added')]] }],
      hints: ['Jede Frequenz heizt für sich. Ihre Leistungen kannst du einfach zusammenzählen.', `${m(`\\sqrt{${p * s}^2+${q * s}^2}`)}, dann ${m('P=R\\cdot I^2')}.`], solution: `${h * s} A und ${2 * h * h * s * s} W.`,
    });
  },
};
export const pulseSpectrum: Spec = {
  id: nuGen('pulse-spectrum'), title: 'Spektrum eines Rechteckimpulses', skills: F, difficulties: [1, 2, 3, 4], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [A, T] = [rng.int(2, 12), rng.pick([0.1, 0.2, 0.25, 0.5, 1, 2, 4, 5, 8, 10])];
    const P = `Ein einzelner Impuls ist ${A} V hoch und ${de(T)} ms lang.`;
    if (l === 1) return ask({
      instruction: `${P} Sein Spektrum ist bei der Frequenz 0 so groß wie seine Fläche. Wie groß ist das (in V · ms)? Und bei welcher Frequenz ${m('f=\\frac{1}{T}')} wird es zum ersten Mal 0 (in kHz)?`,
      find: [{ name: 'F(0)', value: rd(A * T), wrong: [[A, 'Das ist die Höhe. Nimm noch mal Dauer.']] }, { name: 'f', value: rd(1 / T), wrong: [[T, 'Das ist die Dauer. Teil 1 durch die Dauer.', B('shorter-narrower')]] }],
      hints: ['Fläche ist Höhe mal Breite.', `${m(`\\frac{1}{${d(T)}\\text{ ms}}`)} sind schon Kilohertz.`], solution: `${de(A * T)} V · ms und ${de(1 / T)} kHz.`,
    });
    if (l === 2) { const f = rng.pick([1, 2, 4, 5, 10, 20, 25]); return ask({
      instruction: `Das Spektrum eines Rechteckimpulses wird bei ${f} kHz zum ersten Mal 0, und bei 0 Hz hat es den Wert ${rd(A * 2)} V · ms. Wie lang (in ms) und wie hoch (in V) ist der Impuls?`,
      find: [{ name: 'T', value: 1 / f, wrong: [[f, 'Je breiter das Spektrum, desto kürzer der Impuls.', B('shorter-narrower')]] }, { name: 'A', value: 2 * A * f, wrong: [[2 * A, 'Das ist die Fläche. Teil noch durch die Dauer.'], [rd((2 * A) / f), 'Teil durch T, nicht durch die Frequenz.']] }],
      hints: ['Die erste Nullstelle liegt bei 1 durch T.', `${m(`T=\\frac{1}{${f}}`)}, und Höhe ist Fläche durch Dauer.`], solution: `${de(1 / f)} ms und ${2 * A * f} V.`,
    }); }
    if (l === 3) { const [n, k] = rng.pick([[1, 2], [1, 4], [1, 6], [3, 2], [5, 2], [3, 4]] as const); const x = (n * PI) / k; const v = (A * T * Math.sin(x)) / x; return ask({
      instruction: `${P} Es gilt ${m('F(f)=A\\cdot T\\cdot\\frac{\\sin(\\pi fT)}{\\pi fT}')}. Wie groß ist das Spektrum dort, wo ${m(`fT=\\frac{${n}}{${k}}`)} ist? Runde auf zwei Stellen nach dem Komma.`,
      find: [{ name: 'F', value: rd(v, 2), tolerance: 0.0101, wrong: [[rd(A * T * Math.sin(x), 2), `Teil noch durch ${m(`\\frac{${n === 1 ? '' : n}\\pi}{${k}}`)}.`], [rd(A * T, 2), 'Das ist der Wert bei f = 0.']] }],
      hints: [`Im Sinus stehen ${(180 * n) / k}°.`, `${m(`${d(A * T)}\\cdot\\frac{${d(Math.sin(x), 4)}}{${d(x, 4)}}`)}.`], solution: `Rund ${de(v, 2)} V · ms.${v < 0 ? ' Das Minus heißt: Diese Wellen stehen auf dem Kopf.' : ''}`,
    }); }
    const k = rng.pick([2, 4, 5, 10]);
    return ask({
      instruction: `${P} Du machst ihn ${k}-mal kürzer, die Höhe bleibt. Wie groß ist das Spektrum dann bei 0 Hz (in V · ms), und wo liegt die erste Nullstelle (in kHz)?`,
      find: [{ name: 'F(0)', value: rd((A * T) / k), wrong: [[rd(A * T), 'Die Fläche wird mit kleiner.'], [rd(A * T * k), 'Kürzer heißt weniger Fläche.']] }, { name: 'f', value: rd(k / T), wrong: [[rd(1 / T / k), 'Umgekehrt: Kurze Impulse haben ein breites Spektrum.', B('shorter-narrower')], [rd(1 / T), 'Auch die Nullstelle wandert.']] }],
      hints: [`Neue Dauer: ${de(T / k)} ms.`, 'Fläche ist Höhe mal neue Dauer, die Nullstelle ist 1 durch neue Dauer.'], solution: `${de((A * T) / k)} V · ms und ${de(k / T)} kHz: niedriger, aber ${k}-mal so breit.`,
    });
  },
};
export const pulseRules: Spec = {
  id: nuGen('pulse-rules'), title: 'Was passiert mit dem Spektrum?', skills: F, difficulties: [2, 3], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [k, T] = [rng.pick([2, 3, 4, 5, 10]), rng.pick([1, 2, 5, 10, 20, 50])];
    const kind = l === 2 ? 0 : rng.int(1, 2);
    const thing = rng.pick(['Ein Knall', 'Ein Radarimpuls', 'Ein Hammerschlag', 'Ein Lichtblitz']);
    if (kind === 0) {
      const short = rng.chance(0.5);
      const wide = option(`${k}-mal so breit`, short, short ? 'Kurz in der Zeit heißt breit in der Frequenz.' : 'Es ist umgekehrt: Länger heißt schmaler.', short ? undefined : 'shorter-narrower');
      const slim = option(k === 2 ? 'nur halb so breit' : `${k}-mal schmaler`, !short, short ? 'Es ist umgekehrt: Je kürzer, desto breiter.' : 'Mehr Zeit zum Hinhören, also genauere Frequenz.', short ? 'shorter-narrower' : undefined);
      return choose({
        instruction: `${thing} dauert ${T} ms. Du machst ihn ${k === 2 ? (short ? 'halb so lang' : 'doppelt so lang') : `${k}-mal ${short ? 'kürzer' : 'länger'}`}. Wie breit ist sein Spektrum dann?`,
        options: shuffle(rng, [wide, slim, option('gleich breit, nur schwächer', false, 'Die Dauer bestimmt die Breite.'), option(`${k * k}-mal so breit`, false, 'Die Breite ändert sich im selben Verhältnis, nicht im Quadrat.')]),
        explanation: 'Dauer mal Breite bleibt ungefähr gleich. Darum ist ein kurzer Knall nie ein sauberer Ton.',
      });
    }
    const up = rng.pick([10, 50, 100, 433, 868]);
    return choose({
      instruction: kind === 1 ? `${thing} kommt ${T} ms später, sonst bleibt alles gleich. Was ändert sich im Spektrum?` : `Ein Impuls von ${T} ms wird mit ${m(`\\cos(2\\pi f_0t)`)} malgenommen, ${m('f_0')} ist ${up} MHz. Was passiert mit dem Spektrum?`,
      options: shuffle(rng, kind === 1
        ? [option('Nur die Winkel (Phasen), die Stärken bleiben gleich.', true, 'Später heißt: Jede Welle wird verschoben, keine wird stärker.'), option('Alle Frequenzen rutschen nach oben.', false, 'Das passiert beim Malnehmen mit einer Schwingung.'), option('Alle Stärken werden kleiner.', false, 'Der Impuls enthält noch genau dieselben Wellen.'), option('Gar nichts.', false, 'Die Stärken bleiben. Aber irgendwo muss stehen, wann er kommt.')]
        : [option(`Es wandert als Ganzes zu ${up} MHz.`, true, 'Genau so kommt Sprache auf eine Funkfrequenz.'), option(`Es wird ${up}-mal so breit.`, false, 'Die Breite hängt nur an der Dauer.'), option('Es bleibt, wo es ist.', false, 'Der Impuls besteht jetzt aus schnellen Schwingungen.'), option('Nur die Winkel ändern sich.', false, 'Das passiert beim Verschieben in der Zeit.')]),
      explanation: kind === 1 ? 'Verschieben in der Zeit dreht nur die Winkel.' : 'Malnehmen mit einer Schwingung verschiebt das Spektrum. So passen viele Sender nebeneinander.',
    });
  },
};
export const decaySpectrum: Spec = {
  id: nuGen('decay-spectrum'), title: 'Spektrum eines Ausklingens', skills: F, difficulties: [3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [p, q, h] = rng.pick(TRIPLES); const k = rng.int(1, 4);
    const f = `Zu ${m('f(t)=A\\cdot e^{-at}')} (ab t = 0) gehört ${m('F(\\omega)=\\frac{A}{a+i\\omega}')}`;
    if (l === 3) { const A = h * k; return ask({
      instruction: `${f}. Für ${m(`A=${A}`)} und ${m(`a=${p}`)}: Wie groß ist der Betrag bei ${m('\\omega=0')} und bei ${m(`\\omega=${q}`)}? Runde auf zwei Stellen nach dem Komma.`,
      find: [{ name: '|F(0)|', value: rd(A / p, 2), tolerance: 0.0101, wrong: [[A, `Teil noch durch ${p}.`]] }, { name: `|F(${q})|`, value: k, wrong: [[rd(A / (p + q), 2), 'Realteil und Imaginärteil stehen senkrecht aufeinander, wie im rechtwinkligen Dreieck.', B('amplitudes-added')], [rd(A / q, 2), 'Auch a zählt mit.']] }],
      hints: ['Der Betrag eines Bruchs ist Betrag oben durch Betrag unten.', `Unten: ${m(`\\sqrt{${p}^2+${q}^2}=${h}`)}.`], solution: `${de(A / p, 2)} und ${m(`\\frac{${A}}{${h}}=${k}`)}. Hohe Frequenzen kommen schwächer vor.`,
    }); }
    if (l === 4) { const phi = (Math.atan2(q, p) * 180) / PI; return ask({
      instruction: `${f}. Für ${m(`a=${p}`)} und ${m(`\\omega=${q}`)}: Um wie viel Grad ist diese Welle verschoben, also welchen Winkel hat F? Runde auf ganze Grad.`,
      find: [{ name: '\\varphi', value: Math.round(-phi), tolerance: 0.6, wrong: [[Math.round(phi), 'Der Winkel des Nenners wird abgezogen, also mit Minus.'], [Math.round(phi - 90), 'Umgedreht: ω steht oben, a unten.']] }],
      hints: ['Oben ist der Winkel 0. Der Winkel des Nenners wird abgezogen.', `${m(`-\\arctan\\frac{${q}}{${p}}`)}.`], solution: `Rund ${de(Math.round(-phi))}°. Schnelle Wellen hinken bis zu 90° hinterher.`,
    }); }
    const [a, part] = [rng.int(2, 20), rng.pick([2, 1])];
    const w = a * Math.sqrt(part === 2 ? 3 : 1);
    return ask({
      instruction: `${f}. Hier ist ${m(`a=${a}`)}. Bei welchem ω ist der Betrag nur noch ${part === 2 ? 'halb so groß' : m('\\frac{1}{\\sqrt{2}}') + '-mal so groß'} wie bei ${m('\\omega=0')}? Runde auf zwei Stellen nach dem Komma.`,
      find: [{ name: '\\omega', value: rd(w, 2), tolerance: 0.0101, wrong: [[2 * a, `Setz ein: ${m(`\\sqrt{a^2+\\omega^2}`)} muss ${part === 2 ? 'doppelt so groß wie a' : 'das √2-Fache von a'} sein.`], [rd(a / 2, 2), 'Der Nenner muss größer werden, also ω auch.']] }],
      hints: [`Der Nenner muss ${part === 2 ? 'sich verdoppeln' : 'um √2 wachsen'}: ${m(`\\sqrt{${a}^2+\\omega^2}=${part === 2 ? 2 * a : `\\sqrt{2}\\cdot ${a}`}`)}.`, `Quadrieren: ${m(`\\omega^2=${part === 2 ? 3 * a * a : a * a}`)}.`], solution: `${m('\\omega')} ist ${part === 2 ? `${m(`\\sqrt{3}\\cdot ${a}`)}, rund ${de(w, 2)}` : `genau a, also ${a}. Das ist die Grenzfrequenz`}.`,
    });
  },
};
const X = (x: readonly number[]) => ({ x0: x[0]! + x[1]! + x[2]! + x[3]!, re: x[0]! - x[2]!, im: x[3]! - x[1]!, x2: x[0]! - x[1]! + x[2]! - x[3]! });
const sumOf = (xs: readonly number[]): string => xs.map((v, i) => (i ? (v < 0 ? `-${-v}` : `+${v}`) : String(v))).join('');
export const dftFour: Spec = {
  id: nuGen('dft-four'), title: 'Vier Messwerte zerlegen', skills: D, difficulties: ALL, provokes: [], ...VALUES,
  makeCore(rng, l) {
    const x = until(() => { const v = Array.from({ length: 4 }, () => rng.int(-5, 6)); const r = X(v); return r.re && r.im && r.x0 && r.x2 && new Set(v).size > 2 ? v : null; });
    const r = X(x); const list = m(x.join(';\\ '));
    const turn = `Die Faktoren für ${m('X_1')} sind ${m('1,\\ -i,\\ -1,\\ i')}.`;
    if (l === 1) return ask({
      instruction: `Vier Messwerte: ${list}. ${m('X_0')} ist die Summe aller Werte. Für ${m('X_2')} wechseln die Vorzeichen: plus, minus, plus, minus. Wie groß sind beide?`,
      find: [{ name: 'X_0', value: r.x0, wrong: [[r.x0 / 4, 'Das ist der Mittelwert. X₀ ist die Summe.']] }, { name: 'X_2', value: r.x2, wrong: [[-r.x2, 'Der erste Wert bekommt ein Plus.'], [r.x0, 'Jeder zweite Wert bekommt ein Minus.']] }],
      hints: ['X₀: einfach zusammenzählen.', `X₂: ${m(sumOf([x[0]!, -x[1]!, x[2]!, -x[3]!]))}.`], solution: `${m(`X_0=${r.x0}`)} und ${m(`X_2=${r.x2}`)}.`,
    });
    if (l === 2) return ask({
      instruction: `Vier Messwerte: ${list}. ${turn} Wie groß sind Realteil und Imaginärteil von ${m('X_1')}?`,
      find: [{ name: '\\text{Realteil}', value: r.re, wrong: [[-r.re, 'Der erste Wert zählt plus, der dritte minus.']] }, { name: '\\text{Imaginärteil}', value: r.im, wrong: [[-r.im, 'Der zweite Wert bekommt −i, der vierte +i.']] }],
      hints: ['Ohne i: erster minus dritter Wert.', `Mit i: vierter minus zweiter Wert, ${m(`${x[3]}${signed(-x[1]!) || '-0'}`)}.`], solution: `${m(`X_1=${r.re}${signed(r.im, 'i')}`)}.`,
    });
    if (l === 3) { const [p, q, h] = until(() => { const t = rng.pick(TRIPLES); return t[2] <= 13 ? t : null; }); const [u, v] = [rng.int(-3, 5), rng.int(-3, 5)]; const y = [u + p, v, u, v + q]; return ask({
      instruction: `Vier Messwerte: ${m(y.join(';\\ '))}. ${turn} Wie groß ist der Betrag von ${m('X_1')}, und wie hoch ist die Welle dazu? Ihre Höhe ist ${m('\\frac{2}{N}\\cdot|X_1|')} mit ${m('N=4')}.`,
      find: [{ name: '|X_1|', value: h, wrong: [[p + q, 'Real- und Imaginärteil stehen senkrecht aufeinander.', B('amplitudes-added')]] }, { name: 'A', value: h / 2, wrong: [[h, 'Nimm noch mal 2 durch 4.'], [h / 4, 'Die andere Hälfte steckt im Spiegelbild X₃. Darum steht oben eine 2.', B('mirror-as-tone')]] }],
      hints: [`Realteil ${p}, Imaginärteil ${q}.`, `${m(`\\sqrt{${p}^2+${q}^2}=${h}`)}.`], solution: `Betrag ${h}, die Welle ist ${de(h / 2)} hoch.`,
    }); }
    if (l === 4) return ask({
      instruction: `Vier Messwerte: ${list}. Es ist ${m(`X_1=${r.re}${signed(r.im, 'i')}`)}. Wie groß sind ${m('X_0')} und ${m('X_3')} (Realteil und Imaginärteil)? Bei echten Messwerten ist ${m('X_3')} das Spiegelbild von ${m('X_1')}.`,
      find: [{ name: 'X_0', value: r.x0, wrong: [[r.x0 / 4, 'X₀ ist die Summe, nicht der Mittelwert.']] }, { name: '\\text{Re }X_3', value: r.re, wrong: [[-r.re, 'Beim Spiegeln dreht sich nur der Imaginärteil um.']] }, { name: '\\text{Im }X_3', value: -r.im, wrong: [[r.im, 'Beim Spiegeln dreht sich das Vorzeichen beim i.']] }],
      hints: ['Spiegelbild heißt konjugiert: Nur das Vorzeichen vor dem i ändert sich.', `X₀: ${m(sumOf(x))}.`], solution: `${m(`X_0=${r.x0}`)} und ${m(`X_3=${r.re}${signed(-r.im, 'i')}`)}. Mehr als bis N halbe musst du nie rechnen.`,
    });
    return ask({
      instruction: `Rückwärts: ${m(`X_0=${r.x0}`)}, ${m(`X_1=${r.re}${signed(r.im, 'i')}`)}, ${m(`X_2=${r.x2}`)}, ${m(`X_3=${r.re}${signed(-r.im, 'i')}`)}. Wie groß waren die ersten beiden Messwerte? Es ist ${m('x_0=\\frac{X_0+X_1+X_2+X_3}{4}')} und ${m('x_1=\\frac{X_0+iX_1-X_2-iX_3}{4}')}.`,
      find: [{ name: 'x_0', value: x[0]!, wrong: [[4 * x[0]!, 'Teil noch durch 4.']] }, { name: 'x_1', value: x[1]!, wrong: [[4 * x[1]!, 'Teil noch durch 4.'], [(r.x0 - r.x2 + 2 * r.im) / 4, 'i mal i ist −1. Das dreht das Vorzeichen.']] }],
      hints: [`Für x₀ heben sich die Teile mit i weg: ${m(`\\frac{${r.x0}${signed(2 * r.re)}${signed(r.x2)}}{4}`)}.`, `Für x₁: ${m(`iX_1-iX_3=${-2 * r.im}`)}.`], solution: `${m(`x_0=${x[0]}`)} und ${m(`x_1=${x[1]}`)}. Es geht nichts verloren: Vier Werte hinein, vier Zahlen heraus.`,
    });
  },
};
export const dftBins: Spec = {
  id: nuGen('dft-bins'), title: 'Von der Platznummer zur Frequenz', skills: D, difficulties: [1, 2, 3, 4], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [N, df] = [rng.pick([8, 10, 16, 20, 32, 50, 64, 100]), rng.pick([1, 2, 5, 10, 20, 25, 50])]; const fs = N * df;
    const k = rng.int(2, Math.floor(N / 2) - 1 || 2);
    const R = `Ein Sensor misst ${fs}-mal je Sekunde. Du nimmst ${N} Werte und rechnest die DFT.`;
    if (l === 1) return ask({
      instruction: `${R} Welchen Abstand haben zwei Linien im Spektrum, und welche Frequenz gehört zu ${m(`k=${k}`)} (in Hertz)?`,
      find: [{ name: '\\Delta f', value: df, wrong: [[rd(N / fs), 'Umgedreht. Das ist die Messdauer in Sekunden.']] }, { name: 'f', value: k * df, wrong: [[k, 'k ist nur die Platznummer. Mal Abstand wird daraus eine Frequenz.', B('bin-is-hertz')]] }],
      hints: ['Abstand: Messwerte je Sekunde durch Anzahl.', `${m(`\\frac{${fs}}{${N}}=${df}`)}, dann mal ${k}.`], solution: `${df} Hz Abstand, also ${k * df} Hz.`,
    });
    if (l === 2) return ask({
      instruction: `${R} Im Spektrum ragt eine Linie bei ${k * df} Hz heraus. Welche Platznummer k hat sie, und bei welchem ${m('k')} steht ihr Spiegelbild?`,
      find: [{ name: 'k', value: k, wrong: [[k * df, 'Das ist die Frequenz. Teil sie durch den Abstand der Linien.', B('bin-is-hertz')]] }, { name: '\\text{Spiegelbild}', value: N - k, wrong: [[N / 2 - k, `Gespiegelt wird an der Mitte, die Summe beider Plätze ist ${N}.`], [fs - k * df, 'Das ist wieder eine Frequenz, gefragt ist der Platz.', B('bin-is-hertz')]] }],
      hints: [`Der Abstand der Linien ist ${df} Hz.`, `Das Spiegelbild steht bei ${m('N-k')}.`], solution: `k = ${k} und ${N - k}. Beide gehören zu ein und derselben Schwingung.`,
    });
    if (l === 3) return ask({
      instruction: `${R} Welche Frequenz ist die höchste, die du noch richtig erkennen kannst, und wie lange dauert die Messung (in Sekunden)? Runde auf drei Stellen nach dem Komma.`,
      find: [{ name: 'f_{max}', value: fs / 2, wrong: [[fs, 'Jede Schwingung braucht mindestens zwei Messwerte. Also nur die Hälfte.', B('mirror-as-tone')]] }, { name: 'T', value: rd(N / fs, 3), tolerance: 0.0006, wrong: [[df, 'Umgedreht. Das ist der Abstand der Linien.']] }],
      hints: ['Ein Berg und ein Tal: zwei Werte je Schwingung.', `Dauer: ${m(`\\frac{${N}}{${fs}}`)}.`], solution: `${fs / 2} Hz und ${de(N / fs, 3)} s.`,
    });
    const [want, high] = [rng.pick([0.1, 0.2, 0.5, 1, 2]), rng.int(2, 20) * 50];
    return ask({
      instruction: `Du willst Schwingungen bis ${high} Hz messen und dabei Frequenzen mit ${de(want)} Hz Abstand auseinanderhalten. Wie oft je Sekunde musst du mindestens messen, und wie viele Werte brauchst du?`,
      find: [{ name: 'f_s', value: 2 * high, wrong: [[high, 'Je Schwingung brauchst du mindestens zwei Werte.', B('mirror-as-tone')]] }, { name: 'N', value: rd((2 * high) / want), wrong: [[rd(high / want), 'Rechne mit der Messrate, nicht mit der höchsten Frequenz.'], [2 * high * want, `Teil durch den Abstand, nicht mal.`]] }],
      hints: ['Doppelte höchste Frequenz.', `${m(`N=\\frac{${2 * high}}{${d(want)}}`)}.`], solution: `${2 * high} Messungen je Sekunde und ${de((2 * high) / want)} Werte, das dauert ${de(1 / want)} s. Feinere Auflösung kostet immer Zeit.`,
    });
  },
};
export const dftAlias: Spec = {
  id: nuGen('dft-alias'), title: 'Wenn zu selten gemessen wird', skills: D, difficulties: [3, 5], provokes: [B('mirror-as-tone')], ...VALUES,
  makeCore(rng, l) {
    const fs = l === 3 ? rng.int(4, 40) * 10 : rng.pick([24, 25, 30, 50, 60]);
    if (l === 3) { const f = until(() => { const x = rng.int(Math.floor(fs / 2) + 1, fs - 1); return x === fs / 2 ? null : x; }); return ask({
      instruction: `Du misst ${fs}-mal je Sekunde, aber die Maschine schwingt mit ${f} Hz. Bei welcher Frequenz taucht sie fälschlich im Spektrum auf?`,
      find: [{ name: 'f', value: fs - f, wrong: [[f, `Über ${de(fs / 2)} Hz kannst du bei dieser Messrate nichts richtig sehen.`, B('mirror-as-tone')], [rd(f - fs / 2), `Gespiegelt wird an ${de(fs / 2)}, nicht abgezogen.`]] }],
      hints: [`Alles über ${de(fs / 2)} Hz wird nach unten gespiegelt.`, `${m(`${fs}-${f}`)}.`], solution: `Bei ${fs - f} Hz. Darum gehört vor jede Messung ein Filter, der hohe Frequenzen wegnimmt.`,
    }); }
    const k = rng.int(1, 3); const off = until(() => { const x = rng.int(-Math.floor(fs / 2) + 1, Math.floor(fs / 2) - 1); return x === 0 ? null : x; }); const f = k * fs + off;
    return ask({
      instruction: `Eine Kamera macht ${fs} Bilder je Sekunde und filmt ein Rad mit einem weißen Strich. Das Rad dreht sich ${f}-mal je Sekunde. Wie viele Umdrehungen je Sekunde siehst du im Film? Gib ein Minus an, wenn es rückwärts zu laufen scheint.`,
      find: [{ name: 'f', value: off, wrong: [[-off, off < 0 ? 'Das Rad schafft von Bild zu Bild nicht ganz volle Umdrehungen. Es scheint rückwärts zu laufen.' : 'Von Bild zu Bild geht es etwas mehr als volle Umdrehungen weiter, also vorwärts.'], [f, 'So schnell kann der Film das nicht zeigen.', B('mirror-as-tone')]] }],
      hints: [`Ganze Umdrehungen zwischen zwei Bildern siehst du nicht. Welches Vielfache von ${fs} liegt am nächsten?`, `${m(`${f}-${k}\\cdot ${fs}`)}.`], solution: `${de(off)} je Sekunde. Daher laufen Räder im Western rückwärts.`,
    });
  },
};
export const SIGNAL_GENERATORS: readonly Spec[] = [spectrumRead, spectrumAmplitude, spectrumDistortion, pulseSpectrum, pulseRules, decaySpectrum, dftFour, dftBins, dftAlias];
