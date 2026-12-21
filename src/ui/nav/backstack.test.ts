import { describe, expect, it } from 'vitest';
import { createBackStack } from './backstack';

/** Browser-Verlauf zum Nachspielen: go() löst (wie echt) genau ein popstate aus. */
function fakeHistory() {
  let len = 1;
  let pop: () => void = () => undefined;
  return {
    h: {
      pushState: () => void (len += 1),
      go: (d: number) => {
        len += d;
        pop();
      },
    },
    listen: (fn: () => void) => {
      pop = fn;
      return () => undefined;
    },
    userBack() {
      len -= 1;
      pop();
    },
    get length() {
      return len;
    },
  };
}

describe('Zurück-Geste', () => {
  it('schließt die oberste Ebene statt die Seite', () => {
    const f = fakeHistory();
    const s = createBackStack(f.h, f.listen);
    const closed: string[] = [];
    s.push({ close: () => closed.push('session') });
    s.push({ close: () => closed.push('karte') });
    f.userBack();
    expect(closed).toEqual(['karte']);
    f.userBack();
    expect(closed).toEqual(['karte', 'session']);
    expect(s.depth()).toBe(0);
  });

  it('laufende Sitzung: Rückfrage statt Schließen, Verlaufseintrag bleibt', () => {
    const f = fakeHistory();
    const s = createBackStack(f.h, f.listen);
    let closed = false;
    s.push({ close: () => (closed = true), intercept: () => true });
    const before = f.length;
    f.userBack();
    expect(closed).toBe(false);
    expect(f.length).toBe(before);
    expect(s.depth()).toBe(1);
  });

  it('über die Oberfläche geschlossen: Eintrag still entfernen, kein Doppel-Schließen', () => {
    const f = fakeHistory();
    const s = createBackStack(f.h, f.listen);
    const closed: string[] = [];
    const a = s.push({ close: () => closed.push('a') });
    s.push({ close: () => closed.push('b') });
    s.dismiss(a); // Sitzung per ✕ beendet, Karte darüber verschwindet mit
    expect(closed).toEqual([]);
    expect(s.depth()).toBe(0);
    expect(f.length).toBe(1);
  });

  it('Blatt schließt und Eintrag öffnet im selben Moment: go() wirkt später, nichts springt aus der App', () => {
    // echtes Verhalten: go() ist asynchron, pushState sofort
    let pos = 0;
    let entries = 1;
    let pop: () => void = () => undefined;
    const queue: (() => void)[] = [];
    const h = {
      pushState: () => {
        pos += 1;
        entries = pos + 1;
      },
      go: (d: number) =>
        void queue.push(() => {
          pos += d;
          pop();
        }),
    };
    const s = createBackStack(h, (fn) => {
      pop = fn;
      return () => undefined;
    });
    const closed: string[] = [];
    s.push({ close: () => closed.push('session') });
    const sheet = s.push({ close: () => closed.push('sheet') });
    s.dismiss(sheet); // Blatt über die Oberfläche geschlossen …
    s.push({ close: () => closed.push('entry') }); // … und sofort der Eintrag geöffnet
    queue.splice(0).forEach((f) => f());
    expect(pos).toBe(2); // Sitzung + Eintrag
    expect(entries).toBe(3);
    // Nutzer drückt zweimal Zurück: erst Eintrag, dann Sitzung – die App bleibt offen
    pos -= 1;
    pop();
    pos -= 1;
    pop();
    expect(closed).toEqual(['entry', 'session']);
    expect(pos).toBe(0);
  });
});
