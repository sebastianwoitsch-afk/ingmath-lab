/** Alltags- und Technikbeispiele der Themenkarte Potenzen. */
import type { SheetBlock } from '@core/knowledge/sheet';
import { tex } from '../knowledge/helpers';

const r = String.raw;

export const POWERS_EVERYDAY: readonly SheetBlock[] = [
  {
    kind: 'life',
    icon: '📱',
    title: 'Handy-PIN: Was bringen zwei Ziffern mehr?',
    situation: r`Deine PIN hat 4 Ziffern. Das Handy bietet auch 6 Ziffern an. Wie viel sicherer ist das?`,
    model: r`Für jede Stelle gibt es 10 Möglichkeiten, und jede lässt sich mit jeder kombinieren: Es wird malgenommen. Bei n Stellen sind es \(10^n\).`,
    calc: [
      { title: 'Vier Ziffern', steps: [{ latex: tex`10\cdot 10\cdot 10\cdot 10` }, { latex: tex`10^4` }, { latex: tex`10000` }] },
      { title: 'Vergleich 6 zu 4 Ziffern', steps: [{ latex: tex`\frac{10^6}{10^4}` }, { latex: tex`10^{6-4}`, why: 'gleiche Basis: Exponenten abziehen' }, { latex: tex`100` }] },
    ],
    result: r`4 Ziffern: 10 000 Möglichkeiten. 6 Ziffern: **100-mal so viele**, also eine Million.`,
    insight: r`Zwei Stellen mehr heißt nicht „anderthalbmal so sicher“, sondern zweimal der Faktor 10. Ein Passwort wird vor allem durch Länge sicher.`,
  },
  {
    kind: 'life',
    icon: '🍕',
    title: 'Pizza: Klein oder groß?',
    situation: r`Die kleine Pizza hat 26 cm Durchmesser und kostet 8 €, die große hat 36 cm und kostet 12 €. Welche lohnt sich?`,
    model: r`Satt macht die Fläche, und die wächst mit dem **Quadrat** des Durchmessers. Das Verhältnis der Flächen ist das Quadrat des Verhältnisses der Durchmesser; \(\pi\) kürzt sich weg.`,
    calc: [{ steps: [{ latex: tex`\frac{36^2}{26^2}` }, { latex: tex`\left(\frac{36}{26}\right)^2`, why: 'gleicher Exponent' }, { latex: tex`\left(\frac{18}{13}\right)^2`, why: 'kürzen', approx: '1.92' }] }],
    result: r`Die große Pizza hat fast **doppelt so viel Fläche**, kostet aber nur das 1,5-Fache. Sie lohnt sich.`,
    insight: r`Doppelter Durchmesser heißt vierfache Fläche: \(2^2=4\). Das ist das Gesetz „gleicher Exponent“.`,
    numbers: [[tex`\frac{12}{8}`, '1.5']],
  },
  {
    kind: 'life',
    icon: '✉️',
    title: 'Brief: Wie schwer ist ein Blatt A4?',
    situation: r`Du willst wissen, wie viele Blätter in einen Brief bis 20 g passen, hast aber keine Waage. Auf der Packung steht „80 g/m²“.`,
    model: r`Ein Blatt A0 ist 1 m² groß und wiegt 80 g. Jede Halbierung ergibt das nächste Format: A1, A2, A3, A4. A4 entsteht durch vier Halbierungen, also mal \(\left(\frac12\right)^4=2^{-4}\).`,
    calc: [{ steps: [{ latex: tex`80\cdot 2^{-4}` }, { latex: tex`\frac{80}{2^4}`, why: 'negativer Exponent = Kehrwert' }, { latex: tex`\frac{80}{16}` }, { latex: tex`5` }] }],
    result: r`Ein Blatt wiegt **5 g**. Drei Blätter sind 15 g, dazu kommt der Umschlag.`,
    insight: r`Ein negativer Exponent bedeutet „so oft teilen“ – nicht, dass etwas negativ wird.`,
  },
  {
    kind: 'life',
    icon: '💾',
    title: 'Speicher: Wie viele Fotos passen auf 128 GB?',
    situation: r`Dein Handy hat 128 GB frei, ein Foto braucht 4 MB. Wie viele Fotos passen darauf?`,
    model: r`Computer rechnen in Zweierpotenzen: \(128=2^7\), \(4=2^2\) und 1 GB sind (binär gezählt) \(2^{10}=1024\) MB.`,
    calc: [{ steps: [{ latex: tex`\frac{2^7\cdot 2^{10}}{2^2}` }, { latex: tex`\frac{2^{17}}{2^2}`, why: 'malnehmen: addieren' }, { latex: tex`2^{15}`, why: 'teilen: abziehen' }, { latex: tex`32768` }] }],
    result: r`Rund **32 000 Fotos**.`,
    insight: r`Mit Zweierpotenzen wird aus einer unhandlichen Rechnung ein bisschen Plus und Minus. Und \(2^{10}\approx1000\) ist die nützlichste Näherung überhaupt.`,
  },
  {
    kind: 'life',
    icon: '💬',
    title: 'Kettennachricht: Wie schnell erreicht sie alle?',
    situation: r`Du schickst eine Nachricht an 3 Freunde. Jeder leitet sie eine Stunde später an 3 neue Leute weiter, und so fort. Wie viele bekommen sie in der 5. und wie viele in der 10. Runde?`,
    model: r`In jeder Runde verdreifacht sich die Zahl der Empfänger. In Runde n sind es \(3^n\).`,
    calc: [
      { title: '5. Runde', steps: [{ latex: tex`3^5` }, { latex: tex`3^2\cdot 3^2\cdot 3`, why: 'zerlegen' }, { latex: tex`243` }] },
      { title: '10. Runde', steps: [{ latex: tex`3^{10}` }, { latex: tex`\left(3^5\right)^2`, why: 'Potenz einer Potenz' }, { latex: tex`243^2` }, { latex: tex`59049` }] },
    ],
    result: r`243 Leute in Runde 5, **59 049** in Runde 10.`,
    insight: r`Doppelt so viele Runden ergeben nicht doppelt so viele Empfänger, sondern das **Quadrat**. So verbreiten sich auch Gerüchte und Viren am Anfang.`,
  },
  {
    kind: 'life',
    icon: '♟️',
    title: 'Schachbrett und Reis',
    situation: r`In einer alten Geschichte wünscht sich der Erfinder des Schachspiels Reis: 1 Korn auf dem ersten Feld, 2 auf dem zweiten, 4 auf dem dritten, immer doppelt so viel. Wie viele Körner liegen auf dem 64. Feld?`,
    model: r`Auf Feld 1 liegen \(2^0\) Körner, auf Feld 2 \(2^1\), auf Feld 64 also \(2^{63}\).`,
    calc: [{ steps: [{ latex: tex`2^{63}` }, { latex: tex`\left(2^{10}\right)^6\cdot 2^3`, why: '63 = 6·10 + 3' }, { latex: tex`1024^6\cdot 8` }] }],
    result: r`Im Kopf überschlagen: \(1000^6\cdot8=8\cdot10^{18}\). Genau sind es etwa \(9{,}2\cdot10^{18}\) Körner – weit mehr, als auf der ganzen Welt in einem Jahr geerntet wird.`,
    insight: r`Auf Feld 1 liegt genau ein Korn. Das ist \(2^0=1\): null Verdopplungen lassen den Startwert unverändert.`,
    numbers: [[tex`\frac{2^{63}}{10^{18}}`, '9.2']],
  },
];

