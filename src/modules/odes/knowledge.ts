/** Wissenskarten DE1–DE10 Differenzialgleichungen 1. Ordnung. */
import { parseLatex } from '@core/cas/adapter/latex-parser';
import type { Law } from '@core/knowledge/types';
import { asLatex, type DomainSpec, type Latex } from '@core/math/types';
import { DG, dgBug as B, dgLab, dgLaw as L, dgRule as R, dgSkill as S } from './ids';

const tex = (s: TemplateStringsArray): Latex => asLatex(String.raw(s));
const NONE: DomainSpec = { variables: [] };
/** Zeilen vergleichen über das Richtungsfeld von y' = rhs. */
const ode = (rhs: string, at?: readonly [string, string]): DomainSpec => ({ variables: [{ name: 'x', set: 'R', role: 'parameter' }, { name: 'y', set: 'R', role: 'unknown' }], ode: { rhs: parseLatex(rhs), ...(at ? { at: { x: parseLatex(at[0]), y: parseLatex(at[1]) } } : {}) } });
const law = (l: Omit<Law, 'moduleId' | 'tags' | 'rules'> & { rules?: Law['rules'] }): Law => ({ moduleId: DG, tags: ['formelsammlung'], rules: [], ...l });
const steps = (...rows: (readonly [Latex, string])[]) => rows.map(([latex, because]) => ({ latex, because }));
const FIELD = dgLab('field');

