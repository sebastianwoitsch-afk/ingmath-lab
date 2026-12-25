"""Lieferung 1a (360 px): Einstieg über Tag 1, 2 und 5, zweiter Versuch, Rückblick, Fehlerheft, „Kann ich schon“. Bilder nach /tmp/entry."""
import asyncio, os
_c = open('/home/claude/ingmath-lab/qa/city3.py').read(); exec(_c[:_c.index('\nasync def main')])
OUT = '/tmp/entry'; os.makedirs(OUT, exist_ok=True)
SKILL = 'fr.fraction-multiply'
# Verstellbare Uhr: verschiebt Date um Tage aus window.name (überlebt das Neuladen)
CLOCK = '''(() => { const off = Number(window.name || 0) * 86400000; if (!off) return; const D = Date;
  class F extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + off); } static now() { return D.now() + off; } } window.Date = F; })()'''
ATT = '''async () => { const db = await new Promise(r => { const q = indexedDB.open('ingmath-lab'); q.onsuccess = () => r(q.result); });
  const a = await new Promise(r => { const q = db.transaction('attempts').objectStore('attempts').getAll(); q.onsuccess = () => r(q.result); }); db.close(); return a; }'''

async def ex(page): return await page.evaluate("JSON.parse(localStorage.getItem('ingmath.session.v1') || '{}')")
async def day(page, n): await page.evaluate(f"window.name = '{n}'"); await page.reload(); await page.wait_for_timeout(1300)
async def state(page, id=SKILL): return next((s['fsrs'] for s in (await page.evaluate(READ))['states'] if s['skillId'] == id), None)
async def write(page, latex):
    await page.locator('math-field').first.evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', latex)
    await key(page, 'Prüfen'); await page.wait_for_timeout(500)
async def intro(page):
    if await page.get_by_test_id('sheet-intro').count(): await page.get_by_role('button', name='Kenne ich schon – zur Aufgabe').click(); await page.wait_for_timeout(400)
async def clear_between(page):
    """Gesetzeskarten und Fehler-Check wegklicken, ohne eine Aufgabe zu lösen."""
    for _ in range(4):
        head = (await page.locator('header .text-sm').first.inner_text()) if await page.locator('header .text-sm').count() else ''
        if head.startswith(('Gesetzeskarte', 'Fehler-Check', 'Mini-Lektion')): await advance(page)
        else: return
async def right(page):
    await clear_between(page); await intro(page); e = (await ex(page))['exercise']
    if e['mode'] == 'gap-fill':
        for g in e['gaps']: await write(page, e['lines'][g]['latex'])
    else: await write(page, e['reference'][-1]['term']['latex'])
    ok = await page.get_by_role('button', name='Weiter', exact=True).count() == 1
    await page.get_by_role('button', name='Weiter', exact=True).last.click(); await page.wait_for_timeout(700); return ok
async def wrong(page):
    """Eine falsche Zeile, dann Lösung zeigen."""
    await clear_between(page); await intro(page); e = (await ex(page))['exercise']
    await write(page, r'\frac{7}{1000}')
    if e['mode'] == 'gap-fill': await page.get_by_role('button', name='Zeile zeigen').click() if await page.get_by_role('button', name='Zeile zeigen').count() else await advance(page); await page.wait_for_timeout(300)
    else: await page.get_by_role('button', name='Lösung zeigen').click(); await page.wait_for_timeout(400)
    w = page.get_by_role('button', name='Weiter', exact=True)
    if await w.count(): await w.last.click(); await page.wait_for_timeout(700)
async def head(page, *words): t = await page.locator('header').first.inner_text(); return all(w in t for w in words)
async def leave(page): await page.get_by_role('button', name='Zurück', exact=True).click(); await page.wait_for_timeout(500)
async def tab(page, name): await page.locator('nav button', has_text=name).click(); await page.wait_for_timeout(500)

