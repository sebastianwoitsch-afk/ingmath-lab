/** Alltags- und Technikbeispiele zu Zufallsgrößen und Binomialverteilung. */
import { life } from '@core/knowledge/sheet-build';

const r = String.raw;

export const BINOMIAL_DAILY = [
  life({
    icon: '🎡',
    title: 'Glücksrad: Lohnt sich das Mitspielen?',
    situation: r`Ein Dreh kostet 2 €. Zu 10 % gewinnst du 10 €, zu 20 % gewinnst du 3 €, sonst nichts. Lohnt es sich?`,
    model: r`Erwartete Auszahlung minus Einsatz.`,
    calc: [r`10\cdot 0{,}1+3\cdot 0{,}2+0\cdot 0{,}7-2`, r`1+0{,}6-2`, r`-0{,}4`],
    result: r`Im Schnitt **verlierst du 40 Cent** pro Dreh.`,
    insight: r`Einmal kannst du Glück haben. Aber nach 100 Drehs fehlen dir im Schnitt 40 €, und genau davon lebt der Betreiber.`,
  }),
  life({
    icon: '📝',
    title: 'Multiple-Choice: Bestehen durch Raten?',
    situation: r`Ein Test hat 4 Fragen mit je 4 Antworten, eine ist richtig. Du rätst nur. Bestanden ist ab 3 richtigen. Wie wahrscheinlich ist das?`,
    model: r`Bernoulli-Kette mit \(n=4\) und \(p=0{,}25\). „Mindestens 3“ sind 3 oder 4 Treffer.`,
    calc: [r`\binom{4}{3}\cdot 0{,}25^3\cdot 0{,}75+0{,}25^4`, r`\frac{12}{256}+\frac{1}{256}`, r`\frac{13}{256} # # 0.051`],
    result: r`Nur etwa **5 %**.`,
    insight: r`Bei 10 Fragen und Bestehen ab 8 wäre die Chance nur noch rund 0,04 %. Mehr Fragen machen Raten aussichtslos.`,
    numbers: [r`100\cdot\left(\binom{10}{8}\cdot 0{,}25^8\cdot 0{,}75^2+\binom{10}{9}\cdot 0{,}25^9\cdot 0{,}75+0{,}25^{10}\right) # 0.04`],
  }),
  life({
    icon: '🏀',
    title: 'Freiwürfe: Wie sicher sind alle sechs?',
    situation: r`Eine Spielerin trifft 80 % ihrer Freiwürfe. Sie wirft sechsmal. Wie wahrscheinlich trifft sie alle, und wie wahrscheinlich genau fünf?`,
    model: r`\(n=6\), \(p=0{,}8\).`,
    calc: { 'Alle sechs': [r`0{,}8^6 # # 0.262`], 'Genau fünf': [r`\binom{6}{5}\cdot 0{,}8^5\cdot 0{,}2 # # 0.393`] },
    result: r`Alle: **26 %**. Genau fünf: **39 %**.`,
    insight: r`Auch sehr gute Spieler verfehlen meistens mindestens einen. „80 %“ heißt nicht, dass jede Serie klappt.`,
  }),
  life({
    icon: '✈️',
    title: 'Überbuchter Flug',
    situation: r`Ein Flugzeug hat 100 Plätze. Weil im Schnitt 5 % der Gäste nicht erscheinen, werden 102 Tickets verkauft. Wie wahrscheinlich gibt es zu wenig Plätze?`,
    model: r`Zu wenig Plätze gibt es, wenn 101 oder 102 Gäste kommen: \(n=102\), \(p=0{,}95\).`,
    calc: [r`\binom{102}{101}\cdot 0{,}95^{101}\cdot 0{,}05+0{,}95^{102} # # 0.034`],
    result: r`Rund **3,4 %**.`,
    insight: r`In 97 von 100 Flügen verdient die Airline an den zwei Zusatztickets. Für die übrigen drei zahlt sie Entschädigung. Der Erwartungswert entscheidet.`,
  }),
  life({
    icon: '🃏',
    title: 'Skat: Zwei Asse auf der Hand',
    situation: r`Du bekommst 10 von 32 Karten. Im Spiel sind 4 Asse. Wie wahrscheinlich hast du genau zwei?`,
    model: r`Karten werden nicht zurückgelegt, also hypergeometrisch: 2 aus 4 Assen und 8 aus 28 anderen.`,
    calc: [r`\frac{\binom{4}{2}\cdot\binom{28}{8}}{\binom{32}{10}} # # 0.289`],
    result: r`Rund **29 %**.`,
    insight: r`Mit der Bernoulli-Formel (\(p=\frac{10}{32}\)) käme 28 % heraus: ähnlich, aber nicht genau, weil die Karten voneinander abhängen.`,
    numbers: [r`\binom{4}{2}\cdot\left(\frac{10}{32}\right)^2\cdot\left(\frac{22}{32}\right)^2 # 0.28`],
  }),
  life({
    icon: '📞',
    title: 'Ruhige Stunde im Kundendienst',
    situation: r`Bei einer Hotline gehen im Schnitt 3 Anrufe pro Stunde ein. Wie wahrscheinlich kommt in der nächsten Stunde keiner?`,
    model: r`Nur der Schnitt ist bekannt, kein festes n: Poisson mit \(\lambda=3\) und \(k=0\).`,
    calc: [r`\frac{3^0}{0!}\cdot e^{-3}`, r`e^{-3} # # 0.05`],
    result: r`Rund **5 %**, also etwa eine von 20 Stunden.`,
    insight: r`Zufall häuft sich: Mal kommen fünf auf einmal, mal keiner. Das ist normal und kein Zeichen für eine Störung.`,
  }),
];

