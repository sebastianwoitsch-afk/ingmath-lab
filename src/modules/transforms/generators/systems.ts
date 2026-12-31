/** Übertragungsfunktion: RC-Glied, Zeitkonstante, Kette, Regelkreis, Stabilität. */
import { shuffle } from '@core/learning/generator/choice';
import { lead, signed } from '../../derivatives/generators/common';
import { nuBug as B, nuGen, nuSkill } from '../../numerics/ids';
import { ask, choose, d, de, m, option, rd, type Spec, until, VALUES } from '../../numerics/generators/common';

const S = [nuSkill('transfer')];
/** 1 + 2s */
const low = (T: number): string => `1+${T === 1 ? '' : d(T)}s`;

export const transferRc: Spec = {
  id: nuGen('transfer-rc'), title: 'RC-Glied: Ausgang durch Eingang', skills: S, difficulties: [1, 2, 3], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [R, C] = [rng.pick([1, 2, 4, 5, 10, 20, 47, 100]), rng.pick([0.1, 0.2, 0.5, 1, 2, 5, 10])]; const T = rd(R * C);
    const G = `Ein RC-Glied hat ${m('G(s)=\\frac{1}{1+sT}')} mit ${m('T=R\\cdot C')}.`;
    if (l === 1) return ask({
      instruction: `${G} R ist ${R} kΩ, C ist ${de(C)} µF. Wie groß ist die Zeitkonstante T in Millisekunden, und wie groß ist G bei ${m('s=0')}, also bei Gleichspannung?`,
      find: [{ name: 'T', value: T, wrong: [[rd(R / C), 'Malnehmen, nicht teilen.'], [rd(T * 1000), 'Kiloohm mal Mikrofarad sind schon Millisekunden.']] }, { name: 'G(0)', value: 1, wrong: [[0, 'Setz s = 0 ein: Unten bleibt die 1.']] }],
      hints: ['Kilo mal Mikro ist Milli.', `${m(`${R}\\cdot ${d(C)}`)}, und bei s = 0 steht nur noch 1 durch 1 da.`], solution: `T = ${de(T)} ms und G(0) = 1: Gleichspannung kommt unverändert durch.`,
    });
    if (l === 2) { const [p, q, h] = rng.pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]] as const); const U = h * rng.int(1, 6); return ask({
      instruction: `${G} Bei einer Wechselspannung ist ${m(`\\omega T=\\frac{${p}}{${q}}`)}. Am Eingang liegen ${U} V Scheitelwert. Wie viel kommt am Ausgang an? Der Betrag ist ${m('|G|=\\frac{1}{\\sqrt{1+(\\omega T)^2}}')}.`,
      find: [{ name: '|G|', value: q / h, tolerance: 0.0006, wrong: [[h / q, 'Umgedreht. Am Ausgang kommt weniger an als am Eingang.', B('flipped-ratio')], [rd(1 / (1 + p / q), 6), 'Erst quadrieren, dann 1 dazu, dann die Wurzel.']] }, { name: 'U_a', value: rd((U * q) / h), tolerance: 0.006, wrong: [[rd((U * h) / q), 'Der Ausgang kann nicht größer sein als der Eingang.', B('flipped-ratio')]] }],
      hints: [`Unter der Wurzel steht ${m(`1+\\frac{${p * p}}{${q * q}}`)}.`, `Das ist ${m(`\\frac{${h * h}}{${q * q}}`)}, die Wurzel davon ${m(`\\frac{${h}}{${q}}`)}.`], solution: `${m(`|G|=\\frac{${q}}{${h}}`)}, also ${de((U * q) / h, 2)} V.`,
    }); }
    const f = 1000 / (2 * Math.PI * T);
    return ask({
      instruction: `${G} R ist ${R} kΩ, C ist ${de(C)} µF. Bei welcher Frequenz ist ${m('\\omega T=1')}? Gib die Grenzfrequenz ${m('f_g=\\frac{1}{2\\pi T}')} in Hertz auf eine Stelle nach dem Komma an.`,
      find: [{ name: 'f_g', value: rd(f, 1), tolerance: 0.06, wrong: [[rd(1000 / T, 1), 'Das ist ω. Teil noch durch 2π.'], [rd(f / 1000, 1), 'T sind Millisekunden, nicht Sekunden.']] }],
      hints: [`T ist ${de(T)} ms, also ${m(`${d(T)}\\cdot 10^{-3}`)} s.`, `${m(`\\frac{1000}{2\\pi\\cdot ${d(T)}}`)}.`], solution: `Rund ${de(f, 1)} Hz. Dort kommen noch 71 % an, höhere Frequenzen werden immer stärker gedämpft.`,
    });
  },
};
export const transferRead: Spec = {
  id: nuGen('transfer-read'), title: 'Verstärkung, Zeitkonstante und Pol ablesen', skills: S, difficulties: [1, 2, 3, 4], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const [T, K] = [rng.pick([0.1, 0.2, 0.5, 2, 4, 5, 8, 10]), rng.int(2, 9)];
    if (l === 1) { const b = rng.int(2, 6); return ask({
      instruction: `Ein Heizkörper folgt ${m(`${lead(rd(T * b), "y'").replace('.', '{,}')}+${b}y=${K * b}u`)}. Teil durch ${b} und lies ab: ${m('T\\cdot y\'+y=K\\cdot u')}. Wie groß sind K und T?`,
      find: [{ name: 'K', value: K, wrong: [[K * b, `Vor y muss eine 1 stehen. Teil alles durch ${b}.`]] }, { name: 'T', value: T, wrong: [[rd(T * b), `Vor y muss eine 1 stehen. Teil alles durch ${b}.`]] }],
      hints: ['Vor dem y soll nichts mehr stehen.', `${m(`\\frac{${K * b}}{${b}}`)} und ${m(`\\frac{${d(T * b)}}{${b}}`)}.`], solution: `K = ${K}, T = ${de(T)}. Damit ist ${m(`G(s)=\\frac{${K}}{${low(T)}}`)}.`,
    }); }
    if (l === 2) { const U = rng.int(2, 9); return ask({
      instruction: `${m(`G(s)=\\frac{${K}}{${low(T)}}`)}. Wo liegt der Pol, und auf welchen Wert läuft der Ausgang, wenn du am Eingang dauerhaft ${U} anlegst?`,
      find: [{ name: '\\text{Pol}', value: rd(-1 / T), wrong: [[rd(1 / T), 'Setz ein: Mit Plus wird der Nenner nicht 0.', B('pole-sign')], [-T, `Lös ${m(`${low(T)}=0`)} nach s auf.`]] }, { name: 'y(\\infty)', value: K * U, wrong: [[U, 'Der Eingang wird noch verstärkt.'], [K, `Das gilt für eine 1 am Eingang. Hier sind es ${U}.`], [rd(U / K), 'Ausgang ist Verstärkung mal Eingang.', B('flipped-ratio')]] }],
      hints: ['Der Pol macht den Nenner zu 0.', 'Für den Endwert setzt du s = 0 in G ein und nimmst den Eingang mal.'], solution: `Pol bei ${de(-1 / T)}, Endwert ${m(`${K}\\cdot ${U}=${K * U}`)}. Der Pol ist negativ, also klingt alles Vorübergehende ab.`,
    }); }
    if (l === 3) { const [U, n] = [rng.int(2, 9) * 10, rng.int(1, 3)]; const v = K * U * (1 - Math.exp(-n)); return ask({
      instruction: `${m(`G(s)=\\frac{${K}}{${low(T)}}`)}, die Zeit läuft in Sekunden. Am Eingang springt der Wert von 0 auf ${U}. Wie hoch ist der Ausgang nach ${de(n * T)} ${n * T === 1 ? 'Sekunde' : 'Sekunden'}? Es gilt ${m('y=K\\cdot U\\cdot(1-e^{-\\frac{t}{T}})')}. Runde auf eine Stelle nach dem Komma.`,
      find: [{ name: 'y', value: rd(v, 1), tolerance: 0.06, wrong: [[rd(K * U * Math.exp(-n), 1), 'Das ist das Stück, das noch fehlt. Zieh es vom Endwert ab.'], [K * U, 'Das ist der Endwert nach langer Zeit.']] }],
      hints: [`In der Hochzahl steht ${m(`-\\frac{${d(n * T)}}{${d(T)}}=-${n}`)}.`, `${m(`${K * U}\\cdot(1-e^{-${n}})`)}.`], solution: `Rund ${de(v, 1)}. Das sind ${['', '63', '86', '95'][n]} % vom Endwert ${K * U}.`,
    }); }
    const [w, D] = [rng.int(2, 10), rng.pick([0.1, 0.2, 0.25, 0.5, 0.75])];
    return ask({
      instruction: `Eine Federung hat ${m(`G(s)=\\frac{${w * w}}{s^2+${d(2 * D * w)}s+${w * w}}`)}. Vergleich mit ${m('s^2+2D\\omega_0s+\\omega_0^2')}. Wie groß sind die Eigenfrequenz ω₀ und die Dämpfung D?`,
      find: [{ name: '\\omega_0', value: w, wrong: [[w * w, 'Zieh noch die Wurzel.']] }, { name: 'D', value: D, wrong: [[rd(D * w), 'Teil noch durch ω₀.'], [rd(2 * D), 'Teil noch durch 2.'], [rd(2 * D * w), 'Vor s steht 2 mal D mal ω₀.']] }],
      hints: ['Zuerst ω₀ aus der letzten Zahl.', `${m(`D=\\frac{${d(2 * D * w)}}{2\\cdot ${w}}`)}.`], solution: `ω₀ = ${w} und D = ${de(D)}. Weil D kleiner als 1 ist, schwingt die Federung über.`,
    });
  },
};
export const transferChain: Spec = {
  id: nuGen('transfer-chain'), title: 'Bausteine verketten und Regelkreis schließen', skills: S, difficulties: [3, 4, 5], provokes: [], ...VALUES,
  makeCore(rng, l) {
    if (l === 3) { const [a, b] = until(() => { const [x, y] = [rng.int(2, 9), rng.int(2, 9)]; return x * y === x + y ? null : [x, y]; }); const [p, q] = until(() => { const [x, y] = [rng.int(1, 6), rng.int(1, 6)]; return x === y ? null : [x, y]; }); return ask({
      instruction: `Ein Verstärker ${m(`G_1=\\frac{${a}}{${low(p)}}`)} steuert einen Motor ${m(`G_2=\\frac{${b}}{${low(q)}}`)} an. Welche Verstärkung haben beide zusammen, und welche Zahlen stehen im gemeinsamen Nenner ${m('1+ps+qs^2')}?`,
      find: [{ name: 'K', value: a * b, wrong: [[a + b, 'Der zweite verstärkt, was der erste schon verstärkt hat. Also malnehmen.', B('gains-added')]] }, { name: 'p', value: p + q, wrong: [[p * q, 'Das ist die Zahl vor s².']] }, { name: 'q', value: p * q, wrong: [[p + q, 'Das ist die Zahl vor s.']] }],
      hints: ['Hintereinander heißt malnehmen, oben und unten.', `${m(`(${low(p)})(${low(q)})`)} ausmultiplizieren.`], solution: `${m(`G=\\frac{${a * b}}{1+${p + q}s+${p * q === 1 ? '' : p * q}s^2}`)}.`,
    }); }
    if (l === 4) { const [K, T] = [rng.pick([3, 4, 7, 9, 19]), 0]; const base = rng.int(1, 6); const t = base * (K + 1) + T; return ask({
      instruction: `Ein Regler mit Strecke hat zusammen ${m(`G=\\frac{${K}}{${low(t)}}`)}. Du schließt den Regelkreis: ${m('G_w=\\frac{G}{1+G}')}. Wieder hat ${m('G_w=\\frac{K_w}{1+T_ws}')} diese Form. Wie groß sind ${m('K_w')} und ${m('T_w')}?`,
      find: [{ name: 'K_w', value: K / (K + 1), tolerance: 0.0006, wrong: [[K / (1 - K), 'Im Nenner steht 1 plus G.', B('feedback-minus')], [K, 'Durch die Rückführung sinkt die Verstärkung unter 1.']] }, { name: 'T_w', value: base, wrong: [[t, 'Der geschlossene Kreis ist schneller.'], [rd(t / K, 4), `Geteilt wird durch 1 + K, also ${K + 1}.`]] }],
      hints: [`Einsetzen und mit ${m(`(${low(t)})`)} erweitern: ${m(`\\frac{${K}}{1+${t}s+${K}}`)}.`, `Unten steht ${m(`${K + 1}+${t}s`)}. Kürz durch ${K + 1}.`], solution: `${m(`K_w=\\frac{${K}}{${K + 1}}`)} und ${m(`T_w=\\frac{${t}}{${K + 1}}=${base}`)}: Der Kreis ist ${K + 1}-mal schneller als die Strecke allein.`,
    }); }
    const [e, T] = [rng.pick([1, 2, 4, 5, 10, 20]), rng.int(2, 12) * 10]; const K = 100 / e - 1;
    return ask({
      instruction: `Bei einem Regler mit reiner Verstärkung bleibt ein Rest der Abweichung stehen, nämlich ${m('\\frac{1}{1+K}')}. Er soll höchstens ${e} % sein. Welches K brauchst du mindestens, und wie groß wird die Zeitkonstante, wenn die Strecke allein ${T} s hat?`,
      find: [{ name: 'K', value: K, wrong: [[100 / e, 'Unten steht 1 + K. Zieh noch 1 ab.'], [100 / e + 1, 'Im Nenner steht 1 plus K, nicht minus.', B('feedback-minus')]] }, { name: 'T_w', value: rd((T * e) / 100), wrong: [[rd(T / K, 4), 'Geteilt wird durch 1 + K.'], [T, 'Der geschlossene Kreis wird schneller.']] }],
      hints: [`${m(`1+K=\\frac{100}{${e}}`)}.`, `Die Zeit wird durch dieselbe Zahl geteilt: ${m(`\\frac{${T}}{${100 / e}}`)}.`], solution: `K = ${de(K)}, Zeitkonstante ${de((T * e) / 100)} s. In der Praxis geht das nicht beliebig weit, irgendwann fängt der Kreis zu schwingen an.`,
    });
  },
};
export const transferStable: Spec = {
  id: nuGen('transfer-stable'), title: 'Beruhigt es sich wieder?', skills: S, difficulties: [2, 4], provokes: [], ...VALUES,
  makeCore(rng, l) {
    const kind = rng.int(0, 3);
    const [a, w] = [rng.int(1, 9), rng.int(2, 9)];
    const T = [
      { right: 0, text: 'klingt ohne Schwingen ab' }, { right: 1, text: 'schwingt und klingt ab' }, { right: 2, text: 'schwingt ewig gleich weiter' }, { right: 3, text: 'schaukelt sich auf oder wächst weg' },
    ];
    const b = until(() => { const x = rng.int(1, 9); return x === a ? null : x; });
    const poles = kind === 0 ? `s=-${a}\\text{ und }s=-${b}` : kind === 1 ? `s=-${a}\\pm ${w}i` : kind === 2 ? `s=\\pm ${w}i` : rng.chance(0.5) ? `s=${a}\\pm ${w}i` : `s=-${a}\\text{ und }s=${b}`;
    const grow = poles.startsWith(`s=-${a}\\text`) ? b : a;
    const den = kind === 0 ? `s^2${signed(a + b, 's')}${signed(a * b)}` : kind === 1 ? `s^2${signed(2 * a, 's')}${signed(a * a + w * w)}` : kind === 2 ? `s^2+${w * w}` : poles.startsWith(`s=-${a}\\text`) ? `s^2${signed(a - b, 's')}${signed(-a * b)}` : `s^2${signed(-2 * a, 's')}${signed(a * a + w * w)}`;
    const why = ['Beide Pole sind negativ und haben keinen Teil mit i. Übrig bleiben zwei abklingende e-Funktionen.', 'Der Teil mit i bringt die Schwingung, der negative Teil davor lässt sie abklingen.', 'Vor dem i steht kein Realteil. Nichts dämpft, nichts verstärkt.', `Ein Pol liegt rechts von 0. Zu ihm gehört ${m(`e^{${lead(grow, 't')}}`)}, und das wächst.`];
    return choose({
      instruction: l === 2 ? `Eine Maschine hat eine Übertragungsfunktion mit den Polen ${m(poles)}. Du stößt sie einmal an. Was passiert?` : `Der Nenner der Übertragungsfunktion ist ${m(den)}. Du stößt die Maschine einmal an. Was passiert?`,
      options: shuffle(rng, T.map((o) => option(`Sie ${o.text}.`, o.right === kind, o.right === kind ? why[kind]! : kind === 3 ? 'Schau, ob ein Pol rechts von 0 liegt.' : o.right === 3 ? 'Alle Realteile sind 0 oder negativ. Da wächst nichts.' : 'Der Realteil sagt, ob es abklingt. Ein Teil mit i sagt, ob es schwingt.', kind !== 3 && o.right === 3 ? 'pole-sign' : undefined))),
      explanation: `${l === 4 ? `Die Pole sind ${m(poles)}. ` : ''}${why[kind]}`,
    });
  },
};
export const SYSTEM_GENERATORS: readonly Spec[] = [transferRc, transferRead, transferChain, transferStable];
