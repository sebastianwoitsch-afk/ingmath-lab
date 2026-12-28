/** Themenkarte Partielle Integration und Partialbrüche. */
import { analogy, box, faded, h, law, life, ol, p, quiz, sec, sheet, steps, table, tip, ul, warn, wrong } from '@core/knowledge/sheet-build';
import { IT, itLaw as L, itSkill as S } from '../ids';

const r = String.raw;

export const PARTS_SHEET = sheet({
  id: 'it/parts',
  moduleId: IT,
  title: 'Produkte und Brüche integrieren',
  icon: '🧩',
  minutes: 14,
  skills: [S('parts'), S('partial'), S('trick-spot')],
  lead: r`Zwei Werkzeuge für hartnäckige Fälle. Steht ein Produkt da und keine Substitution passt, tauschst du mit der partiellen Integration ein schweres Integral gegen ein leichteres. Steht ein Bruch mit x im Nenner da, zerlegst du ihn vorher in kleine Brüche.`,
  sections: [
    sec('idea', 'Worum geht es?', [
      analogy(
        'Das Sofa durchs Treppenhaus',
        r`Zu zweit tragt ihr ein Sofa die Treppe hoch. Auf dem ersten Absatz wird es zu schwer, also tauscht ihr die Seiten: Wer oben war, geht nach unten. Die Last ist noch da, aber **anders verteilt**, und jetzt geht es leichter. Tauscht ihr falsch herum, hat der Kleinere die schwere Seite, und es wird schlimmer. Dann stellt man ab und tauscht noch einmal.`,
        [
          ['das Sofa', 'das Integral über ein Produkt'],
          ['die Seiten tauschen', 'ein Faktor wird abgeleitet, der andere integriert'],
          ['es geht leichter', 'das zweite Integral ist einfacher'],
          ['falsch getauscht', 'andersherum wählen'],
        ],
        r`Beim Sofa bleibt nichts zurück. Bei der partiellen Integration bleibt nach jedem Tausch ein fertiges Stück \(u\cdot v\) liegen.`,
      ),
      p(r`**Das musst du schon können:** die Produktregel beim Ableiten, siehe [[df/product-chain|Produkt- und Kettenregel]], und das Teilen durch die innere Zahl, siehe [[it/substitution|Substitution]].`),
    ]),
    sec('parts', 'Die Produktregel rückwärts', [
      p(r`Beim Ableiten eines Produkts bekommst du zwei Summanden. Stellst du die Regel um und integrierst, heißt sie so:`),
      law(r`\int u\cdot v'\,dx=u\cdot v-\int u'\cdot v\,dx`, L('parts'), undefined, r`\int x\cdot e^x\,dx=x\cdot e^x-\int e^x\,dx`),
      p(r`Du suchst dir also aus, welcher Faktor **u** ist (wird abgeleitet) und welcher **v′** (wird integriert). Leg dir eine kleine Tabelle an:`),
      table(['', 'gegeben', 'daneben'], ['u', 'x', r`\(u'=1\)`], ['v′', r`\(e^x\)`, r`\(v=e^x\)`]),
      steps(r`\(x\cdot e^x\)`, [r`\int x\cdot e^x\,dx`, r`x\cdot e^x-\int 1\cdot e^x\,dx # u mal v minus Integral von u′ mal v`, r`x\cdot e^x-e^x+C`]),
      p(r`Die Probe lohnt sich: \((x\cdot e^x-e^x)'=e^x+x\cdot e^x-e^x\). Zwei Teile heben sich weg, übrig bleibt \(x\cdot e^x\).`),
    ], S('parts')),
    sec('choose', 'Was wird u?', [
      p(r`u soll beim Ableiten **einfacher** werden. Aus x wird 1, aus ln wird \(\frac{1}{x}\). Die e-Funktion wird nicht einfacher, sin und cos auch nicht. Daraus ergibt sich eine Reihenfolge:`),
      ol(r`Steht **ln** da, ist ln das u.`, r`Sonst die **Potenz** von x.`, r`sin, cos und \(e^x\) sind immer v′.`),
      steps(r`\(x\cdot\ln x\): Hier ist ln das u`, [r`\int x\cdot\ln(x)\,dx`, r`\frac{x^2}{2}\cdot\ln(x)-\int\frac{1}{x}\cdot\frac{x^2}{2}\,dx`, r`\frac{x^2}{2}\cdot\ln(x)-\int\frac{x}{2}\,dx # gekürzt`, r`\frac{x^2}{2}\cdot\ln(x)-\frac{x^2}{4}+C`], { x: 'R+' }),
      h('Zweimal hintereinander'),
      p(r`Bei \(x^2\cdot e^x\) wird aus \(x^2\) zuerst \(2x\), beim zweiten Mal 2. Du wendest die Regel also zweimal an. Heraus kommt \((x^2-2x+2)\cdot e^x+C\).`),
      tip(r`Auch \(\int\ln x\,dx\) geht so: Denk dir einen Faktor 1 dazu. Mit \(u=\ln x\) und \(v'=1\) kommt \(x\cdot\ln x-x+C\) heraus.`),
    ], S('parts')),
    sec('partial', 'Brüche: erst zerlegen', [
      p(r`Bei \(\int\frac{1}{x^2-1}\,dx\) hilft weder Substitution noch partielle Integration. Zerlege den Nenner in \((x-1)(x+1)\) und schreib den Bruch als Summe von zwei kleinen, siehe [[fr/rational-terms|Partialbrüche]].`),
      steps('Zuhaltetrick', [r`\frac{1}{(x-1)(x+1)}`, r`\frac{\frac{1}{2}}{x-1}+\frac{-\frac{1}{2}}{x+1} # x − 1 zuhalten und 1 einsetzen, x + 1 zuhalten und −1 einsetzen`]),
      steps('Dann jeden einzeln', [r`\int\left(\frac{1}{2(x-1)}-\frac{1}{2(x+1)}\right)\,dx`, r`\frac{1}{2}\ln|x-1|-\frac{1}{2}\ln|x+1|+C`], { x: 'R+' }),
      law(r`\int\left(\frac{A}{x-a}+\frac{B}{x-b}\right)\,dx=A\ln|x-a|+B\ln|x-b|+C`, L('partial'), { x: 'R+' }, r`\int\frac{1}{x^2-1}\,dx=\frac{1}{2}\ln|x-1|-\frac{1}{2}\ln|x+1|+C`),
      warn(r`Ist der Zähler die Ableitung des Nenners, etwa \(\frac{2x}{x^2-1}\), brauchst du keine Partialbrüche. Dann ist es sofort \(\ln|x^2-1|+C\).`),
    ], S('partial')),
    sec('which', 'Welches Werkzeug wann?', [
      table(['Du siehst', 'Du nimmst'], ['eine Summe', 'Summand für Summand'], [r`innen \(ax+b\)`, 'durch a teilen'], ['Inneres und seine Ableitung daneben', 'Substitution'], [r`Potenz mal \(e^x\), sin, cos oder ln`, 'partielle Integration'], ['Bruch, Nenner lässt sich zerlegen', 'Partialbrüche']),
    ]),
    sec('trick-spot', 'Trick-Blick: Welcher Weg passt?', [
      p(r`Ein Schlüsselbund mit zehn Schlüsseln: Wer jeden ausprobiert, steht lange vor der Tür. Wer auf das Schloss schaut, nimmt gleich den richtigen. Schau bei jeder Aufgabe zuerst auf ihr **Zeichen**.`),
      table(['Zeichen', 'Weg'], [r`Jedes Glied enthält x, etwa \(x^2=7x\)`, 'ausklammern'], ['Vorzahlen ergeben zusammen 0', '1 ist eine Lösung'], ['x gegen unendlich, oben und unten Polynome', 'höchste Potenzen vergleichen'], ['Beim Einsetzen kommt 0 durch 0', 'oben und unten einzeln ableiten'], ['Grenzen gleich weit von 0', 'ungerade Hochzahlen streichen'], [r`Innen nur \(mx+b\)`, 'außen integrieren, durch m teilen'], ['Die Ableitung vom Inneren steht daneben', 'das Innere u nennen'], [r`x mal \(e^x\), \(\sin x\) oder \(\cos x\)`, 'Tauschtabelle']),
      tip(r`Passt kein Zeichen, vereinfache zuerst: ausmultiplizieren, kürzen, aufteilen. Oft taucht das Zeichen dann auf.`),
    ], S('trick-spot')),
    sec('mistakes', 'Typische Fehler', [
      wrong(r`\int x\cdot e^x\,dx=\frac{x^2}{2}\cdot e^x+C`, r`\int x\cdot e^x\,dx=\frac{x^2}{2}\cdot e^x+C`, r`Faktor für Faktor geht nicht. Leite rechts ab, dann hast du zwei Summanden.`, r`\int x\cdot e^x\,dx=x\cdot e^x-e^x+C`),
      wrong(r`\int\frac{1}{x^2-1}\,dx=\ln|x^2-1|+C`, r`\int\frac{1}{x^2-1}\,dx=\ln|x^2-1|+C`, r`Abgeleitet kommt oben noch \(2x\) dazu. Erst zerlegen.`, r`\int\frac{1}{x^2-1}\,dx=\frac{1}{2}\ln|x-1|-\frac{1}{2}\ln|x+1|+C`, { x: 'R+' }),
      ul(r`Plus statt Minus vor dem zweiten Integral.`, r`\(e^x\) als u wählen: Dann wird aus x immer \(\frac{x^2}{2}\), und es wird schwerer.`, r`Bei Vorzeichen in v die Klammer vergessen: Aus \(v=-\cos x\) wird minus minus.`),
    ]),
  ],
  everyday: [
    life({ icon: '🗣️', title: 'Wie viele kennen das Gerücht?', situation: r`Ein Gerücht macht die Runde. Am Anfang kennen es wenige, dann erzählt es jeder weiter, bald ist es langweilig. Je Stunde hören es \(100t\cdot e^{-t}\) Leute neu. Wie viele kennen es nach 3 Stunden?`, model: r`Partiell mit \(u=100t\) und \(v'=e^{-t}\). Stammfunktion: \(-100(t+1)e^{-t}\).`, calc: [r`\int_0^3100t\cdot e^{-t}\,dt`, r`-400e^{-3}+100 # # 80.1`], result: r`Ungefähr **80 Leute**. Mehr als 100 werden es nie.`, insight: r`Die meisten hören es nach genau einer Stunde. Danach ebbt es ab. Dieselbe Kurve beschreibt, wie ein Medikament ins Blut übergeht oder wie ein Glockenschlag verklingt.` }),
    life({ icon: '🖐️', title: 'Eine Pappform auf dem Finger balancieren', situation: r`Du schneidest aus Pappe die Fläche unter \(\cos x\) aus, von 0 bis \(\frac{\pi}{2}\), in Dezimetern. Links ist sie 1 dm hoch, rechts läuft sie spitz zu. An welcher Stelle musst du den Finger darunterhalten, damit sie waagerecht liegen bleibt?`, model: r`Der Schwerpunkt ist \(\int x\cdot\cos x\,dx\) durch die Fläche. Die Fläche ist 1. Partiell mit \(u=x\): \(x\sin x+\cos x\).`, calc: [r`\int_0^{\frac{\pi}{2}}x\cdot\cos(x)\,dx`, r`\frac{\pi}{2}-1 # # 0.571`], result: r`Bei **0,57 dm**, also knapp 6 cm vom dicken Ende.`, insight: r`Die Mitte läge bei 0,79. Der Schwerpunkt ist zum dicken Ende hin verschoben, das hättest du auch gefühlt. Jeder Schwerpunkt ist ein Integral über „x mal Höhe“, deshalb kommt die partielle Integration hier so oft vor.` }),
    life({ icon: '🎸', title: 'Gitarre üben', situation: r`Du übst jeden Tag Gitarre und wirst besser. Am Tag x schaffst du \(5\ln x\) saubere Akkordwechsel je Minute. Wie viele Wechsel je Minute kommen über die ersten 10 Tage zusammen, und wie viele sind das im Mittel?`, model: r`\(\int\ln x\,dx=x\ln x-x\), das ist partielle Integration mit einem gedachten Faktor 1.`, calc: { 'Summe': [r`\int_1^{10}5\ln(x)\,dx`, r`50\ln(10)-45 # # 70.1`] }, numbers: [r`\frac{50\ln(10)-45}{9} # 7.8`], result: r`Zusammen etwa **70**, im Mittel knapp **8 Wechsel** je Minute.`, insight: r`Am zehnten Tag sind es schon 11,5. Der Mittelwert liegt näher am Ende als am Anfang, weil du in den ersten Tagen den größten Sprung machst.` }),
  ],
  engineering: [
    life({ icon: '📈', title: 'Die Maschine schaukelt sich auf', situation: r`Eine Maschine läuft in Resonanz. Ihr Ausschlag wächst mit der Zeit: \(t\cdot\sin t\) Millimeter. Für die Belastung des Lagers wird die Fläche unter dem ersten Bogen von 0 bis π gebraucht.`, model: r`\(u=t\), \(v'=\sin t\), also \(v=-\cos t\). Stammfunktion \(-t\cos t+\sin t\).`, calc: [r`\int_0^{\pi}t\cdot\sin(t)\,dt`, r`(-\pi\cos(\pi)+\sin(\pi))-0`, r`\pi # # 3.14`], result: r`Die Fläche ist **π**, rund 3,14.`, insight: r`Beim nächsten Bogen ist sie schon dreimal so groß, 3π, dann 5π. So steigt die Belastung im Resonanzfall Schlag für Schlag. Deshalb fährt man kritische Drehzahlen schnell durch.` }),
    life({ icon: '🧪', title: 'Wie lange dauert die Reaktion?', situation: r`In einem Tank reagiert ein Stoff. Erst geht es langsam, dann schnell, am Ende wieder langsam, höchstens 10 Prozent sind erreichbar. Die Zeit in Stunden, bis der Anteil von 2 auf 8 Prozent steigt, ist \(\int_2^8\frac{20}{x(10-x)}\,dx\). Passt das in eine Schicht?`, model: r`Partialbrüche: \(\frac{20}{x(10-x)}=\frac{2}{x}+\frac{2}{10-x}\). Stammfunktion \(2\ln x-2\ln(10-x)\).`, calc: [r`\int_2^8\frac{20}{x(10-x)}\,dx`, r`(2\ln(8)-2\ln(2))-(2\ln(2)-2\ln(8))`, r`4\ln(4) # # 5.5`], result: r`Es dauert rund **5,5 Stunden** und passt in eine Schicht.`, insight: r`Solche Kurven heißen logistisch. Auch Hefe im Teig, neue Handys auf dem Markt oder eine Seuche wachsen so. Die Partialbrüche verraten, warum es vorn und hinten gleich lange dauert: Beide Brüche haben denselben Zähler.` }),
    life({ icon: '🪂', title: 'Schneller als 30 m/s?', situation: r`Ein Fallschirmspringer wird immer schneller, aber der Luftwiderstand bremst. Schneller als 60 m/s wird er nie. Die Zeit bis 30 m/s ist \(\int_0^{30}\frac{360}{3600-v^2}\,dv\) Sekunden. Ohne Luft wären es genau 3 Sekunden. Wie viel macht die Luft aus?`, model: r`\(3600-v^2=(60-v)(60+v)\), also \(\frac{3}{60-v}+\frac{3}{60+v}\). Stammfunktion \(-3\ln(60-v)+3\ln(60+v)\).`, calc: [r`\int_0^{30}\frac{360}{3600-v^2}\,dv`, r`3\ln(90)-3\ln(30)`, r`3\ln(3) # # 3.3`], result: r`Es dauert **3,3 Sekunden**, also nur ein Zehntel mehr als ohne Luft.`, insight: r`Bis zur halben Endgeschwindigkeit merkt man die Luft kaum. Bis 57 m/s dauert es dagegen schon 11 Sekunden statt 5,7. Der Widerstand wächst eben mit dem Quadrat.` }),
  ],
  practice: [
    faded('Eine Zeile fehlt', r`Integriere \(x\cdot\cos x\) mit \(u=x\), \(v=\sin x\).`, 1, [r`\int x\cdot\cos(x)\,dx`, r`x\cdot\sin(x)-\int\sin(x)\,dx`, r`x\cdot\sin(x)+\cos(x)+C`]),
    faded('Zwei Zeilen fehlen', r`Integriere \(3x\cdot e^x\).`, 2, [r`\int 3x\cdot e^x\,dx`, r`3x\cdot e^x-\int 3e^x\,dx`, r`3x\cdot e^x-3e^x+C`]),
    faded('Zwei Zeilen fehlen, mit Partialbrüchen', r`Integriere \(\frac{4}{x(x+2)}\) für \(x>0\).`, 2, [r`\int\frac{4}{x(x+2)}\,dx`, r`\int(\frac{2}{x}-\frac{2}{x+2})\,dx`, r`2\ln|x|-2\ln|x+2|+C`], { x: 'R+' }),
  ],
  quiz: quiz(
    [r`Du integrierst \(x^2\cdot\ln x\) partiell. Was ist u?`, r`\ln x`, '', r`? ln x / x² / beides`],
    [r`Wie oft brauchst du die partielle Integration bei \(x^3\cdot e^x\)?`, r`3`, '', r`3`],
    [r`\(\int_0^1 x\cdot e^x\,dx\) ist eine ganze Zahl. Welche?`, r`1`, r`\int_0^1x\cdot e^x\,dx=1`, r`1`],
    [r`\(\frac{6}{(x-1)(x+2)}=\frac{A}{x-1}+\frac{B}{x+2}\). Wie groß ist A?`, r`2`, r`\frac{6}{1+2}=2`, r`2`],
    [r`Welches Werkzeug passt zu \(x\cdot\sin(x^2)\)?`, r`\text{Substitution}`, '', r`? Substitution / partielle Integration / Partialbrüche`],
  ),
  summary: [
    box(r`\int u\cdot v'\,dx=u\cdot v-\int u'\cdot v\,dx`, r`u:\ \ln\ \text{vor}\ x^n\ \text{vor}\ e^x,\sin,\cos`, r`\int\frac{A}{x-a}\,dx=A\ln|x-a|+C`),
    p(r`**Merksatz:** u wird einfacher, v′ lässt sich leicht integrieren. Wird es schwerer, tausch die Seiten.`),
  ],
});