export const DG_LAWS: readonly Law[] = [
  law({
    id: L('kinds'), kind: 'definition', code: 'DE1', title: 'Ordnung, linear, homogen',
    statement: tex`y'+a(x)\cdot y=s(x)`, check: 'none', conditions: NONE,
    conditionsText: 'So sieht jede lineare Gleichung 1. Ordnung aus. a und s dürfen beliebig von x abhängen; ist s = 0, ist sie homogen.',
    derivedFrom: [],
    howTo: ['Striche zählen: Das ist die Ordnung.', 'Steht y irgendwo hoch 2, im Sinus oder mal y′? Dann ist sie nicht linear.', 'Gibt es einen Summanden ganz ohne y? Das ist das Störglied, die Gleichung ist inhomogen.'],
    mnemonics: [{ text: 'Striche geben die Ordnung, Hochzahlen geben den Charakter.', type: 'satz' }],
    pitfalls: [B('order-power'), B('x-nonlinear')], skills: [S('classify')],
  }),
  law({
    id: L('check'), kind: 'definition', code: 'DE2', title: 'Probe: einsetzen und ableiten',
    statement: tex`y'=f(x,\,y)`, check: 'none', conditions: ode('3y'),
    conditionsText: 'Die Gleichung sagt an jedem Punkt, wie steil die Lösung dort ist.',
    derivedFrom: [],
    derivation: { idea: 'Löst 2e³ˣ die Gleichung y′ = 3y? Ableiten und mit 3y vergleichen.', kind: 'argument', steps: steps([tex`y'=3y`, 'die Gleichung'], [tex`y=C\cdot e^{3x}`, 'abgeleitet kommt 3C · e³ˣ heraus, genau dreimal y; mit C = 2 ist das 2e³ˣ']) },
    howTo: ['y ableiten.', 'y und y′ in die Gleichung einsetzen.', 'Stimmen beide Seiten für jedes x überein, ist es eine Lösung.'],
    mnemonics: [{ text: 'Wie ein Fluss mit Strömungspfeilen: Das Boot folgt überall dem Pfeil.', type: 'bild' }],
    pitfalls: [B('check-half')], skills: [S('check')], visual: FIELD,
  }),
  law({
    id: L('separate'), kind: 'law', code: 'DE3', title: 'Trennung der Variablen',
    statement: tex`\int\frac{1}{h(y)}\,dy=\int g(x)\,dx`, check: 'none', conditions: ode('x\\cdot y'),
    conditionsText: 'geht, wenn y′ = g(x) · h(y) ein Produkt ist; Stellen mit h(y) = 0 sind zusätzliche, waagerechte Lösungen',
    derivedFrom: [L('check')],
    derivation: { idea: 'Beispiel y′ = x · y.', kind: 'argument', steps: steps([tex`y'=x\cdot y`, 'die Gleichung, y′ ist dy/dx'], [tex`\int\frac{1}{y}\,dy=\int x\,dx`, 'durch y geteilt, mal dx genommen'], [tex`\ln|y|=\frac{x^2}{2}+C`, 'jede Seite für sich integriert'], [tex`y=C\cdot e^{\frac{x^2}{2}}`, 'e hoch beide Seiten; die feste Zahl heißt wieder C']) },
    howTo: ['y′ als dy/dx schreiben.', 'Alles mit y zu dy, alles mit x zu dx.', 'Beide Seiten integrieren, sofort + C.', 'Nach y auflösen.'],
    mnemonics: [{ text: 'Erst sortieren, dann waschen: y zu y, x zu x.', type: 'bild' }],
    pitfalls: [B('not-separated'), B('constant-late'), B('constant-missing')], rules: [R('separate'), R('integrate'), R('solve')], skills: [S('separate')],
  }),
  law({
    id: L('initial'), kind: 'law', code: 'DE4', title: 'Anfangswert festlegen',
    statement: tex`y(x_0)=y_0\;\Rightarrow\;C`, check: 'none', conditions: ode('2y', ['0', '5']),
    conditionsText: 'erst die allgemeine Lösung, dann einsetzen',
    derivedFrom: [L('separate')],
    derivation: { idea: 'y′ = 2y mit y(0) = 5.', kind: 'argument', steps: steps([tex`y=C\cdot e^{2x}`, 'alle Lösungen'], [tex`5=C\cdot e^{0}`, 'x = 0 und y = 5 eingesetzt'], [tex`C=5`, 'e⁰ ist 1'], [tex`y=5\cdot e^{2x}`, 'die eine Kurve durch den Startpunkt']) },
    howTo: ['Allgemeine Lösung mit C hinschreiben.', 'Für x und y die Startwerte einsetzen.', 'C ausrechnen und zurück einsetzen.'],
    mnemonics: [{ text: 'Die Gleichung sagt, wie der Fluss strömt. Der Anfangswert sagt, wo du ins Boot steigst.', type: 'bild' }],
    pitfalls: [B('start-is-c')], rules: [R('insert'), R('constant'), R('particular')], skills: [S('initial')], visual: FIELD,
  }),
  law({
    id: L('homogeneous'), kind: 'shortcut', code: 'DE5', title: 'Lineare homogene Gleichung',
    statement: tex`y'+a\cdot y=0\;\Rightarrow\;y=C\cdot e^{-ax}`, check: 'none', conditions: ode('-2y'),
    conditionsText: 'a ist eine Zahl; hängt a von x ab, steht in der Hochzahl minus seine Stammfunktion',
    derivedFrom: [L('separate')],
    derivation: { idea: 'Trennen, einmal für alle: Beispiel a = 2.', kind: 'argument', steps: steps([tex`y'+2y=0`, 'die Gleichung'], [tex`y'=-2y`, 'nach y′ aufgelöst, das Vorzeichen dreht sich'], [tex`\ln|y|=-2x+C`, 'getrennt und integriert'], [tex`y=C\cdot e^{-2x}`, 'nach y aufgelöst']) },
    howTo: ['Vorzahl von y′ wegteilen.', 'Zahl vor y mit gedrehtem Vorzeichen in die Hochzahl.', 'C davor.'],
    mnemonics: [{ text: 'Plus in der Gleichung, Minus in der Hochzahl: Es klingt ab.', type: 'satz' }],
    replaces: { lawIds: [L('separate')], when: 'Vor y steht eine feste Zahl, und rechts steht 0.', shortWay: [tex`y'+2y=0`, tex`y=C\cdot e^{-2x}`], longWay: [tex`y'=-2y`, tex`\int\frac{1}{y}\,dy=\int -2\,dx`, tex`\ln|y|=-2x+C`, tex`y=C\cdot e^{-2x}`] },
    pitfalls: [B('sign-lost')], rules: [R('isolate')], skills: [S('homogeneous')],
  }),
  law({
    id: L('variation'), kind: 'law', code: 'DE6', title: 'Variation der Konstanten',
    statement: tex`y=C(x)\cdot y_h\;\Rightarrow\;C'(x)\cdot y_h=s(x)`, check: 'none', conditions: ode('x-y'),
    conditionsText: 'für jede lineare Gleichung 1. Ordnung; y_h ist die homogene Lösung ohne C',
    derivedFrom: [L('homogeneous')],
    derivation: { idea: 'Beispiel y′ + y = x. Die homogene Lösung ist e⁻ˣ, also ist C(x) = y · eˣ.', kind: 'argument', steps: steps([tex`y'+y=x`, 'die Gleichung'], [tex`(y\cdot e^x)'=x\cdot e^x`, 'das ist C′(x): mit eˣ malgenommen ist die linke Seite eine fertige Produktregel'], [tex`y\cdot e^x=x\cdot e^x-e^x+C`, 'integriert, rechts partiell'], [tex`y=x-1+C\cdot e^{-x}`, 'alles durch eˣ geteilt, auch das C']) },
    howTo: ['Homogene Lösung bestimmen.', 'C durch C(x) ersetzen und einsetzen: Übrig bleibt C′(x) mal homogene Lösung = Störglied.', 'C′(x) integrieren, + C.', 'In y = C(x) · y_h einsetzen.'],
    mnemonics: [{ text: 'Die Konstante bekommt Beine.', type: 'satz' }],
    pitfalls: [B('variation-stop'), B('c-not-divided')], rules: [R('vary'), R('undo'), R('integrate-right'), R('unwrap')], skills: [S('variation')],
  }),
  law({
    id: L('superposition'), kind: 'law', code: 'DE7', title: 'Homogene plus spezielle Lösung',
    statement: tex`y=y_h+y_p`, check: 'none', conditions: ode('6-2y'),
    conditionsText: 'nur bei linearen Gleichungen; y_p ist irgendeine Lösung mit Störglied',
    derivedFrom: [L('homogeneous')],
    derivation: { idea: 'y′ + 2y = 6: Eine feste Zahl reicht als spezielle Lösung.', kind: 'argument', steps: steps([tex`y'+2y=6`, 'die Gleichung'], [tex`y_p=3`, 'feste Zahl: y′ = 0, also 2 · 3 = 6'], [tex`y_h=C\cdot e^{-2x}`, 'ohne die 6'], [tex`y=3+C\cdot e^{-2x}`, 'zusammengezählt']) },
    howTo: ['Homogene Lösung mit C.', 'Eine einzige spezielle Lösung suchen.', 'Zusammenzählen. Erst danach den Anfangswert einsetzen.'],
    mnemonics: [{ text: 'Das Zimmer kühlt von selbst aus, die Heizung hält dagegen: zwei Vorgänge, eine Summe.', type: 'bild' }],
    pitfalls: [B('stationary')], rules: [R('part-homogeneous'), R('part-sum')], skills: [S('ansatz')],
  }),
  law({
    id: L('ansatz'), kind: 'law', code: 'DE8', title: 'Störansatz: So wählst du y_p',
    statement: tex`y'+a\cdot y=k\cdot e^{bx}\;\Rightarrow\;y_p=\frac{k}{a+b}\cdot e^{bx}`, check: 'none', conditions: ode('6e^x-2y'),
    conditionsText: 'für b ≠ −a; bei b = −a steckt der Ansatz schon in der homogenen Lösung, dann mal x nehmen',
    derivedFrom: [L('superposition')],
    derivation: { idea: 'y′ + 2y = 6eˣ mit dem Ansatz A · eˣ: Einsetzen ergibt A + 2A = 6.', kind: 'argument', steps: steps([tex`y'+2y=6e^x`, 'die Gleichung'], [tex`y_p=2e^x`, '3A = 6, also A = 2'], [tex`y=2e^x+C\cdot e^{-2x}`, 'mit der homogenen Lösung']) },
    howTo: ['Gleiche Art wie das Störglied: Zahl, Polynom, e-Funktion, sin und cos zusammen.', 'Steckt der Ansatz in y_h, mal x nehmen.', 'Ableiten, einsetzen, Zahlen vergleichen.'],
    mnemonics: [{ text: 'Wie man in den Wald hineinruft, so schallt es heraus.', type: 'satz' }],
    pitfalls: [B('resonance'), B('stationary')], rules: [R('part-special')], skills: [S('ansatz')],
  }),
  law({
    id: L('approach'), kind: 'law', code: 'DE9', title: 'Annähern an einen Endwert',
    statement: tex`T'=-k\cdot(T-T_U)\;\Rightarrow\;T=T_U+(T_0-T_U)\cdot e^{-kt}`, check: 'none', conditions: ode('-0{,}1(y-20)', ['0', '80']),
    conditionsText: 'T_U ist der Endwert (Umgebung, Ladespannung), T₀ der Startwert, 1/k die Zeitkonstante',
    derivedFrom: [L('initial')],
    derivation: { idea: 'Kaffee mit 80 °C in einem Raum mit 20 °C. Hier heißt die Temperatur y und die Zeit x.', kind: 'argument', steps: steps([tex`y'=-0{,}1(y-20)`, 'je größer der Unterschied, desto schneller'], [tex`y=20+C\cdot e^{-0{,}1x}`, 'getrennt, integriert, aufgelöst'], [tex`80=20+C\cdot e^{0}`, 'Start eingesetzt'], [tex`y=20+60\cdot e^{-0{,}1x}`, 'der Unterschied von 60 Grad klingt ab']) },
    howTo: ['Endwert bestimmen: Wo ist die Änderung 0?', 'Unterschied am Anfang ausrechnen.', 'Nur der Unterschied klingt ab.'],
    mnemonics: [{ text: 'Heißer Kaffee kühlt schnell ab, lauwarmer langsam.', type: 'satz' }],
    pitfalls: [B('room-forgotten'), B('straight-line')], skills: [S('apply')], visual: FIELD,
  }),
  law({
    id: L('halving'), kind: 'shortcut', code: 'DE10', title: 'Halbieren statt Hochzahl',
    statement: tex`e^{-kt}=\left(\frac{1}{2}\right)^{\frac{t}{h}}`, check: 'identity', verifyAs: tex`e^{-\frac{t\cdot\ln(2)}{5}}=\left(\frac{1}{2}\right)^{\frac{t}{5}}`, conditions: { variables: [{ name: 't', set: 'R+', role: 'parameter' }] },
    conditionsText: 'h ist die Halbwertszeit: h = ln 2 : k, das sind rund 0,7 Zeitkonstanten',
    derivedFrom: [L('approach')],
    derivation: { idea: 'Nach h Minuten soll die Hälfte übrig sein. Beispiel h = 5.', kind: 'argument', steps: steps([tex`e^{-\frac{t\cdot\ln(2)}{5}}`, 'k = ln 2 : 5 eingesetzt'], [tex`\left(e^{-\ln(2)}\right)^{\frac{t}{5}}`, 'Hochzahl aufgeteilt'], [tex`\left(\frac{1}{2}\right)^{\frac{t}{5}}`, 'e hoch minus ln 2 ist ½']) },
    howTo: ['Halbwertszeit h suchen.', 'Zählen, wie viele h in der Zeit stecken.', 'Den Unterschied so oft halbieren.'],
    mnemonics: [{ text: 'Papier falten: Mit jedem Mal bleibt die Hälfte.', type: 'bild' }],
    replaces: { lawIds: [L('approach')], when: 'Die Zeit ist ein ganzes Vielfaches der Halbwertszeit.', shortWay: [tex`80\cdot\left(\frac{1}{2}\right)^3`, tex`10`], longWay: [tex`80\cdot e^{-\frac{15\cdot\ln(2)}{5}}`, tex`10`] },
    pitfalls: [B('straight-line')], skills: [S('apply')],
  }),
];