export const BINOMIAL_TECH = [
  life({
    icon: '🔍',
    title: 'Prüfung einer Lieferung',
    situation: r`5 % der Bauteile sind defekt. Aus einer großen Lieferung werden 20 geprüft. Angenommen wird sie bei höchstens einem Defekt. Wie wahrscheinlich ist das?`,
    model: r`\(n=20\), \(p=0{,}05\). „Höchstens 1“ sind 0 oder 1 Defekt.`,
    calc: { 'Kein Defekt': [r`0{,}95^{20} # # 0.358`], 'Genau einer': [r`20\cdot 0{,}05\cdot 0{,}95^{19}`, r`0{,}95^{19} # # 0.377`], 'Zusammen': [r`0{,}95^{20}+0{,}95^{19} # # 0.736`] },
    result: r`Zu rund **74 %** wird sie angenommen.`,
    insight: r`Beim Ziehen aus einer **großen** Lieferung ändert sich p kaum. Deshalb darf man hier mit Bernoulli statt hypergeometrisch rechnen.`,
  }),
  life({
    icon: '⚙️',
    title: 'Wie viele Ersatzteile auf Lager?',
    situation: r`400 Pumpen laufen, jede fällt in einem Jahr zu 10 % aus. Wie viele Ersatzpumpen brauchst du, um in etwa 97,5 % der Jahre auszukommen?`,
    model: r`Erwartungswert plus zwei Standardabweichungen. Oberhalb von \(\mu+2\sigma\) liegen nur etwa 2,5 %.`,
    calc: { 'μ': [r`400\cdot 0{,}1`, r`40`], 'σ': [r`\sqrt{400\cdot 0{,}1\cdot 0{,}9}`, r`6`], 'Lager': [r`40+2\cdot 6`, r`52`] },
    result: r`**52 Pumpen**.`,
    insight: r`Nur mit dem Durchschnitt 40 zu planen, geht in fast jedem zweiten Jahr schief. Die 12 zusätzlichen sind der Sicherheitsbestand.`,
  }),
];
