/**
 * Themenkarte Logarithmus: alle Rechenwege mit Logarithmen, jeder aus den Potenzgesetzen
 * hergeleitet. Erscheint vor dem ersten Üben von L1 und L2; L3 (Exponentialgleichungen) und
 * F7 (e-Funktion und ln) verweisen hierher.
 */
import { eqSkill } from '../../equations/ids';
import { fnSkill } from '../../functions/ids';
import type { TopicSheet } from '@core/knowledge/sheet';
import { PR, prSkill } from '../ids';
import { L, tex } from '../knowledge/helpers';
import { LOG_ENGINEERING, LOG_EVERYDAY } from './logarithm-life';

const r = String.raw;

export const LOGARITHM_SHEET: TopicSheet = {
  id: 'pr/logarithm',
  moduleId: PR,
  title: 'Logarithmus',
  icon: '🪜',
  minutes: 15,
  skills: [prSkill('log-definition'), prSkill('log-laws')],
  related: [eqSkill('exp-equations'), fnSkill('exp')],
  lead: r`Der Logarithmus sucht den Exponenten: „Basis hoch wie viel ergibt die Zahl?“ Alle Logarithmengesetze sind Potenzgesetze, rückwärts gelesen.`,
  sections: [
    {
      id: 'idea',
      title: '1. Worum geht es?',
      forSkills: [prSkill('log-definition')],
      blocks: [
        {
          kind: 'analogy',
          title: 'eine Stoppuhr für Wachstum',
          picture: r`In einer Schale verdoppeln sich Bakterien jede Stunde. Die Potenz fragt: „Wie viele sind es nach 5 Stunden?“ Der Logarithmus fragt andersherum: „Jetzt sind es 32-mal so viele. **Wie lange hat das gedauert?**“`,
          map: [
            ['Verdopplung pro Stunde', r`Basis 2`],
            ['es sind 32-mal so viele', r`\(x=32\)`],
            ['vergangene Stunden', r`\(\log_2 32=5\)`],
            ['erst 8-mal, dann noch 4-mal so viele: Zeiten addieren', r`\(\log_2(8\cdot4)=3+2\)`],
            ['auf ein Viertel: die Uhr läuft rückwärts', r`\(\log_2rac14=-2\)`],
          ],
          limit: r`Eine negative Anzahl oder gar nichts erreichst du durch Verdoppeln nie, egal wie lange du wartest. Darum gibt es \(\log_2 0\) und \(\log_2(-4)\) nicht. Für ln stell dir statt Verdopplung stetiges Wachstum vor (Abschnitt 3a).`,
        },
        { kind: 'p', text: r`Bei einer Potenz gibt es drei Größen: Basis, Exponent und Ergebnis. Jede Rechenart fragt nach einer anderen.` },
        {
          kind: 'table',
          head: ['Gegeben', 'Gesucht', 'Rechenart', r`Beispiel mit \(2^3=8\)`],
          rows: [
            ['Basis 2, Exponent 3', 'Ergebnis', 'Potenzieren', r`\(2^3=8\)`],
            ['Ergebnis 8, Exponent 3', 'Basis', 'Wurzelziehen', r`\(\sqrt[3]{8}=2\)`],
            ['Ergebnis 8, Basis 2', 'Exponent', 'Logarithmieren', r`\(\log_2 8=3\)`],
          ],
        },
        { kind: 'p', text: r`**Die Zweierleiter:** Jede Sprosse ist das Doppelte der vorigen. Der Logarithmus zur Basis 2 zählt die Sprossen ab der 1 – nach unten negativ.` },
        {
          kind: 'table',
          head: [r`\(x\)`, r`\(\tfrac14\)`, r`\(\tfrac12\)`, '1', '2', '4', '8', '16', '32'],
          rows: [[r`\(\log_2 x\)`, '−2', '−1', '0', '1', '2', '3', '4', '5']],
        },
      ],
    },
    {
      id: 'prereq',
      title: '2. Was du schon kennen musst',
      blocks: [
        { kind: 'p', text: r`Diese Potenzgesetze brauchst du sicher – antippen öffnet die Wissenskarte:` },
        { kind: 'formula', latex: tex`a^m\cdot a^n=a^{m+n}`, law: L('product-same-base'), check: 'identity', domain: { a: 'R+' } },
        { kind: 'formula', latex: tex`\frac{a^m}{a^n}=a^{m-n}`, law: L('quotient-same-base'), check: 'identity', domain: { a: 'R+' } },
        { kind: 'formula', latex: tex`\left(a^m\right)^n=a^{m\cdot n}`, law: L('power-of-power'), check: 'identity', domain: { a: 'R+' } },
        { kind: 'list', items: [r`\(a^0=1\)`, r`\(a^{-n}=\frac{1}{a^n}\)`, r`\(a^{\frac{1}{n}}=\sqrt[n]{a}\)`] },
      ],
    },
    {
      id: 'definition',
      title: '3. Definition und Schreibweisen',
      blocks: [
        { kind: 'formula', latex: tex`\log_b x=y\iff b^y=x`, law: L('def-log') },
        { kind: 'p', text: r`Gilt für \(b>0\), \(b\neq 1\) und \(x>0\). Gesprochen: „Logarithmus von x zur Basis b“.` },
        {
          kind: 'list',
          items: [
            r`**Warum \(b>0\) und \(b\neq1\)?** Mit \(b=1\) ergibt jede Potenz 1 – die Frage nach dem Exponenten hätte keine oder unendlich viele Antworten. Negative Basen ergäben für Exponenten wie \(\tfrac12\) keine reelle Zahl.`,
            r`**Warum \(x>0\)?** Eine positive Basis hoch irgendetwas ist immer positiv. \(\log_2 0\) und \(\log_2(-4)\) gibt es nicht.`,
            r`**Logarithmus und Potenz heben sich auf:** \(b^{\log_b x}=x\) für \(x>0\) und \(\log_b\left(b^y\right)=y\). Beispiele: \(10^{\lg 7}=7\), \(\ln e^5=5\).`,
          ],
        },
      ],
    },
    {
      id: 'lg-ln',
      title: '3a. Die zwei wichtigsten Logarithmen: lg und ln',
      blocks: [
        { kind: 'p', text: r`Jede Basis \(b>0,\ b\neq1\) ist erlaubt. In der Praxis rechnet man fast nur mit zwei Basen: 10 und e. Sie haben eigene Namen und eigene Tasten auf dem Taschenrechner.` },
        { kind: 'h', text: 'Der Zehnerlogarithmus lg (Basis 10)' },
        {
          kind: 'list',
          items: [
            r`**Bedeutung:** \(\lg x=\log_{10} x\) fragt „10 hoch wie viel ergibt x?“ Er zählt die Zehnerpotenzen, salopp die Nullen: \(\lg 1000=3\), \(\lg 1\,000\,000=6\), \(\lg 0{,}001=-3\).`,
            r`**Warum Basis 10?** Weil wir im Zehnersystem schreiben. lg zeigt sofort die Größenordnung: \(\lg 4711\approx 3{,}67\) heißt „zwischen \(10^3\) und \(10^4\)“.`,
            r`**Wo er vorkommt:** wo Größen über viele Zehnerpotenzen reichen – Schallpegel in Dezibel, pH-Wert, logarithmische Achsen, Erdbebenstärke.`,
            r`**Im Kopf:** Zahl als Zehnerpotenz schreiben (\(0{,}01=10^{-2}\), also \(\lg 0{,}01=-2\)); Zwischenwerte aus \(\lg 2\approx0{,}301\) und \(\lg 3\approx0{,}477\) zusammensetzen (Abschnitt 8).`,
          ],
        },
        { kind: 'h', text: 'Der natürliche Logarithmus ln (Basis e)' },
        {
          kind: 'list',
          items: [
            r`**Bedeutung:** \(\ln x=\log_e x\) fragt „e hoch wie viel ergibt x?“ \(\ln e=1\), \(\ln 1=0\), \(\ln e^2=2\), \(\ln\frac1e=-1\).`,
            r`**Was ist e?** Die Eulersche Zahl \(e=2{,}71828\ldots\) ist irrational, wie \(\pi\). Sie entsteht beim stetigen Wachstum – zum Beispiel 1 € mit 100 % Zinsen pro Jahr:`,
          ],
        },
        {
          kind: 'table',
          head: ['Zinsen gutgeschrieben', 'Rechnung', 'nach einem Jahr'],
          rows: [
            ['einmal jährlich', r`\((1+1)^1\)`, '2,00 €'],
            ['monatlich', r`\(\left(1+\frac{1}{12}\right)^{12}\)`, '2,61 €'],
            ['täglich', r`\(\left(1+\frac{1}{365}\right)^{365}\)`, '2,71 €'],
            ['stetig (in jedem Augenblick)', r`Grenzwert von \(\left(1+\frac1n\right)^n\)`, r`\(e\approx\) 2,72 €`],
          ],
        },
        {
          kind: 'list',
          items: [
            r`**Warum „natürlich“?** \(e^x\) ist die einzige Exponentialfunktion, deren Steigung überall genau ihrem Funktionswert entspricht; bei \(x=0\) hat sie die Steigung 1. Deshalb wird mit e und ln alles einfacher, was wächst, zerfällt oder schwingt: Wachstum \(f(t)=a\cdot e^{kt}\), Abkühlung, Kondensatorentladung, Dämpfung, Halbwertszeit \(T=\frac{\ln 2}{k}\).`,
            r`**Im Kopf:** \(\ln 2\approx0{,}693\), \(\ln 3\approx1{,}099\), \(\ln 10\approx2{,}303\). Der häufigste Schritt beim Lösen: \(\ln e^{x}=x\).`,
          ],
        },
        { kind: 'h', text: 'So hängen lg und ln zusammen' },
        { kind: 'formula', latex: tex`\ln x=\ln 10\cdot\lg x`, check: 'identity', domain: { x: 'R+' }, law: L('log-base-change') },
        { kind: 'p', text: r`Also \(\ln x\approx2{,}303\cdot\lg x\) und \(\lg x\approx0{,}434\cdot\ln x\). Beispiel: \(\lg 1000=3\), also \(\ln 1000\approx 3\cdot2{,}3026\approx6{,}908\).` },
        {
          kind: 'note',
          tone: 'warn',
          text: r`**Vorsicht bei „log“:** In der Schule und nach DIN 1302 gilt \(\lg=\log_{10}\), \(\ln=\log_e\), \(\operatorname{lb}=\log_2\). Auf dem Taschenrechner ist die Taste „log“ der Zehnerlogarithmus, „ln“ der natürliche. In englischen Büchern und Programmiersprachen (z. B. math.log in Python) steht „log“ dagegen oft für ln.`,
        },
      ],
    },
    {
      id: 'special',
      title: '4. Sonderwerte',
      blocks: [
        {
          kind: 'table',
          head: ['Regel', 'warum', 'Beispiele'],
          rows: [
            [r`\(\log_b 1=0\)`, r`\(b^0=1\)`, r`\(\lg 1=0\), \(\ln 1=0\)`],
            [r`\(\log_b b=1\)`, r`\(b^1=b\)`, r`\(\lg 10=1\), \(\ln e=1\)`],
            [r`\(\log_b b^k=k\)`, 'Definition', r`\(\lg 1000=3\), \(\lg 0{,}01=-2\), \(\ln e^3=3\)`],
            [r`\(\log_b\frac1b=-1\)`, r`\(b^{-1}=\frac1b\)`, r`\(\log_2 0{,}5=-1\)`],
            [r`\(\log_b\sqrt b=\frac12\)`, r`\(b^{\frac12}=\sqrt b\)`, r`\(\lg\sqrt{10}=\frac12\)`],
            [r`\(\log_b x<0\) für \(0<x<1\)`, r`negativer Exponent (\(b>1\))`, r`\(\lg 0{,}5\approx-0{,}301\)`],
          ],
        },
      ],
    },
    {
      id: 'laws',
      title: '5. Rechengesetze – alle aus den Potenzgesetzen',
      forSkills: [prSkill('log-laws')],
      blocks: [
        { kind: 'p', text: r`Der Trick ist immer derselbe: Logarithmen als Exponenten schreiben, mit dem Potenzgesetz rechnen, zurück in Logarithmen. Setze \(u=\log_b x\) und \(v=\log_b y\), also \(x=b^u\) und \(y=b^v\) (\(x,y>0\)).` },
        { kind: 'h', text: 'Produkt' },
        { kind: 'formula', latex: tex`\log_b(x\cdot y)=\log_b x+\log_b y`, check: 'identity', verifyAs: tex`\ln(x\cdot y)=\ln x+\ln y`, domain: { x: 'R+', y: 'R+' }, law: L('log-product') },
        { kind: 'p', text: r`Herleitung: \(x\cdot y=b^u\cdot b^v=b^{u+v}\) (P1), also \(\log_b(xy)=u+v\). Beispiel: \(\log_2(8\cdot4)=\log_2 32=5=3+2\).` },
        { kind: 'h', text: 'Quotient' },
        { kind: 'formula', latex: tex`\log_b\frac{x}{y}=\log_b x-\log_b y`, check: 'identity', verifyAs: tex`\ln\frac{x}{y}=\ln x-\ln y`, domain: { x: 'R+', y: 'R+' }, law: L('log-product') },
        { kind: 'p', text: r`Herleitung: \(\frac{x}{y}=\frac{b^u}{b^v}=b^{u-v}\) (P2). Beispiel: \(\lg\frac{1000}{10}=\lg 100=2=3-1\).` },
        { kind: 'h', text: 'Potenz' },
        { kind: 'formula', latex: tex`\log_b\left(x^r\right)=r\cdot\log_b x`, check: 'identity', verifyAs: tex`\ln\left(x^r\right)=r\cdot\ln x`, domain: { x: 'R+' }, law: L('log-power') },
        { kind: 'p', text: r`Herleitung: \(x^r=\left(b^u\right)^r=b^{r\cdot u}\) (P3). Beispiel: \(\log_2\left(8^2\right)=\log_2 64=6=2\cdot3\).` },
        { kind: 'h', text: 'Wurzel und Kehrwert – Sonderfälle des Potenzgesetzes' },
        { kind: 'formula', latex: tex`\log_b\sqrt[n]{x}=\frac{1}{n}\cdot\log_b x`, check: 'identity', verifyAs: tex`\ln\sqrt[3]{x}=\frac{1}{3}\cdot\ln x`, domain: { x: 'R+' } },
        { kind: 'formula', latex: tex`\log_b\frac{1}{x}=-\log_b x`, check: 'identity', verifyAs: tex`\ln\frac{1}{x}=-\ln x`, domain: { x: 'R+' } },
        { kind: 'p', text: r`Weil \(\sqrt[n]{x}=x^{\frac1n}\) und \(\frac1x=x^{-1}\). Beispiele: \(\lg\sqrt{1000}=\frac32\), \(\ln\frac{1}{e^2}=-2\).` },
        { kind: 'h', text: 'Basiswechsel' },
        { kind: 'formula', latex: tex`\log_b x=\frac{\log_c x}{\log_c b}`, check: 'identity', verifyAs: tex`\log_2 x=\frac{\ln x}{\ln 2}`, domain: { x: 'R+' }, law: L('log-base-change') },
        { kind: 'p', text: r`Herleitung: Aus \(x=b^u\) folgt mit dem Potenzgesetz \(\log_c x=u\cdot\log_c b\); nach \(u\) auflösen. Beispiel: \(\log_2 8=\frac{\lg 8}{\lg 2}=\frac{3\cdot\lg 2}{\lg 2}=3\). Sonderfall \(c=a\): \(\log_b a=\frac{1}{\log_a b}\), etwa \(\log_8 2=\frac13\).` },
        { kind: 'h', text: 'Jede Potenz als e-Funktion' },
        { kind: 'formula', latex: tex`a^x=e^{x\cdot\ln a}`, check: 'identity', domain: { a: 'R+' } },
        { kind: 'p', text: r`Weil \(a=e^{\ln a}\), dann P3. Beispiel: \(2^x=e^{x\cdot\ln 2}\approx e^{0{,}693x}\) – so werden Wachstumsfaktoren zu Wachstumskonstanten.` },
        { kind: 'h', text: 'Was es nicht gibt' },
        { kind: 'p', text: r`Diese „Regeln“ sind falsch – kein Potenzgesetz steht dahinter:` },
        { kind: 'wrong', wrong: tex`\lg(x+y)=\lg x+\lg y`, instance: tex`\lg(10+90)=\lg 10+\lg 90`, counter: r`\(\lg 100=2\), aber \(\lg 10+\lg 90\approx2{,}954\)`, right: tex`\lg(x\cdot y)=\lg x+\lg y`, domain: { x: 'R+', y: 'R+' } },
        { kind: 'wrong', wrong: tex`\lg x\cdot\lg y=\lg(x\cdot y)`, instance: tex`\lg 10\cdot\lg 10=\lg(10\cdot 10)`, counter: r`\(1\cdot1=1\), aber \(\lg 100=2\)`, right: tex`\lg(x\cdot y)=\lg x+\lg y`, domain: { x: 'R+', y: 'R+' } },
        { kind: 'wrong', wrong: tex`\left(\lg x\right)^2=2\cdot\lg x`, instance: tex`\left(\lg 1000\right)^2=2\cdot\lg 1000`, counter: r`\(3^2=9\), aber \(2\cdot3=6\)`, right: tex`\lg\left(x^2\right)=2\cdot\lg x`, domain: { x: 'R+' } },
        { kind: 'wrong', wrong: tex`\frac{\lg x}{\lg y}=\lg\frac{x}{y}`, instance: tex`\frac{\lg 100}{\lg 10}=\lg\frac{100}{10}`, counter: r`\(\frac21=2\), aber \(\lg 10=1\)`, right: tex`\lg\frac{x}{y}=\lg x-\lg y`, domain: { x: 'R+', y: 'R+' } },
      ],
    },
    {
      id: 'methods',
      title: '6. Verfahren',
      blocks: [
        { kind: 'h', text: 'A – Einen Logarithmus im Kopf bestimmen' },
        { kind: 'p', text: r`Argument als Potenz der Basis schreiben, Exponent ablesen.` },
        { kind: 'steps', title: r`\(\log_3 81\)`, steps: [{ latex: tex`\log_3 81` }, { latex: tex`\log_3 3^4`, why: '81 = 3⁴' }, { latex: tex`4`, why: 'Definition' }] },
        { kind: 'steps', title: r`\(\log_2\frac18\)`, steps: [{ latex: tex`\log_2\frac{1}{8}` }, { latex: tex`\log_2 2^{-3}`, why: '1/8 = 2⁻³' }, { latex: tex`-3` }] },
        { kind: 'steps', title: r`\(\log_4 8\)`, steps: [{ latex: tex`\log_4 8` }, { latex: tex`\log_4 4^{\frac{3}{2}}`, why: '4 = 2², 8 = 2³, also 8 = 4^(3/2)' }, { latex: tex`\frac{3}{2}` }] },
        { kind: 'h', text: 'B – Zusammenfassen' },
        { kind: 'p', text: r`Faktoren mit dem Potenzgesetz in den Logarithmus holen, dann zu einem Logarithmus vereinen.` },
        { kind: 'steps', title: r`\(2\lg 5+\lg 4\)`, steps: [{ latex: tex`2\lg 5+\lg 4` }, { latex: tex`\lg 25+\lg 4`, why: 'Potenzgesetz' }, { latex: tex`\lg 100`, why: 'Produktgesetz' }, { latex: tex`2` }] },
        { kind: 'h', text: 'C – Zerlegen' },
        { kind: 'steps', title: r`\(\ln\frac{x^3\sqrt y}{z}\)`, domain: { x: 'R+', y: 'R+', z: 'R+' }, steps: [{ latex: tex`\ln\frac{x^3\sqrt{y}}{z}` }, { latex: tex`\ln x^3+\ln\sqrt{y}-\ln z`, why: 'Produkt- und Quotientengesetz' }, { latex: tex`3\ln x+\frac{1}{2}\ln y-\ln z`, why: 'Potenzgesetz' }] },
        { kind: 'h', text: 'D – Exponentialgleichung mit gleicher Basis' },
        { kind: 'steps', title: r`\(2^{x+1}=32\)`, steps: [{ latex: tex`2^{x+1}=32` }, { latex: tex`2^{x+1}=2^5`, why: '32 = 2⁵' }, { latex: tex`x+1=5`, why: 'Exponenten gleichsetzen' }, { latex: tex`x=4` }] },
        { kind: 'h', text: 'E – Exponentialgleichung logarithmieren' },
        { kind: 'p', text: r`Erst die Potenz allein stellen, dann logarithmieren.` },
        { kind: 'steps', title: r`\(3\cdot2^x=24\)`, steps: [{ latex: tex`3\cdot 2^x=24` }, { latex: tex`2^x=8`, why: ':3' }, { latex: tex`x=3`, why: '8 = 2³' }] },
        { kind: 'steps', title: r`\(5^x=20\)`, steps: [{ latex: tex`5^x=20` }, { latex: tex`x\cdot\ln 5=\ln 20`, why: 'ln auf beiden Seiten, Potenzgesetz' }, { latex: tex`x=\frac{\ln 20}{\ln 5}`, why: ':ln 5' }] },
        { kind: 'p', text: r`\(x=\frac{\ln 20}{\ln 5}\approx1{,}861\). Probe: \(5^{1{,}861}\approx20\).` },
        { kind: 'steps', title: r`\(4\cdot e^{2x}=12\)`, steps: [{ latex: tex`4\cdot e^{2x}=12` }, { latex: tex`e^{2x}=3`, why: ':4' }, { latex: tex`2x=\ln 3`, why: 'ln, weil ln eˣ = x' }, { latex: tex`x=\frac{\ln 3}{2}`, why: ':2' }] },
        { kind: 'h', text: 'F – Logarithmusgleichung' },
        { kind: 'p', text: r`Definitionsmenge zuerst, dann zusammenfassen und mit der Definition „entlogarithmieren“, am Ende prüfen.` },
        { kind: 'steps', title: r`\(\lg(x-2)=1\), \(D=\{x\mid x>2\}\)`, steps: [{ latex: tex`\lg(x-2)=1` }, { latex: tex`x-2=10^1`, why: 'Definition' }, { latex: tex`x=12` }] },
        {
          kind: 'steps',
          title: r`\(\lg x+\lg(x-3)=1\), \(D=\{x\mid x>3\}\)`,
          domain: { x: 'R+' },
          steps: [
            { latex: tex`\lg x+\lg(x-3)=1` },
            { latex: tex`\lg\left(x\cdot(x-3)\right)=1`, why: 'Produktgesetz (nur für x > 3 gleichwertig)', rel: 'implies' },
            { latex: tex`x^2-3x=10`, why: 'Definition' },
            { latex: tex`x^2-3x-10=0` },
            { latex: tex`x=5\lor x=-2`, why: 'pq-Formel' },
            { latex: tex`x=5`, why: '−2 liegt nicht in D', rel: 'skip' },
          ],
        },
        { kind: 'p', text: r`Probe: \(\lg 5+\lg 2=\lg 10=1\) ✓. Die Lösung \(-2\) entsteht nur, weil das Produktgesetz die Definitionsmenge vergrößert.` },
      ],
    },
    {
      id: 'mistakes',
      title: '7. Typische Fehler',
      blocks: [
        {
          kind: 'table',
          head: ['Fehler', 'Warum, und wie es richtig ist'],
          rows: [
            [r`\(\log_2 8=4\) (8 : 2 gerechnet)`, r`\(2^4=16\), nicht 8. **Richtig:** 3, weil \(2^3=8\)`],
            [r`\(3e^{2x}=12\) wird zu \(\ln3+2x=12\)`, r`Nur die linke Seite logarithmiert. **Richtig:** \(\ln3+2x=\ln12\), oder erst teilen: \(e^{2x}=4\)`],
            [r`\(\lg(x-3)\) wird zu \(\lg x-\lg 3\)`, r`Summen und Differenzen im Argument lassen sich nicht zerlegen. **Richtig:** stehen lassen`],
            [r`\(x=-2\) bei \(\lg x+\lg(x-3)=1\) behalten`, r`\(\lg(-2)\) gibt es nicht. **Richtig:** Definitionsmenge zuerst, Probe am Ende`],
            [r`\(\ln(-x)=-\ln x\)`, r`Das Minus gehört zum Argument. **Richtig:** \(-\ln x=\ln\frac1x\)`],
          ],
        },
      ],
    },
    {
      id: 'tricks',
      title: '8. Kopfrechentricks',
      blocks: [
        {
          kind: 'list',
          items: [
            r`**Vier Werte merken:** \(\lg2\approx0{,}301\), \(\lg3\approx0{,}477\), \(\ln2\approx0{,}693\), \(\ln10\approx2{,}303\). Daraus folgt vieles: \(\lg5=\lg\frac{10}{2}=1-\lg2\approx0{,}699\); \(\lg6=\lg2+\lg3\approx0{,}778\).`,
            r`**Woher \(\lg2\approx0{,}3\)?** \(2^{10}=1024\approx10^3\), also \(10\cdot\lg2\approx3\).`,
            r`**Einschachteln:** \(\log_2 20\) liegt zwischen 4 und 5, weil \(2^4=16<20<32=2^5\).`,
            r`**Stellenzahl:** Eine natürliche Zahl \(n\) hat \(\lfloor\lg n\rfloor+1\) Stellen (\(\lg 4711\approx3{,}67\): 4 Stellen).`,
            r`**Verdopplungszeit:** bei p % Wachstum pro Jahr etwa \(\frac{70}{p}\) Jahre (Karte [[fn/growth|Wachstum]]).`,
          ],
        },
      ],
    },
    {
      id: 'life',
      title: '9. Im Alltag und in der Technik',
      blocks: [
        { kind: 'p', text: r`Zum Aufklappen, vom Leichten zum Schweren. Einige Werte sind typische Annahmen, zum Beispiel die Reibungszahl des Taus.` },
        { kind: 'h', text: 'Aus dem Alltag' },
        ...LOG_EVERYDAY,
        { kind: 'h', text: 'Aus der Technik' },
        ...LOG_ENGINEERING,
      ],
    },
    {
      id: 'faded',
      title: '10. Schritt für Schritt selbst',
      blocks: [
        { kind: 'p', text: r`Rechne die fehlenden Zeilen erst auf Papier, dann decke sie auf. Von Beispiel zu Beispiel fehlt mehr.` },
        { kind: 'faded', title: 'Eine Zeile fehlt', task: r`Bestimme \(\log_2 48-\log_2 3\).`, hide: 1, steps: [{ latex: tex`\log_2 48-\log_2 3` }, { latex: tex`\log_2\frac{48}{3}`, why: 'Quotientengesetz' }, { latex: tex`\log_2 16` }, { latex: tex`4`, why: '16 = 2⁴' }] },
        { kind: 'faded', title: 'Zwei Zeilen fehlen', task: r`Löse \(5\cdot 3^x=45\).`, hide: 2, steps: [{ latex: tex`5\cdot 3^x=45` }, { latex: tex`3^x=9`, why: ':5' }, { latex: tex`x=\log_3 9`, why: 'Definition' }, { latex: tex`x=2` }] },
        { kind: 'faded', title: 'Drei Zeilen fehlen', task: r`Löse \(2\cdot e^{3x}=10\).`, hide: 3, steps: [{ latex: tex`2\cdot e^{3x}=10` }, { latex: tex`e^{3x}=5`, why: ':2' }, { latex: tex`3x=\ln 5`, why: 'ln auf beiden Seiten' }, { latex: tex`x=\frac{\ln 5}{3}`, why: ':3', approx: '0.54' }] },
      ],
    },
    {
      id: 'quiz',
      title: '11. Mini-Übung',
      blocks: [
        {
          kind: 'quiz',
          items: [
            { q: r`\(\log_5 125=\,?\)`, answer: tex`3`, check: tex`\log_5 125=3`, ask: r`3` },
            { q: r`\(\lg 0{,}01=\,?\)`, answer: tex`-2`, check: tex`\lg 0{,}01=-2`, ask: r`-2` },
            { q: r`\(\log_2 24-\log_2 3=\,?\)`, answer: tex`\log_2 8=3`, check: tex`\log_2 24-\log_2 3=3`, ask: r`3` },
            { q: r`\(2^{3x}=64\), \(x=\,?\)`, answer: tex`x=2`, check: tex`2^{3\cdot 2}=64`, ask: r`x: 2` },
            { q: r`\(\ln x=2\), \(x=\,?\)`, answer: tex`x=e^2`, check: tex`\ln e^2=2`, ask: r`x: e^2` },
            { q: r`\(\log_9 27=\,?\)`, answer: tex`\frac{3}{2}\text{, weil }9^{\frac32}=\left(\sqrt9\right)^3=27`, check: tex`\log_9 27=\frac{3}{2}`, ask: r`\frac{3}{2}` },
          ],
        },
      ],
    },
    {
      id: 'summary',
      title: '12. Auf einen Blick',
      blocks: [
        {
          kind: 'box',
          lines: [
            tex`\log_b x=y\iff b^y=x\quad(b>0,\ b\neq1,\ x>0)`,
            tex`\log_b(xy)=\log_b x+\log_b y`,
            tex`\log_b\frac{x}{y}=\log_b x-\log_b y`,
            tex`\log_b x^r=r\cdot\log_b x`,
            tex`\log_b x=\frac{\ln x}{\ln b}`,
            tex`b^x=c\iff x=\frac{\ln c}{\ln b}`,
          ],
        },
      ],
    },
  ],
  numbers: [
    [tex`\lg 2`, '0.301'], [tex`\lg 3`, '0.477'], [tex`\ln 2`, '0.693'], [tex`\ln 3`, '1.099'], [tex`\ln 10`, '2.303'],
    [tex`\frac{1}{\ln 10}`, '0.434'], [tex`\lg 5`, '0.699'], [tex`\lg 6`, '0.778'], [tex`\lg 4711`, '3.67'], [tex`\lg 0{,}5`, '-0.301'],
    [tex`\lg 10+\lg 90`, '2.954'], [tex`\frac{\ln 20}{\ln 5}`, '1.861'], [tex`\ln 1000`, '6.908'],
    [tex`\left(1+\frac{1}{12}\right)^{12}`, '2.61'], [tex`\left(1+\frac{1}{365}\right)^{365}`, '2.71'],
  ],
  facts: [
    tex`\log_2 32=5`,
    tex`\log_2\frac{1}{4}=-2`,
    tex`\lg 1000=3`,
    tex`\lg 0{,}001=-3`,
    tex`\log_2(8\cdot 4)=3+2`,
    tex`\lg\frac{1000}{10}=3-1`,
    tex`\log_2 8^2=2\cdot 3`,
    tex`\lg\sqrt{1000}=\frac{3}{2}`,
    tex`\ln\frac{1}{e^2}=-2`,
    tex`\log_8 2=\frac{1}{3}`,
    tex`\log_4 8=\frac{3}{2}`,
    tex`\lg\sqrt{10}=\frac{1}{2}`,
    tex`2\lg 5+\lg 4=2`,
    tex`\lg 5+\lg 2=1`,
  ],
};