export const POWERS_ENGINEERING: readonly SheetBlock[] = [
  {
    kind: 'life',
    icon: '📐',
    title: 'Einheiten: Warum 1 m² nicht 1000 mm² sind',
    situation: r`In der Klausur sollst du eine Kraft pro Fläche in N/mm² angeben, die Fläche steht aber in m² da. Wie viele mm² hat 1 m²? Und wie viele mm³ hat 1 m³?`,
    model: r`\(1\,m=10^3\,mm\). Die Einheit wird **mit** quadriert beziehungsweise hoch drei genommen.`,
    calc: [
      { title: 'Fläche', steps: [{ latex: tex`\left(10^3\right)^2` }, { latex: tex`10^6`, why: 'Exponenten malnehmen' }] },
      { title: 'Volumen', steps: [{ latex: tex`\left(10^3\right)^3` }, { latex: tex`10^9` }] },
    ],
    result: r`1 m² = **1 000 000 mm²**, 1 m³ = **1 000 000 000 mm³**.`,
    insight: r`Ein klassischer Fehler in der Technischen Mechanik. Schreib die Klammer hin: \((10^3\,mm)^2\).`,
  },
  {
    kind: 'life',
    icon: '⚙️',
    title: 'Welle: Doppelter Durchmesser, wie viel stabiler?',
    situation: r`Eine Welle verbiegt sich zu stark. Ein Kollege schlägt vor, den Durchmesser zu verdoppeln. Was bringt das, und was kostet es an Gewicht?`,
    model: r`Das Widerstandsmoment gegen Biegung wächst mit \(d^3\), das Gewicht bei gleicher Länge mit \(d^2\). Setze \(2d\) statt \(d\) ein.`,
    formula: tex`W=\frac{\pi\cdot d^3}{32}`,
    calc: [
      { title: 'Widerstandsmoment', steps: [{ latex: tex`\left(2d\right)^3` }, { latex: tex`2^3\cdot d^3`, why: 'gleicher Exponent' }, { latex: tex`8d^3` }] },
      { title: 'Gewicht', steps: [{ latex: tex`\left(2d\right)^2` }, { latex: tex`4d^2` }] },
    ],
    result: r`Die Biegespannung sinkt auf **ein Achtel**, das Gewicht steigt auf das **Vierfache**.`,
    insight: r`Der Exponent verrät sofort, wie stark sich eine Änderung auswirkt, noch bevor du eine Zahl eingesetzt hast.`,
  },
  {
    kind: 'life',
    icon: '🌬️',
    title: 'Windrad: Ein bisschen mehr Wind, viel mehr Strom',
    situation: r`An einem Standort weht der Wind im Schnitt mit 5 m/s, an einem anderen mit 6 m/s. Lohnt sich der Umzug des Windrads?`,
    model: r`Die Leistung des Windes wächst mit der **dritten Potenz** der Geschwindigkeit. Alles andere ist an beiden Orten gleich und kürzt sich weg.`,
    calc: [{ steps: [{ latex: tex`\frac{6^3}{5^3}` }, { latex: tex`\left(\frac{6}{5}\right)^3`, why: 'gleicher Exponent' }, { latex: tex`1{,}2^3` }, { latex: tex`1{,}728` }] }],
    result: r`20 % mehr Wind bringen rund **73 % mehr Leistung**.`,
    insight: r`Bei hohen Exponenten werden aus kleinen Unterschieden große.`,
  },
];