async def main():
    async with async_playwright() as p:
        for theme in ('dark', 'light'):
            b, page = await new(p, theme); await page.context.add_init_script(CLOCK)
            await shot(page, f'{theme}-01-start'); await width_ok(page, 'Start'); check(await page.get_by_test_id('check-skill').count() >= 1, 'Vorschlag bietet „Kann ich schon“')
            await fresh(page, settings={'accepted': [SKILL], 'bugCheck': False}); btn = page.get_by_test_id('start-session')
            check('3 Aufgaben' in await btn.inner_text(), 'Tag 1: drei Aufgaben', await btn.inner_text()); await btn.click(); await page.wait_for_timeout(600); await intro(page)
            s = await ex(page); check([i['mode'] for i in s['items']] == ['gap-fill', 'scratchpad', 'scratchpad'], 'erst Lückentext, dann selbst', [i['mode'] for i in s['items']])
            check('Einstieg 1 von 3' in await page.locator('header').first.inner_text(), 'Kopfzeile nennt den Termin'); await shot(page, f'{theme}-02-aufgabe')
            check(await right(page), 'Aufgabe 1 richtig'); await wrong(page); s = await ex(page); check(len(s['items']) == 4 and s['items'][-1]['reason'] == 'retry', 'zweiter Versuch angehängt', [i['reason'] for i in s['items']])
            check(await right(page), 'Aufgabe 3 richtig'); await shot(page, f'{theme}-03-zweiter-versuch'); check('zweiter Versuch' in await page.locator('header').first.inner_text(), 'Kopfzeile: zweiter Versuch')
            check(await right(page), 'zweiter Versuch richtig'); r = page.get_by_test_id('review-list'); check(await r.count() == 1, 'Rückblick da'); check('2. Versuch' in await r.inner_text(), 'als geschafft markiert')
            await shot(page, f'{theme}-04-rueckblick'); await width_ok(page, 'Rückblick')
            f = await state(page); check(f['entry']['step'] == 1, 'Termin 1 geschafft', f['entry']); a = await page.evaluate(ATT); m = [x['miss'] for x in a if x.get('miss')]; check(len(m) == 1 and m[0]['kind'] == 'line' and m[0].get('right'), 'Nacharbeit gespeichert', m[0] if m else '')
            await leave(page); t = await page.get_by_test_id('entry-card').inner_text(); check('Termin 2 von 3: morgen' in t, 'Karte „Im Einstieg“', t.replace('\n', ' ')); check(await btn.is_disabled(), 'heute nichts mehr offen'); await shot(page, f'{theme}-05-fertig'); await width_ok(page, 'Startseite')
            await tab(page, 'Dashboard'); check(await page.get_by_test_id('mistake-book').count() == 0, 'Fehlerheft leer nach geschafftem zweiten Versuch')
            # Tag 2: beide falsch -> Fehlerheft, Termin wiederholt sich
            await day(page, 1); check('2 Aufgaben' in await btn.inner_text(), 'Tag 2: zwei Aufgaben'); await btn.click(); await page.wait_for_timeout(600); check(await head(page, 'Einstieg 2 von 3', 'Stufe 2'), 'Stufe 2')
            for _ in range(4): await wrong(page)
            r = page.get_by_test_id('review-list'); top = await r.locator(':scope > div > details').count(); check(top == 4, 'vier Einträge im Rückblick', top); await r.locator('summary').first.click(); await page.wait_for_timeout(300); await shot(page, f'{theme}-06-rueckblick-offen'); await width_ok(page, 'Rückblick offen')
            await r.get_by_test_id('miss-practice').first.click(); await page.wait_for_timeout(700); check(await page.locator('math-field').count() == 1, 'ähnliche Aufgabe startet direkt'); await wrong(page); await wrong(page); await leave(page)
            f = await state(page); check(f['entry']['step'] == 1 and f['entry']['streak'] == 0, 'Termin 2 offen geblieben', f['entry'])
            await tab(page, 'Dashboard'); book = page.get_by_test_id('mistake-book'); await book.scroll_into_view_if_needed(); n = await book.locator(':scope > details').count(); check(n == 1 and '6×' in await book.inner_text(), 'Fehlerheft: ein Eintrag je Aufgabentyp, 6×', (await book.inner_text()).replace('\n', ' '))
            await book.locator('summary').first.click(); await page.wait_for_timeout(300); await book.get_by_test_id('miss-card').scroll_into_view_if_needed(); await shot(page, f'{theme}-07-fehlerheft'); await width_ok(page, 'Fehlerheft')
            await book.get_by_test_id('miss-practice').click(); await page.wait_for_timeout(700); check(await right(page), 'aus dem Fehlerheft geübt'); await leave(page); await tab(page, 'Dashboard'); check(await page.get_by_test_id('mistake-book').count() == 0, 'Eintrag verschwunden')
            # Tag 3 (Termin 2 nachgeholt), Tag 6 (Termin 3)
            await day(page, 2); check('2 Aufgaben' in await btn.inner_text(), 'Tag 3: Termin 2 noch einmal'); await btn.click(); await page.wait_for_timeout(600); await right(page); await right(page); await leave(page); check('in 3 Tagen' in await page.get_by_test_id('entry-card').inner_text(), 'Termin 3 in 3 Tagen')
            await day(page, 5); await btn.click(); await page.wait_for_timeout(600); check(await head(page, 'Einstieg 3 von 3', 'Stufe 3'), 'Stufe 3'); await right(page); await right(page); await leave(page)
            f = await state(page); check('entry' not in f and f['phase'] == 'review' and f['level'] in (3, 4), 'Einstieg beendet', f); check(await page.get_by_test_id('entry-card').count() == 0, 'Karte weg'); check('6 Aufgaben' in await btn.inner_text(), 'Tagesplan füllt wieder auf 6')
            # Kann ich schon: bestanden und nicht bestanden
            await page.evaluate("async () => { indexedDB.deleteDatabase('ingmath-lab'); }"); await fresh_check(page, theme)
            check(not page.errs, 'keine Fehlermeldung', page.errs[:2]); await b.close()
    print('ALLES OK' if not bad else f'{len(bad)} FEHLER: {bad}')

