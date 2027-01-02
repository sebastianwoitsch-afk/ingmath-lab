/** Werkstattzahlen: krumme Werte mit Einheit. Erst überschlagen, dann mit dem Rechner der App. */
import { choiceCore, shuffle } from '@core/learning/generator/choice';
import { grBug } from '../../ids';
import { gcd, m, round, until } from '../common';
import { euro, many, nine, one, rounded, t, z, type Sized } from './kit';

const EARLY = grBug('round-early');
const cents = (x: number): number => round(x, 2);
const euros = (x: number): string => x.toFixed(2).replace('.', '{,}');
const LATE = 'Erst am Ende runden: Lass die Zwischenwerte im Rechner stehen.';

export const SHOP: Sized = {
  'signed-add': {
    shop(rng) {
      const [a, b, c] = [rng.int(6200, 18900) / 10, rng.int(1100, 4900) / 10, rng.int(310, 980) / 10];
      const r = round(-a + b - c, 1);
      return one({
        text: `Ein Bohrkopf arbeitet in ${t(a)} m Tiefe. Wegen eines harten Steins wird er ${t(b)} m hochgezogen und danach wieder ${t(c)} m abgesenkt. Auf welcher Höhe ${m('h')} (in m) ist er jetzt? Unter der Erde zählt negativ.`,
        name: 'h',
        value: r,
        wrong: [[-r, 'Unter der Erde ist die Höhe negativ.'], [round(-a - b - c, 1), 'Hochziehen zählt plus.', grBug('minus-minus')], [round(-a + b + c, 1), 'Absenken zählt minus.']],
        hints: ['Start minus, hoch plus, runter minus.', `${m(`h=-${z(a)}+${z(b)}-${z(c)}`)}.`],
        way: `${m(`h=-${z(a)}+${z(b)}-${z(c)}=${z(r)}`)} m.`,
        help: 'sign-turn',
        next: 'Solche Höhen trägst du in ein Bohrprotokoll ein. Der Unterschied zwischen zwei Höhen sagt dir, wie viel Gestänge du brauchst.',
      });
    },
  },
  order: {
    shop(rng) {
      const [n, l, p, fix] = [rng.int(6, 24), rng.int(215, 595) / 100, rng.int(890, 2490) / 100, rng.int(45, 120)];
      const { value, tol } = rounded(n * l * p + fix, 2);
      return one({
        text: `Für ein Vordach brauchst du ${n} Stahlträger zu je ${t(l)} m. Ein Meter kostet ${euro(p)}, die Anlieferung einmal ${fix} €. Was kostet das zusammen? Runde auf Cent.`,
        value,
        tol,
        wrong: [[cents(n * (l * p + fix)), 'Die Anlieferung kostet nur einmal, nicht für jeden Träger.', grBug('left-to-right')], [cents(n * l * p), 'Die Anlieferung fehlt noch.'], [cents(l * p + fix), `Das ist erst ein Träger. Es sind ${n}.`]],
        hints: ['Punkt vor Strich: Länge mal Meterpreis, mal Anzahl, am Ende die Anlieferung.', `${m(`${n}\\cdot ${z(l)}\\cdot ${z(p)}+${fix}`)}.`],
        way: `${m(`${n}\\cdot ${z(l)}\\cdot ${z(p)}+${fix}\\approx ${euros(value)}`)}, also ${m(z(value))} €.`,
        help: 'order',
        next: 'So prüfst du ein Angebot, bevor du es unterschreibst. Weicht die Rechnung stark ab, fehlt meist ein fester Posten oder er steht doppelt drin.',
      });
    },
  },
  'gcd-lcm': {
    shop(rng) {
      const [x, y, g] = until(() => {
        const p = [rng.int(5, 15), rng.int(6, 19), rng.pick([35, 42, 45, 54, 55, 63, 65, 70, 75, 84, 85, 95])] as const;
        return p[0] < p[1] && gcd(p[0], p[1]) === 1 ? p : null;
      });
      const [a, b] = [x * g, y * g];
      return many({
        instruction: `Eine Stahlplatte misst ${t(a)} mm mal ${t(b)} mm. Du schneidest sie ohne Rest in gleiche Quadrate, so groß wie möglich. Wie lang ist eine Seite ${m('s')} (in mm), und wie viele Quadrate ${m('n')} werden es?`,
        find: [
          { name: 's', value: g, wrong: [[x * y * g, 'Die Seite muss in die Platte passen. Gesucht ist ein Teiler.', grBug('gcd-lcm-swapped')], [g / [2, 3, 5, 7].find((k) => g % k === 0)!, 'Das passt, es geht aber größer.']] },
          { name: 'n', value: x * y, wrong: [[x + y, 'Reihen mal Quadrate je Reihe.']] },
        ],
        hints: ['Zieh die kleine Länge von der großen ab, so oft es geht. Mit dem Rest machst du weiter, bis es aufgeht.', `Der ggT teilt auch ${t(b - a)}. In die Breite passen ${x} Quadrate.`],
        solution: `${m(`s=${g}`)} mm. In die Breite passen ${x}, in die Länge ${y}, zusammen ${m(`n=${x * y}`)}.`,
        help: 'factors',
        noEstimate: true,
        next: 'Die Seitenlänge gibst du der Säge, die Anzahl dem Lager. Bleibt beim echten Schnitt ein Sägespalt, ziehst du ihn vorher von beiden Längen ab.',
      });
    },
  },
  'decimal-calc': {
    shop(rng) {
      const [l, p] = [rng.int(2150, 7890) / 100, rng.int(1549, 1999) / 1000];
      const { value, tol } = rounded(l * p, 2);
      return one({
        text: `Der Transporter wird mit ${t(l)} Litern betankt. Ein Liter kostet ${t(p)} €. Was zahlst du? Runde auf Cent.`,
        value,
        tol,
        wrong: [[cents(l * Math.round(p)), `Du hast den Literpreis zu früh gerundet. ${LATE}`, EARLY], [cents(l / p), 'Mehr Liter kosten mehr: Hier wird malgenommen.'], [cents(value / 10), 'Das Komma sitzt falsch. Vergleich mit deinem Überschlag.', grBug('decimal-places')]],
        hints: [`Überschlag: ${Math.round(l / 10) * 10} Liter zu knapp ${Math.ceil(p * 2) / 2 === 2 ? '2' : t(Math.ceil(p * 2) / 2)} €.`, `${m(`${z(l)}\\cdot ${z(p)}`)}.`],
        way: `${m(`${z(l)}\\cdot ${z(p)}\\approx ${euros(value)}`)}, also ${m(z(value))} €.`,
        help: 'decimal-shift',
        next: 'Teilst du den Betrag durch die gefahrenen Kilometer, weißt du, was dich ein Kilometer kostet.',
      });
    },
  },
  estimate: {
    shop(rng) {
      const [d, n] = [rng.int(18, 64) * 5, rng.int(45, 240)];
      const { value, tol } = rounded((Math.PI * d * n) / 1000, 1);
      return one({
        text: `Eine Seiltrommel hat ${d} mm Durchmesser. Beim Heben dreht sie sich ${n}-mal. Wie viele Meter Seil wickelt sie auf? Runde auf eine Stelle hinter dem Komma.`,
        value,
        tol,
        wrong: [[round((3 * d * n) / 1000, 1), `Pi zu früh auf 3 gerundet kostet hier ${t(round(value - (3 * d * n) / 1000, 1))} m Seil. ${LATE}`, EARLY], [round((3.1 * d * n) / 1000, 1), `Pi zu früh gerundet. ${LATE}`, EARLY], [round((Math.PI * d * n) / 2000, 1), 'Das gälte für den Radius. Umfang ist Pi mal Durchmesser.'], [round(Math.PI * d * n, 1), 'Das sind Millimeter. Gefragt sind Meter.', grBug('unit-direction')]],
        hints: ['Eine Umdrehung wickelt einen Umfang auf: Pi mal Durchmesser.', `${m(`\\frac{\\pi\\cdot ${d}\\cdot ${n}}{1000}`)}. Alles in einem Zug in den Rechner.`],
        way: `${m(`\\frac{\\pi\\cdot ${d}\\cdot ${n}}{1000}\\approx ${z(value)}`)} m.`,
        help: 'round-digit',
        next: 'Kürzer darf das Seil nicht sein, sonst bleibt die Last hängen. Deshalb rundest du hier am Ende auf und gibst noch ein paar Sicherheitswindungen dazu.',
      });
    },
  },
  'convert-share': {
    shop(rng) {
      const n = rng.int(640, 4980);
      const k = rng.int(Math.round(n * 0.03), Math.round(n * 0.45));
      const { value, tol } = rounded((100 * k) / n, 1);
      return one({
        text: `Die Maschine hat ${t(n)} Deckel gestanzt, ${t(k)} davon haben einen Grat. Wie viel Prozent sind das? Runde auf eine Stelle hinter dem Komma.`,
        value,
        tol,
        wrong: [[round(k / n, 3), 'Das ist die Dezimalzahl. Für Prozent noch mal 100.', grBug('percent-shift')], [round((1000 * k) / n, 1), 'Prozent heißt Hundertstel, nicht Tausendstel.', grBug('percent-shift')], [round(100 - value, 1), 'Das ist der Anteil der guten Deckel.']],
        hints: [`Überschlag: 10 % wären ${t(Math.round(n / 10))} Deckel.`, `${m(`\\frac{${z(k)}}{${z(n)}}\\cdot 100`)}.`],
        way: `${m(`\\frac{${z(k)}}{${z(n)}}\\cdot 100\\approx ${z(value)}`)} %.`,
        help: 'one-percent',
        noEstimate: true,
        next: 'Mit dem Anteil vergleichst du zwei Schichten, auch wenn sie verschieden viele Teile gefertigt haben. Liegt er über der erlaubten Grenze, muss das Werkzeug nachgeschliffen werden.',
      });
    },
  },
  'percent-calc': {
    shop(rng) {
      const g = rng.int(12400, 389000) / 100;
      const b = cents(g * 1.19);
      const { value, tol } = rounded(b / 1.19, 2);
      return one({
        text: `Auf einer Rechnung stehen ${euro(b)} einschließlich 19 % Mehrwertsteuer. Wie viel ist das ohne Steuer? Runde auf Cent.`,
        value,
        tol,
        wrong: [[cents(b * 0.81), 'Die 19 % beziehen sich auf den Preis ohne Steuer, nicht auf den Endpreis.', grBug('percent-base')], [cents(b * 1.19), 'Ohne Steuer muss es weniger sein.'], [cents(b - value), 'Das ist nur die Steuer.']],
        hints: ['Der Endpreis ist nicht 100 %, sondern 119 %.', `${m(`${z(b)}:1{,}19`)}.`],
        way: `${m(`${z(b)}:1{,}19\\approx ${euros(value)}`)}, also ${m(z(value))} €.`,
        help: 'one-percent',
        proof: `Vorwärts: ${t(value)} mal 1,19 ergibt wieder ${euro(cents(value * 1.19))}. Passt.`,
        next: 'Den Betrag ohne Steuer trägst du in die Kalkulation ein. Die Steuer bekommt ein Betrieb vom Finanzamt zurück.',
      });
    },
  },
  'percent-chain': {
    shop(rng) {
      const [K, p, n] = [rng.int(32, 189) * 50, rng.int(11, 48) / 10, rng.int(3, 8)];
      const { value, tol } = rounded(K * (1 + p / 100) ** n, 2);
      return one({
        text: `${t(K)} € liegen ${n} Jahre zu ${m(`${z(p)}\\,\\%`)} Zinsen im Jahr fest. Die Zinsen bleiben auf dem Konto. Wie viel ist am Ende da? Runde auf Cent.`,
        value,
        tol,
        wrong: [[cents(K * (1 + (n * p) / 100)), 'Die Zinsen bringen selbst Zinsen. Nimm den Faktor für jedes Jahr mal.', grBug('percent-add')], [cents(K * (1 + p / 100)), 'Das ist erst der Stand nach einem Jahr.'], [cents(value - K), 'Das sind nur die Zinsen.']],
        hints: [`Jedes Jahr mal ${t(round(1 + p / 100))}.`, `${m(`${z(K)}\\cdot ${z(round(1 + p / 100))}^{${n}}`)}.`],
        way: `${m(`${z(K)}\\cdot ${z(round(1 + p / 100))}^{${n}}\\approx ${euros(value)}`)}, also ${m(z(value))} €.`,
        help: 'one-percent',
        next: `Ohne Zinseszins wären es ${euro(cents(K * (1 + (n * p) / 100)))}. Der Unterschied wird mit jedem Jahr größer.`,
      });
    },
  },
  'rule-of-three': {
    shop(rng) {
      const [a, per, b] = until(() => {
        const x = [rng.int(85, 290) / 10, rng.int(610, 980) / 10, rng.int(310, 890) / 10] as const;
        return x;
      });
      const given = Math.round(a * per);
      const { value, tol } = rounded((given / a) * b, 0);
      const first = Math.round(given / a);
      return one({
        text: `Für ${t(a)} m² Estrich hast du ${t(given)} kg Trockenmörtel verbraucht. Wie viel Kilogramm brauchst du für ${t(b)} m²? Runde auf ganze Kilogramm.`,
        value,
        tol,
        wrong: [[Math.round(first * b), `Der Wert je Quadratmeter wurde zu früh gerundet. ${LATE}`, EARLY], [Math.round((given * a) / b), 'Mehr Fläche braucht mehr Mörtel.', grBug('inverse-proportion')]],
        hints: ['Wie viel geht auf einen Quadratmeter?', `${m(`\\frac{${z(given)}}{${z(a)}}\\cdot ${z(b)}`)}. Erst am Ende runden.`],
        way: `${m(`\\frac{${z(given)}}{${z(a)}}\\cdot ${z(b)}\\approx ${z(value)}`)} kg.`,
        help: 'triple',
        next: `Ein Sack hat 25 kg. Teil durch 25 und runde auf: Du brauchst ${Math.ceil(value / 25)} Säcke. Beim Einkaufen wird immer aufgerundet.`,
      });
    },
  },
  scientific: {
    shop(rng) {
      const [disk, film] = [rng.int(12, 78) / 10, rng.int(21, 86) / 10];
      const value = Math.floor((disk * 1000) / film);
      return one({
        text: `Eine Festplatte fasst ${m(`${z(disk)}\\cdot 10^{12}`)} Byte. Ein Film braucht ${m(`${z(film)}\\cdot 10^9`)} Byte. Wie viele ganze Filme passen darauf?`,
        value,
        wrong: [[value + 1, 'Der letzte Film passt nicht mehr ganz. Hier wird abgerundet.'], [Math.floor(disk / film * 10 ** 6) === value ? -1 : Math.floor((disk / film) * 1e6), 'Beim Teilen werden die Hochzahlen abgezogen: 12 minus 9.', grBug('power-ten-sign')], [Math.round((disk * 1000) / Math.round(film)), `Zu früh gerundet. ${LATE}`, EARLY]],
        hints: ['Die Zahlen vorn teilen, die Hochzahlen abziehen.', `${m(`\\frac{${z(disk)}}{${z(film)}}\\cdot 10^3`)}.`],
        way: `${m(`\\frac{${z(disk)}}{${z(film)}}\\cdot 10^3\\approx ${z(round((disk * 1000) / film, 2))}`)}, also ${m(z(value))} ganze Filme.`,
        help: 'stairs',
        next: 'Bei Stückzahlen zählt nur, was ganz passt. Deshalb rundest du hier ab, auch wenn hinter dem Komma eine 9 steht.',
      });
    },
  },
  'unit-convert': {
    shop(rng) {
      const [a, b, h] = [rng.int(310, 790) / 100, rng.int(240, 590) / 100, rng.int(38, 85)];
      const { value, tol } = rounded(a * b * h, 0);
      return one({
        text: `Ein Raum ist ${t(a)} m lang und ${t(b)} m breit. Der Estrich wird ${h} mm dick. Wie viele Liter Estrich sind das? Runde auf ganze Liter.`,
        value,
        tol,
        wrong: [[round(value / 100), 'Ein Kubikmeter hat 1 000 Liter, nicht 10.', grBug('unit-square')], [round(value / 10), 'Ein Kubikmeter hat 1 000 Liter, nicht 100.', grBug('unit-square')], [value * 1000, 'Die Dicke steht in Millimetern. Rechne sie erst in Meter um.', grBug('unit-direction')], [Math.round(Math.round(a) * Math.round(b) * h), `Die Maße wurden zu früh gerundet. ${LATE}`, EARLY]],
        hints: ['Rechne alles in Dezimeter um, denn 1 dm³ ist 1 Liter.', `${m(`${z(a * 10)}\\cdot ${z(b * 10)}\\cdot ${z(h / 100)}`)}.`],
        way: `${m(`${z(round(a * 10))}\\cdot ${z(round(b * 10))}\\cdot ${z(h / 100)}\\approx ${z(value)}`)} Liter.`,
        help: 'stairs',
        next: `Ein Liter Estrich wiegt rund 2 kg. Das sind hier etwa ${t(Math.round((value * 2) / 100) * 100)} kg, das muss die Decke tragen.`,
      });
    },
  },
  speed: {
    shop(rng) {
      const [km, h, min] = [rng.int(1850, 9650) / 100, rng.int(1, 4), rng.int(7, 56)];
      const { value, tol } = rounded(km / (h + min / 60), 1);
      return one({
        text: `Eine Radtour ist ${t(km)} km lang und dauert ${h} Stunden und ${min} Minuten. Wie schnell warst du im Schnitt (in km/h)? Runde auf eine Stelle hinter dem Komma.`,
        value,
        tol,
        wrong: [[round(km / (h + min / 100), 1), `${min} Minuten sind nicht 0,${String(min).padStart(2, '0')} Stunden. Teil sie durch 60.`, grBug('minutes-decimal')], [round(km * (h + min / 60), 1), 'Geschwindigkeit ist Weg geteilt durch Zeit.']],
        hints: ['Mach aus den Minuten erst Stunden mit Komma: durch 60.', `${m(`\\frac{${z(km)}}{${h}+\\frac{${min}}{60}}`)}.`],
        way: `${m(`\\frac{${z(km)}}{${h}+\\frac{${min}}{60}}\\approx ${z(value)}`)} km/h.`,
        help: 'stairs',
        noEstimate: true,
        next: 'Mit dem Schnitt planst du die nächste Tour: Strecke geteilt durch Geschwindigkeit ergibt die Fahrzeit.',
      });
    },
  },
  'times-eleven': {
    shop(rng) {
      const p = rng.int(11500, 489900) / 100;
      const { value, tol } = rounded(1.1 * p, 2);
      return one({
        text: `Der Einkaufspreis ist ${euro(p)}. Dazu kommen 10 % Aufschlag. Was ist der Verkaufspreis? Runde auf Cent.`,
        value,
        tol,
        wrong: [[cents(p / 10), 'Das ist nur der Aufschlag.'], [cents(p + 10), 'Prozente sind keine Euro.'], [cents(p * 0.9), 'Ein Aufschlag macht teurer.']],
        hints: ['Komma eine Stelle nach links, und das dazuzählen. Das ist dasselbe wie mal 1,1.', `${m(`${z(p)}+${z(round(p / 10, 3))}`)}.`],
        way: `${m(`1{,}1\\cdot ${z(p)}\\approx ${euros(value)}`)}, also ${m(z(value))} €.`,
        help: 'times-split',
        next: 'Ein Aufschlag von 10 % ist noch keine Gewinnspanne von 10 %. Vom Verkaufspreis aus gesehen sind es nur rund 9,1 %.',
      });
    },
  },
  'times-teens': {
    shop(rng) {
      const [a, b] = [rng.int(1120, 1980) / 100, rng.int(1120, 1980) / 100];
      const { value, tol } = rounded(a * b, 1);
      return one({
        text: `Eine Halle ist ${t(a)} m lang und ${t(b)} m breit. Wie groß ist die Bodenfläche (in m²)? Runde auf eine Stelle hinter dem Komma.`,
        value,
        tol,
        wrong: [[Math.round(a) * Math.round(b), `Beide Maße wurden zu früh gerundet. ${LATE}`, EARLY], [round(value / 10, 1), 'Das Komma sitzt falsch. Vergleich mit deinem Überschlag.', grBug('decimal-places')], [round(2 * (a + b), 1), 'Das ist der Umfang.']],
        hints: [`Überschlag: ${Math.round(a)} mal ${Math.round(b)}.`, `${m(`${z(a)}\\cdot ${z(b)}`)}.`],
        way: `${m(`${z(a)}\\cdot ${z(b)}\\approx ${z(value)}`)} m².`,
        help: 'times-split',
        next: `Für Bodenfarbe rechnest du ungefähr einen Liter auf 8 m². Hier wären das rund ${Math.ceil(value / 8)} Liter für einen Anstrich.`,
      });
    },
  },
  'mean-guess': {
    shop(rng) {
      const G = rng.int(18, 95) * 10;
      const xs = until(() => {
        const ys = Array.from({ length: 5 }, () => round(G + rng.int(-48, 48) / 10, 1));
        return new Set(ys).size === 5 ? ys : null;
      });
      const s = xs.reduce((a, b) => a + b, 0);
      const { value, tol } = rounded(s / 5, 2);
      const dev = round(s - 5 * G, 1);
      return one({
        text: `Fünf Wellen werden nachgemessen: ${xs.map(t).join(' mm, ').replace(/, ([^,]*,[^,]*)$/, ' und $1')} mm. Wie groß ist das Mittel (in mm)?`,
        value,
        tol,
        wrong: [[round(G + dev, 2), 'Teil die Summe der Abweichungen noch durch 5.'], [round(s, 2), 'Das ist die Summe. Teil sie noch durch 5.'], [round(G - dev / 5, 2), 'Die Abweichung hat das falsche Vorzeichen.']],
        hints: [`Nimm ${G} als Mitte und zähl nur die Abweichungen zusammen.`, `Die Abweichungen ergeben ${m(z(dev))}, verteilt auf 5.`],
        way: `${m(`${G}${dev < 0 ? '-' : '+'}${z(Math.abs(dev))}:5=${z(value)}`)} mm.`,
        help: 'mean',
        noEstimate: true,
        next: 'Das Mittel vergleichst du mit dem Maß auf der Zeichnung. Liegt es daneben, ist die Maschine verstellt. Streuen nur die Werte, ist sie ungenau.',
      });
    },
  },
  'unit-result': {
    shop(rng) {
      const [M, h, s] = [rng.int(240, 2400), rng.int(42, 285) / 10, rng.int(85, 480) / 10];
      const { value, tol } = rounded((M * 9.81 * h) / s, 0);
      const UNIT = grBug('unit-mismatch');
      return many({
        instruction: `Ein Kran hebt ${t(M)} kg in ${t(s)} s auf ${t(h)} m Höhe. Die Leistung ist ${m('P=\\frac{m\\cdot g\\cdot h}{t}')} mit ${m('g=9{,}81\\,\\frac{\\text{m}}{\\text{s}^2}')}. Ihre Einheit ist ${m('\\text{kg}\\cdot\\text{m}^a\\cdot\\text{s}^b')}. Bestimme die Hochzahlen und ${m('P')} in Watt, auf ganze Watt gerundet.`,
        find: [
          { name: 'a', value: 2, wrong: [[1, 'Meter steckt in g und in h, also zweimal.', UNIT]] },
          { name: 'b', value: -3, wrong: [[-2, 'Zu den zwei Sekunden aus g kommt noch die aus t.', UNIT], [3, 'Die Sekunden stehen unter dem Bruchstrich.', UNIT]] },
          { name: 'P', value, tolerance: tol, wrong: [[Math.round(M * 9.81 * h), 'Das ist die Energie. Teil noch durch die Zeit.', UNIT], [Math.round((M * h) / s), 'Die Fallbeschleunigung fehlt.', UNIT], [Math.round((M * 10 * h) / s), `g wurde zu früh auf 10 gerundet. ${LATE}`, EARLY]] },
        ],
        hints: ['Erst nur die Einheiten einsetzen: kg · m/s² · m geteilt durch s.', `${m(`P=\\frac{${z(M)}\\cdot 9{,}81\\cdot ${z(h)}}{${z(s)}}`)}.`],
        solution: `${m('a=2')}, ${m('b=-3')}, das ist ein Watt. ${m(`P\\approx ${z(value)}`)}.`,
        help: 'unit-cancel',
        next: 'Der Motor des Krans braucht mehr, denn Seil und Getriebe schlucken einen Teil. Bei 80 % Wirkungsgrad teilst du noch durch 0,8.',
      });
    },
  },
  'plausible-pick': {
    shop(rng) {
      const [v, km] = [rng.int(52, 98) / 10, rng.int(310, 1680)];
      const r = round((v * km) / 100, 1);
      const IMP = grBug('implausible');
      const why = `Auf 100 km sind es gut ${Math.floor(v)} Liter. ${t(km)} km sind rund ${Math.round(km / 100)}-mal so weit.`;
      return {
        ...choiceCore({
          instruction: `Ein Auto verbraucht ${t(v)} Liter auf 100 km. Du fährst ${t(km)} km.`,
          question: 'Überschlag genügt. Wie viele Liter brauchst du?',
          options: shuffle(rng, [
            { text: m(z(r)), correct: true, feedback: `Richtig. ${why}` },
            { text: m(z(round(r * 10, 1))), correct: false, feedback: 'Das wären viele Tankfüllungen. Zehnmal zu viel.', bug: IMP },
            { text: m(z(round(r / 10, 1))), correct: false, feedback: `Damit kämst du nicht einmal ${t(Math.ceil(km / 400) * 100)} km weit.`, bug: IMP },
            { text: m(z(round((km / v) * 1, 1))), correct: false, feedback: 'Hier wurde geteilt. Mehr Verbrauch muss aber mehr Liter ergeben.', bug: IMP },
          ]),
          explanation: why,
          next: 'Mal Literpreis, und du kennst die Spritkosten der Fahrt. Auch die kannst du mit runden Zahlen im Kopf prüfen.',
        }),
        help: 'plausible-gate',
      };
    },
  },
  'nines-check': {
    shop(rng) {
      const [n, p] = until(() => {
        const x = [rng.int(112, 894), rng.int(1215, 9685)] as const;
        return x[0] % 9 && x[1] % 9 ? x : null;
      });
      const wrong = rng.chance(0.5);
      const total = n * p + (wrong ? rng.pick([-1, 1]) * rng.pick([10, 100, 1000, 2000, 200]) : 0);
      const [L, R] = [(nine(n) * nine(p)) % 9, nine(total)];
      const shown = `${euros(total / 100).replace(/^(\d+)/, (w) => z(Number(w)))}`;
      return many({
        instruction: `Auf einer Rechnung stehen ${n} Lager zu je ${euro(p / 100)}, zusammen ${m(shown)} €. Prüf die Rechnung mit der Neunerprobe. Das Komma lässt du dabei weg. Welche Reste kommen links und beim Ergebnis heraus?`,
        find: [
          { name: '\\text{links}', value: L, wrong: [[nine(n) * nine(p), 'Bilde vom Produkt der Reste noch einmal die Quersumme.'], [(n + p) % 9, 'Hier wird malgenommen, also nimmst du auch die Reste mal.']] },
          { name: '\\text{Ergebnis}', value: R },
        ],
        hints: ['Die Quersumme braucht kein Komma.', `${n} hat Rest ${nine(n)}, der Preis hat Rest ${nine(p)}.`],
        solution: `Links ${m(String(L))}, beim Ergebnis ${m(String(R))}. ${wrong ? `Verschieden: Die Rechnung ist falsch. Richtig wären ${euro((n * p) / 100)}.` : 'Gleich: Die Rechnung besteht die Probe.'}`,
        help: 'nine-check',
        next: 'Besteht eine Rechnung die Probe nicht, ist sie sicher falsch. Besteht sie, kann nur noch ein Zahlendreher oder ein Fehler um 9 darin stecken.',
      });
    },
  },
};
