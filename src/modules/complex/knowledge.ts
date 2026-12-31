/** Wissenskarten CX1–CX12 Komplexe Zahlen und Schwingungen. */
import type { Law } from '@core/knowledge/types';
import { asLatex, type DomainSpec, type Latex } from '@core/math/types';
import { CX, cxBug as B, cxLab, cxLaw as L, cxRule as R, cxSkill as S } from './ids';

const tex = (s: TemplateStringsArray): Latex => asLatex(String.raw(s));
const C: DomainSpec = { variables: [], complex: {} };
const IN = (unknown: string): DomainSpec => ({ variables: [{ name: unknown, set: 'R', role: 'unknown' }], complex: { unknown } });
const REAL = (...names: string[]): DomainSpec => ({ variables: names.map((name) => ({ name, set: 'R', role: 'parameter' as const })), complex: {} });
const law = (l: Omit<Law, 'moduleId' | 'tags' | 'rules'> & { rules?: Law['rules'] }): Law => ({ moduleId: CX, tags: ['formelsammlung'], rules: [], ...l });
const steps = (...rows: (readonly [Latex, string])[]) => rows.map(([latex, because]) => ({ latex, because }));
const POINTER = cxLab('pointer');

export const CX_LAWS: readonly Law[] = [
  law({
    id: L('unit'), kind: 'definition', code: 'CX1', title: 'Die Zahl i',
    statement: tex`(a+bi)(c+di)=(ac-bd)+(ad+bc)i`, check: 'identity', conditions: REAL('a', 'b', 'c', 'd'),
    conditionsText: 'i ist die Zahl mit i² = −1. Sonst rechnest du mit i wie mit x.',
    derivedFrom: [],
    derivation: { idea: 'Ausmultiplizieren wie immer, dann i² durch −1 ersetzen. Beispiel (2 + 3i)(1 − i).', kind: 'argument', steps: steps([tex`(2+3i)(1-i)`, 'die Aufgabe'], [tex`2-2i+3i-3i^2`, 'jeder Teil mal jeder Teil'], [tex`2+i+3`, 'i² ist −1, aus −3i² wird +3'], [tex`5+i`, 'Zahl zu Zahl, i zu i']) },
    howTo: ['Klammern ausmultiplizieren.', 'Jedes i² durch −1 ersetzen.', 'Teile ohne i und Teile mit i getrennt zusammenzählen.'],
    mnemonics: [{ text: 'Mal i heißt: um 90° drehen. Zweimal gedreht zeigt genau in die Gegenrichtung, also mal −1.', type: 'bild' }],
    pitfalls: [B('i-squared'), B('square-split')], rules: [R('i-power'), R('expand'), R('i-squared'), R('finish')], skills: [S('arith')], visual: POINTER,
  }),
  law({
    id: L('conjugate'), kind: 'law', code: 'CX2', title: 'Konjugieren und teilen',
    statement: tex`\frac{1}{a+bi}=\frac{a-bi}{a^2+b^2}`, check: 'identity', conditions: REAL('a', 'b'),
    conditionsText: 'a und b nicht beide 0; die konjugierte Zahl zu a + bi heißt a − bi',
    derivedFrom: [L('unit')],
    derivation: { idea: 'Mit dem Gegenstück erweitern, dann wird der Nenner eine gewöhnliche Zahl.', kind: 'algebraic', steps: steps([tex`\frac{1}{a+bi}`, 'oben und unten mal (a − bi)'], [tex`\frac{a-bi}{(a+bi)(a-bi)}`, 'dritte binomische Formel'], [tex`\frac{a-bi}{a^2-b^2i^2}`, 'i² ist −1'], [tex`\frac{a-bi}{a^2+b^2}`, 'unten steht kein i mehr']) },
    howTo: ['Gegenstück zum Nenner bilden: nur das Vorzeichen vor i drehen.', 'Oben und unten damit malnehmen.', 'Unten steht a² + b². Beide Teile einzeln teilen.'],
    mnemonics: [{ text: 'Das Spiegelbild im See: Rechts bleibt rechts, nur oben und unten sind vertauscht.', type: 'bild' }],
    pitfalls: [B('conj-below-only'), B('conj-real')], rules: [R('extend'), R('split')], skills: [S('divide')],
  }),
  law({
    id: L('modulus'), kind: 'definition', code: 'CX3', title: 'Betrag und Winkel',
    statement: tex`|a+bi|=\sqrt{a^2+b^2},\quad\tan\varphi=\frac{b}{a}`, check: 'none', conditions: C,
    conditionsText: 'Zeigt der Zeiger nach links (a < 0), kommen zum Winkel vom Taschenrechner 180° dazu.',
    derivedFrom: [L('unit')],
    derivation: { idea: 'Der Zeiger ist die lange Seite eines rechtwinkligen Dreiecks. Beispiel 3 + 4i.', kind: 'argument', steps: steps([tex`|3+4i|`, '3 nach rechts, 4 nach oben'], [tex`\sqrt{3^2+4^2}`, 'Pythagoras mit den Längen'], [tex`5`, 'Länge des Zeigers']) },
    howTo: ['Skizze: rechts oder links, oben oder unten?', 'Länge mit dem Pythagoras, ohne i.', 'Winkel mit tan⁻¹ von b durch a, bei Zeigern nach links plus 180°.'],
    mnemonics: [{ text: 'Erst skizzieren, dann tippen.', type: 'satz' }],
    pitfalls: [B('modulus-with-i'), B('quadrant')], skills: [S('plane')], visual: POINTER,
  }),
  law({
    id: L('euler'), kind: 'law', code: 'CX4', title: 'Eulerform',
    statement: tex`r\cdot e^{i\varphi}=r\cos\varphi+i\,r\sin\varphi`, check: 'identity', verifyAs: tex`r\cdot e^{i\cdot t}=r\cdot\cos(t)+i\cdot r\cdot\sin(t)`, conditions: REAL('r', 't'),
    conditionsText: 'φ in Bogenmaß: 180° sind π. r ist die Länge des Zeigers.',
    derivedFrom: [L('modulus')],
    derivation: { idea: 'Beispiel: Länge 2, Winkel π/3, das sind 60°.', kind: 'argument', steps: steps([tex`2\cdot e^{i\frac{\pi}{3}}`, 'die Aufgabe'], [tex`2\cdot\cos(\frac{\pi}{3})+2\cdot\sin(\frac{\pi}{3})\cdot i`, 'nach rechts der Kosinus, nach oben der Sinus'], [tex`1+\sqrt{3}\cdot i`, 'cos 60° ist ½, sin 60° ist ½√3']) },
    howTo: ['Winkel in Grad umdenken: π sind 180°.', 'Länge mal Kosinus gibt den Teil ohne i.', 'Länge mal Sinus gibt den Teil mit i.'],
    mnemonics: [{ text: 'Der Kosinus liegt, der Sinus steht.', type: 'satz' }],
    pitfalls: [B('sin-cos-swap')], skills: [S('polar')], visual: POINTER,
  }),
  law({
    id: L('polar-product'), kind: 'shortcut', code: 'CX5', title: 'Malnehmen und hochnehmen in Polarform',
    statement: tex`\left(r\cdot e^{i\varphi}\right)^n=r^n\cdot e^{i\cdot n\varphi}`, check: 'identity', verifyAs: tex`\left(r\cdot e^{i\cdot t}\right)^3=r^3\cdot e^{i\cdot 3t}`, conditions: REAL('r', 't'),
    conditionsText: 'für ganze Hochzahlen n; beim Malnehmen: Längen malnehmen, Winkel addieren',
    derivedFrom: [L('euler')],
    derivation: { idea: 'Drei gleiche Zeiger malnehmen.', kind: 'argument', steps: steps([tex`\left(r\cdot e^{i\cdot t}\right)^3`, 'dreimal derselbe Zeiger'], [tex`r^3\cdot e^{i\cdot t+i\cdot t+i\cdot t}`, 'Potenzgesetz: Hochzahlen addieren'], [tex`r^3\cdot e^{i\cdot 3t}`, 'dreimal gedreht']) },
    howTo: ['In die Polarform wechseln.', 'Länge hoch n, Winkel mal n.', 'Volle Drehungen von 360° abziehen.'],
    mnemonics: [{ text: 'Längen mal, Winkel plus.', type: 'satz' }],
    replaces: { lawIds: [L('unit')], when: 'Die Hochzahl ist größer als 3.', shortWay: [tex`\left(\sqrt{2}\right)^8\cdot e^{i\cdot 2\pi}`, tex`16`], longWay: [tex`(1+i)^8`, tex`(2i)^4`, tex`(-4)^2`, tex`16`] },
    pitfalls: [B('angle-times')], skills: [S('polar-power')], visual: POINTER,
  }),
  law({
    id: L('roots'), kind: 'law', code: 'CX6', title: 'Alle n-ten Wurzeln',
    statement: tex`z^n=r\cdot e^{i\varphi}\;\Rightarrow\;z_k=\sqrt[n]{r}\cdot e^{i\cdot\frac{\varphi+k\cdot 360^{\circ}}{n}}`, check: 'none', conditions: IN('z'),
    conditionsText: 'k = 0, 1, …, n − 1: genau n Lösungen, gleichmäßig auf einem Kreis verteilt',
    derivedFrom: [L('polar-product')],
    derivation: { idea: 'z³ = 8: eine Lösung ist 2, die anderen beiden stecken in der quadratischen Klammer.', kind: 'argument', steps: steps([tex`z^3=8`, 'die Gleichung'], [tex`(z-2)(z^2+2z+4)=0`, '2 ist eine Lösung, also lässt sich z − 2 abspalten'], [tex`z=2\lor z=-1+\sqrt{3}\cdot i\lor z=-1-\sqrt{3}\cdot i`, 'drei Lösungen, alle mit Länge 2, um 120° versetzt']) },
    howTo: ['Rechte Seite als Länge und Winkel schreiben.', 'Wurzel aus der Länge, Winkel durch n.', 'Immer 360° : n weiterdrehen, bis n Zeiger dastehen.'],
    mnemonics: [{ text: 'Torte schneiden: n gleiche Stücke, das erste legt die Richtung fest.', type: 'bild' }],
    pitfalls: [B('one-root')], skills: [S('roots')], visual: POINTER,
  }),
  law({
    id: L('quadratic'), kind: 'law', code: 'CX7', title: 'pq-Formel mit Minus unter der Wurzel',
    statement: tex`z=-\frac{p}{2}\pm i\cdot\sqrt{q-\left(\frac{p}{2}\right)^2}`, check: 'none', conditions: IN('z'),
    conditionsText: 'für z² + pz + q = 0, wenn (p/2)² kleiner als q ist; die beiden Lösungen sind konjugiert',
    derivedFrom: [L('unit')],
    derivation: { idea: 'Beispiel z² + 4z + 13 = 0.', kind: 'argument', steps: steps([tex`z^2+4z+13=0`, 'die Gleichung'], [tex`z=-2\pm\sqrt{4-13}`, 'pq-Formel wie immer'], [tex`z=-2\pm\sqrt{-9}`, 'früher war hier Schluss'], [tex`z=-2\pm 3i`, '√−9 ist 3i, denn (3i)² ist −9'], [tex`z=-2+3i\lor z=-2-3i`, 'zwei Lösungen']) },
    howTo: ['Auf die Form z² + pz + q = 0 bringen.', 'pq-Formel, unter der Wurzel ausrechnen.', 'Steht dort ein Minus, i herausziehen.'],
    mnemonics: [{ text: 'Minus unter der Wurzel? i davor und weiter.', type: 'satz' }],
    pitfalls: [B('minus-lost')], rules: [R('sort'), R('normalize'), R('pq'), R('under'), R('root'), R('two')], skills: [S('quadratic')],
  }),
  law({
    id: L('impedance'), kind: 'law', code: 'CX8', title: 'Scheinwiderstand als Zeiger',
    statement: tex`Z=R+i\,X,\quad |Z|=\sqrt{R^2+X^2},\quad I=\frac{U}{|Z|}`, check: 'none', conditions: C,
    conditionsText: 'Reihenschaltung; Spule X = ωL nach oben, Kondensator X = −1/(ωC) nach unten. In der Elektrotechnik heißt i meist j.',
    derivedFrom: [L('modulus')],
    derivation: { idea: '3 Ω Widerstand und 4 Ω Blindwiderstand.', kind: 'argument', steps: steps([tex`|3+4i|`, 'Zeiger nach rechts und nach oben'], [tex`\sqrt{9+16}`, 'senkrecht aufeinander, also Pythagoras'], [tex`5`, '5 Ω, nicht 7 Ω']) },
    howTo: ['Widerstände nach rechts, Spulen nach oben, Kondensatoren nach unten.', 'Alles mit i zusammenzählen.', 'Länge des Zeigers ist der Scheinwiderstand.'],
    mnemonics: [{ text: 'Quer über die Wiese: 3 Schritte nach Osten und 4 nach Norden sind 5 Schritte Abstand.', type: 'bild' }],
    pitfalls: [B('impedance-sum')], skills: [S('phasor')], visual: POINTER,
  }),
  law({
    id: L('characteristic'), kind: 'law', code: 'CX9', title: 'Charakteristische Gleichung',
    statement: tex`y''+p\,y'+q\,y=0\;\Rightarrow\;\lambda^2+p\lambda+q=0`, check: 'none', conditions: IN('lambda'),
    conditionsText: 'p und q sind feste Zahlen. Zwei verschiedene λ: C₁e^(λ₁x) + C₂e^(λ₂x). Zweimal dasselbe: (C₁ + C₂x) · e^(λx).',
    derivedFrom: [L('quadratic')],
    derivation: { idea: 'Mit y = e^(λx) bringt jeder Strich ein λ nach vorn. Beispiel y″ − 5y′ + 6y = 0.', kind: 'argument', steps: steps([tex`\lambda^2-5\lambda+6=0`, 'e^(λx) ausgeklammert, es ist nie 0'], [tex`(\lambda-2)(\lambda-3)=0`, 'Summe 5, Produkt 6'], [tex`\lambda=2\lor\lambda=3`, 'also y = C₁e²ˣ + C₂e³ˣ']) },
    howTo: ['Striche in Hochzahlen von λ verwandeln.', 'Quadratische Gleichung lösen.', 'Zu jeder Lösung eine e-Funktion, bei doppelter kommt ein x davor.', 'Mit zwei Startwerten C₁ und C₂ bestimmen.'],
    mnemonics: [{ text: 'Aus jedem Strich wird ein λ.', type: 'satz' }],
    pitfalls: [B('double-root')], skills: [S('second-order')],
  }),
  law({
    id: L('damped'), kind: 'law', code: 'CX10', title: 'Gedämpfte Schwingung',
    statement: tex`\lambda=-\delta\pm i\omega\;\Rightarrow\;y=e^{-\delta t}\cdot\left(C_1\cos(\omega t)+C_2\sin(\omega t)\right)`, check: 'none', conditions: IN('lambda'),
    conditionsText: 'δ ist die Dämpfung, ω das Tempo. Ist δ = 0, schwingt es ewig. Ohne i kriecht es nur zurück.',
    derivedFrom: [L('characteristic'), L('euler')],
    derivation: { idea: 'Beispiel y″ + 2y′ + 5y = 0.', kind: 'argument', steps: steps([tex`\lambda^2+2\lambda+5=0`, 'charakteristische Gleichung'], [tex`\lambda=-1\pm\sqrt{1-5}`, 'pq-Formel'], [tex`\lambda=-1\pm 2i`, 'δ = 1 und ω = 2: Es klingt mit e⁻ᵗ ab und schwingt mit cos(2t)']) },
    howTo: ['Durch die Masse teilen, bis vor y″ nichts mehr steht.', 'Charakteristische Gleichung lösen.', 'Realteil in die e-Funktion, Zahl vor i in Kosinus und Sinus.'],
    mnemonics: [{ text: 'Ohne i klingt es, mit i schwingt es.', type: 'satz' }],
    pitfalls: [B('parts-swapped')], skills: [S('vibration')], visual: POINTER,
  }),
  law({
    id: L('forced'), kind: 'law', code: 'CX11', title: 'Erzwungene Schwingung',
    statement: tex`y''+\omega_0^2\,y=s\cdot\cos(\omega t)\;\Rightarrow\;y_p=\frac{s}{\omega_0^2-\omega^2}\cdot\cos(\omega t)`, check: 'none', conditions: IN('A'),
    conditionsText: 'ohne Dämpfung und nur, wenn der Antrieb nicht den Eigentakt trifft. Trifft er ihn: Ansatz mal t, der Ausschlag wächst.',
    derivedFrom: [L('characteristic')],
    derivation: { idea: 'y″ + 4y = 3 cos x mit dem Ansatz A · cos x. Zweimal abgeleitet ist das −A · cos x.', kind: 'argument', steps: steps([tex`-A+4A=3`, 'die Zahlen vor cos x verglichen'], [tex`3A=3`, 'zusammengefasst'], [tex`A=1`, 'also y = C₁cos(2x) + C₂sin(2x) + cos x']) },
    howTo: ['Freie Lösung bestimmen.', 'Ansatz im Takt des Antriebs, mit Kosinus und Sinus.', 'Zweimal ableiten, einsetzen, Zahlen vergleichen.', 'Beides zusammenzählen.'],
    mnemonics: [{ text: 'Schaukel anschubsen: Im richtigen Takt genügt ein Finger.', type: 'bild' }],
    pitfalls: [B('derive-twice'), B('resonance-ansatz')], skills: [S('forced')],
  }),
  law({
    id: L('system'), kind: 'law', code: 'CX12', title: 'Systeme mit Eigenwerten',
    statement: tex`\vec{x}'=A\vec{x}\;\Rightarrow\;\vec{x}=C_1e^{\lambda_1t}\,\vec{v}_1+C_2e^{\lambda_2t}\,\vec{v}_2`, check: 'none', conditions: IN('lambda'),
    conditionsText: 'λ sind die Eigenwerte von A, v die Eigenvektoren dazu; gilt für zwei verschiedene Eigenwerte',
    derivedFrom: [L('characteristic')],
    derivation: { idea: 'Zwei Tanks mit x′ = −0,1(x − y) und y′ = 0,1(x − y).', kind: 'argument', steps: steps([tex`(-0{,}1-\lambda)^2-0{,}1^2=0`, 'Determinante von A − λ gleich 0'], [tex`\lambda^2+0{,}2\lambda=0`, 'ausmultipliziert'], [tex`\lambda=0\lor\lambda=-0{,}2`, '0: die Summe bleibt. −0,2: der Unterschied schrumpft doppelt so schnell wie 0,1']) },
    howTo: ['Matrix aus den Vorzahlen aufschreiben.', 'Eigenwerte und Eigenvektoren bestimmen.', 'Zu jedem Paar eine e-Funktion mal Vektor.', 'Mit den Startwerten C₁ und C₂ festlegen.'],
    mnemonics: [{ text: 'In die Mitte und den Unterschied zerlegen: Die Mitte bleibt, der Unterschied verschwindet.', type: 'bild' }],
    pitfalls: [B('one-tank')], skills: [S('system')],
  }),
];