async def fresh_check(page, theme):
    c = page.locator('[data-suggest="fr.fraction-reduce"]')
    await page.evaluate("localStorage.clear(); window.name = ''"); await page.reload(); await page.wait_for_timeout(1300); await fresh(page, settings={'onboardedAt': 1, 'theme': theme, 'bugCheck': False})
    await c.get_by_test_id('check-skill').click(); await page.wait_for_timeout(600); await intro(page); check('Kann ich schon?' in await page.locator('header').first.inner_text(), 'Prüfung gestartet', await page.locator('header').first.inner_text())
    await right(page); await wrong(page); t = await page.get_by_test_id('check-result').inner_text(); check('Noch nicht ganz' in t, 'nicht bestanden', t); check(await page.get_by_test_id('accept-card').count() == 1, 'Aufnehmen bleibt möglich'); await shot(page, f'{theme}-08-nicht-ganz'); await width_ok(page, 'nicht bestanden'); await leave(page)
    check(await state(page, 'fr.fraction-reduce') is None, 'nichts gespeichert')
    await c.get_by_test_id('check-skill').click(); await page.wait_for_timeout(600); await intro(page); await right(page); await right(page); t = await page.get_by_test_id('check-result').inner_text(); check('Sitzt' in t, 'bestanden', t); await shot(page, f'{theme}-09-sitzt'); await leave(page)
    f = await state(page, 'fr.fraction-reduce'); st = (await page.evaluate(READ))['settings']; check(f and f['phase'] == 'review' and 'entry' not in f and 'fr.fraction-reduce' in st['accepted'], 'aufgenommen ohne Einstieg', f)
if __name__ == '__main__': asyncio.run(main())
