"""Rechenstadt (360 px): Gründung mit und ohne Lernstand, Karte, Viertel, Haus, Rathaus, Aufträge, Schnuppern,
Einsammeln, Ausbau, Bauauftrag bis zur Abnahme, Prüfung, Aufnahme von Hand. Bilder nach /tmp/city."""
import asyncio, json, os, sys, random
from playwright.async_api import async_playwright
URL = 'file:///home/claude/ingmath-lab/dist-single/index.html'
OUT = '/tmp/city'; os.makedirs(OUT, exist_ok=True)
_src = open('/home/claude/qa/phase8a.py').read(); exec(_src[:_src.index('async def main')])
_sw = open('/home/claude/qa/sweep_skills.py').read(); exec(_sw[_sw.index('\nasync def has_keypad'):_sw.index('\nasync def main')])
URL = 'file:///home/claude/ingmath-lab/dist-single/index.html'; OUT = '/tmp/city'
SEED = '''async ([rows, extra]) => {
  const db = await new Promise((r, j) => { const q = indexedDB.open('ingmath-lab'); q.onsuccess = () => r(q.result); q.onerror = j; });
  const tx = db.transaction(['skillStates', 'settings', 'city'], 'readwrite');
  for (const r of rows) tx.objectStore('skillStates').put(r);
  const st = tx.objectStore('settings');
  const cur = await new Promise(r => { const q = st.get('settings'); q.onsuccess = () => r(q.result); });
  if (extra.settings) st.put({ key: 'settings', value: { ...(cur?.value ?? {}), ...extra.settings } });
  if (extra.city) { const cs = tx.objectStore('city'); const c = await new Promise(r => { const q = cs.get('city'); q.onsuccess = () => r(q.result); }); cs.put({ ...c, ...extra.city }); }
  await new Promise(r => { tx.oncomplete = r; });
  db.close();
}'''
READ = '''async () => { const db = await new Promise(r => { const q = indexedDB.open('ingmath-lab'); q.onsuccess = () => r(q.result); });
  const get = (t) => new Promise(r => { const q = db.transaction(t).objectStore(t).getAll(); q.onsuccess = () => r(q.result); });
  const o = { city: (await get('city'))[0], states: await get('skillStates'), settings: (await get('settings'))[0]?.value, attempts: (await get('attempts')).length }; db.close(); return o; }'''
bad = []
def check(ok, what, detail=''):
    print(('OK   ' if ok else 'FEHL ') + what, str(detail)[:200], flush=True)
    if not ok: bad.append(what)

async def new(p, theme='dark', w=360):
    b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = await b.new_context(viewport={'width': w, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
    page = await ctx.new_page(); page.errs = []
    page.on('pageerror', lambda e: page.errs.append(f'PAGEERROR {e}'))
    page.on('console', lambda m: page.errs.append(m.text[:200]) if m.type == 'error' and 'relative paths' not in m.text and not m.text.startswith('[    at') else None)
    await page.goto(URL); await page.wait_for_timeout(1200)
    await page.evaluate(SEED, [[], {'settings': {'onboardedAt': 1, 'theme': theme}}])
    await page.reload(); await page.wait_for_timeout(1200)
    return b, page

async def stadt(page): await page.locator('nav button', has_text='Stadt').click(); await page.wait_for_timeout(500)
async def shot(page, n, full=False): await page.screenshot(path=f'{OUT}/{n}.png')
async def scenes(page):
    n = 0
    while await page.get_by_test_id('scene').count() and n < 40:
        await page.get_by_test_id('scene').locator('button').last.click(); await page.wait_for_timeout(250); n += 1
async def width_ok(page, what):
    sw = await page.evaluate('document.documentElement.scrollWidth'); iw = await page.evaluate('innerWidth')
    check(sw <= iw, f'Breite {what}', f'{sw}/{iw}')

DAY = 86400000
def row(id, s, due, now): return {'skillId': id, 'fsrs': {'phase': 'review', 'stability': s, 'difficulty': 5, 'due': due, 'lastReview': now - DAY * 3, 'reps': 3, 'lapses': 0, 'learningStep': 0}, 'unlockedAt': now, 'updatedAt': now}

async def play(page, want=3):
    """Löst (oder überspringt) die Aufgaben der Etappe; liefert die Schritte."""
    kinds = []
    for _ in range(14):
        if await page.get_by_test_id('job-result').count(): break
        if not await page.locator('button[aria-label="Sitzung beenden"]').count(): break
        kinds.append(await advance(page))
        await page.wait_for_timeout(200)
    return kinds

exec(''.join(open('/home/claude/ingmath-lab/qa/phase7b.py').read().partition('async def skip_item')[1:]).split('\n\n\n')[0])

async def solve(page):
    """Löst eine Schmierblatt-Aufgabe richtig mit der letzten Zeile des Referenzwegs."""
    ex = await page.evaluate("JSON.parse(localStorage.getItem('ingmath.session.v1')||'{}').exercise")
    if not ex or ex.get('mode') not in ('scratchpad', 'target-challenge'): return False
    g = ex.get('guide')
    if g:
        b = page.get_by_role('button', name='Kenne ich schon – zur Aufgabe')
        if await b.count(): await b.click(); await page.wait_for_timeout(250)
        async def pick(task):
            k = next(i for i, o in enumerate(task['options']) if o['correct'])
            await page.locator('[data-testid=choice-step] [role=listitem]').nth(k).click(); await page.wait_for_timeout(420)
            await page.locator('[data-testid=choice-step] [data-swipe=next]').click(); await page.wait_for_timeout(350)
        await pick(g['before'])
        for l in (ex['start']['latex'].split('\\land ') if g.get('setup') else []):
            await set_field(page, l); await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(350)
        rows = [c['answerLatex'] for r in (ex.get('table') or {}).get('cells', []) for c in r if 'answerLatex' in c] or [ex['reference'][-1]['term']['latex']]
        for l in rows:
            await set_field(page, l); await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(500)
        if ex.get('askSolutionSet') and not await page.locator('[data-swipe=next]').count(): return False
        await page.locator('[data-swipe=next]').last.click(); await page.wait_for_timeout(350)
        if g.get('after'): await pick(g['after'])
        await page.wait_for_timeout(300)
        return True
    if ex.get('table') or ex.get('choice'):
        b = page.get_by_role('button', name='Kenne ich schon – zur Aufgabe')
        if await b.count(): await b.click(); await page.wait_for_timeout(250)
        for c in [c for r in (ex.get('table') or {}).get('cells', []) for c in r if 'answerLatex' in c]:
            await page.locator('math-field').first.evaluate('(f, v) => { f.value = v; f.dispatchEvent(new Event("input", { bubbles: true })); }', c['answerLatex'])
            await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(200)
        if ex.get('choice'):
            k = next(i for i, o in enumerate(ex['choice']['options']) if o['correct'])
            await page.locator('[aria-label="Antwortmöglichkeiten"] button').nth(k).click(); await page.wait_for_timeout(300)
        if not await weiter(page): return False
        await page.get_by_role('button', name='Weiter', exact=True).last.click(); await page.wait_for_timeout(600)
        return True
    if not ex.get('reference'): return False
    for s in ex['reference'][-1:]:
        await set_field(page, s['term']['latex'])
        await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(700)
        wq = page.locator('div.anim-pop:has-text("Warum durftest") .grid button:enabled')
        if await wq.count(): await wq.first.click(); await page.wait_for_timeout(250)
    if not await weiter(page): return False
    await page.get_by_role('button', name='Weiter', exact=True).last.click(); await page.wait_for_timeout(600)
    return True

async def main():
    async with async_playwright() as p:
        now = await_now = int(__import__('time').time() * 1000)
        # ── 1 Neuling: Vorschläge, nichts von allein ─────────────────────────
        b, page = await new(p)
        check(await page.get_by_test_id('suggest').count() == 1, 'Vorschläge auf der Startseite')
        check(await page.get_by_role('button', name='Sitzung starten', exact=False).is_disabled(), 'ohne aufgenommene Skills keine Sitzung')
        await shot(page, '01-start')
        # Vorschlag nur ausprobieren: nichts wird gespeichert
        await page.locator('[data-suggest] button').first.click(); await page.wait_for_timeout(900)
        for _ in range(8):
            if await page.get_by_test_id('accept-card').count(): break
            k = await advance(page)
        check(await page.get_by_test_id('accept-card').count() == 1, 'nach dem Ausprobieren fragt die App')
        await shot(page, '02-aufnehmen')
        d = await page.evaluate(READ)
        check(not d['states'] and d['attempts'] == 0, 'Ausprobieren hat keinen Lernstand erzeugt', len(d['states']))
        await page.get_by_role('button', name='Aufnehmen', exact=True).click(); await page.wait_for_timeout(300)
        await page.get_by_role('button', name='Zurück', exact=True).click(); await page.wait_for_timeout(400)
        start = page.get_by_role('button', name='Sitzung starten', exact=False)
        check(await start.is_enabled(), 'nach dem Aufnehmen gibt es eine Sitzung')
        await stadt(page); await shot(page, '03-gruendung'); await width_ok(page, 'Gründung')
        await page.get_by_role('button', name='Stadt gründen').click(); await page.wait_for_timeout(600)
        check(await page.get_by_test_id('scene').count() == 1, 'Einführungsszene'); await shot(page, '04-szene'); await scenes(page)
        await shot(page, '05-karte-neu'); await width_ok(page, 'Karte')
        d = await page.evaluate(READ); check(d['city']['coins'] == 100 and not d['city']['houses'], 'neue Stadt: 100 Münzen, kein Haus', d['city']['coins'])
        acc = d['settings']['accepted'][0]
        # aufgenommener Skill: erste Übung, dann Hütte bauen
        await page.locator('[data-district="%s"]' % acc.split('.')[0]).click(); await page.wait_for_timeout(500)
        await shot(page, '06-viertel-neu'); await width_ok(page, 'Viertel')
        await page.locator(f'[data-house="{acc}"]').click(); await page.wait_for_timeout(400); await shot(page, '07-bauplatz')
        check(await page.get_by_test_id('build').count() == 0, 'vor der ersten Übung kein Hausbau')
        await page.get_by_test_id('small-job').click(); await page.wait_for_timeout(900); await shot(page, '08-kleinauftrag')
        ok = 0
        for _ in range(8):
            if await page.get_by_test_id('job-result').count(): break
            if await solve(page): ok += 1
            else: await advance(page)
        await shot(page, '09-ergebnis'); check(await page.get_by_test_id('job-result').count() == 1, 'Kleinauftrag endet mit Ergebnis', ok)
        d = await page.evaluate(READ); check(len(d['states']) == 1 and d['city']['coins'] > 200, 'Lernstand, Lohn und Meilenstein (100)', d['city']['coins'])
        await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500)
        check(await page.get_by_test_id('district').count() == 1, 'zurück im selben Viertel')
        await page.locator(f'[data-house="{acc}"]').click(); await page.wait_for_timeout(300); await page.get_by_test_id('build').click(); await page.wait_for_timeout(400)
        await shot(page, '10-huette'); d2 = await page.evaluate(READ)
        check(d2['city']['houses'].get(acc, {}).get('level') == 1 and d2['city']['coins'] == d['city']['coins'] - 50, 'Hütte gebaut, 50 Münzen weg', d2['city']['coins'])
        # Schnuppern in der Stadt
        await page.go_back(); await page.wait_for_timeout(400)
        free = await page.locator('[data-kind="empty"]').first.get_attribute('data-house')
        await page.locator(f'[data-house="{free}"]').click(); await page.wait_for_timeout(300); await shot(page, '11-frei')
        await page.get_by_test_id('trial').click(); await page.wait_for_timeout(900)
        await play(page); await shot(page, '12-schnuppern')
        d3 = await page.evaluate(READ)
        check(len(d3['states']) == 1 and free in d3['city']['tents'] and free not in d3['settings'].get('accepted', []), 'Schnuppern: Zelt, kein Lernstand, nicht aufgenommen')
        await page.get_by_role('button', name='Noch nicht').click(); await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(600)
        await scenes(page)
        check(await page.locator(f'[data-house="{free}"]').get_attribute('data-kind') == 'tent', 'Zelt steht'); await shot(page, '13-zelt')
        # Mitten in der Etappe raus und fortsetzen
        await page.locator(f'[data-house="{acc}"]').click(); await page.wait_for_timeout(300); await page.get_by_test_id('small-job').click(); await page.wait_for_timeout(900)
        await advance(page); await page.get_by_role('button', name='Sitzung beenden').click(); await page.wait_for_timeout(300); await page.get_by_role('button', name='Beenden', exact=True).click(); await page.wait_for_timeout(400)
        await page.reload(); await page.wait_for_timeout(1200); await stadt(page)
        check(await page.get_by_text('Angefangene Etappe').count() == 1, 'Etappe lässt sich fortsetzen'); await page.get_by_role('button', name='Fortsetzen').click(); await page.wait_for_timeout(600)
        await play(page); check(await page.get_by_test_id('job-result').count() == 1, 'fortgesetzte Etappe endet richtig')
        check(not page.errs, 'keine Fehler in der Konsole (Neuling)', page.errs[:3]); await b.close()

        # ── 2 Fortgeschritten: Startstadt, Nebel, Bauauftrag, Prüfung ─────────
        for theme in ('dark', 'light'):
            b, page = await new(p, theme)
            ids = await page.evaluate("[...document.querySelectorAll('[data-skill]')].map(x => x.dataset.skill)")
            random.seed(4)
            learned = [i for i in ids if i.startswith(('pr.', 'fr.', 'eq.', 'ns.'))][:34] + [i for i in ids if i.startswith('st.')][:9] + [i for i in ids if i.startswith('fn.')][:6]
            rows = [row(i, random.choice([2, 5, 12, 20, 45]), now + DAY * random.choice([-3, -1, 0.001, 2, 5, 9, 20]) , now) for i in learned]
            await page.evaluate(SEED, [rows, {}]); await page.reload(); await page.wait_for_timeout(1300)
            await stadt(page); await shot(page, f'20-gruendung-{theme}'); await page.get_by_role('button', name='Stadt gründen').click(); await page.wait_for_timeout(500); await scenes(page)
            await shot(page, f'21-karte-{theme}')
            d = await page.evaluate(READ); check(len(d['city']['houses']) == len(learned), 'Startstadt aus dem Lernstand', len(d['city']['houses']))
            await page.evaluate("document.querySelector('main').scrollTo(0, 420)"); await page.wait_for_timeout(200); await shot(page, f'22-auftraege-{theme}'); await page.evaluate("document.querySelector('main').scrollTo(0, 0)")
            for dist in ('pr', 'st'):
                await page.locator(f'[data-district="{dist}"]').click(); await page.wait_for_timeout(400); await shot(page, f'23-{dist}-{theme}'); await width_ok(page, dist)
                h = page.locator('[data-kind="house"]').nth(2); await h.click(); await page.wait_for_timeout(300); await shot(page, f'24-haus-{dist}-{theme}')
                await page.go_back(); await page.wait_for_timeout(300); await page.go_back(); await page.wait_for_timeout(300)
            await page.get_by_test_id('town-hall').click(); await page.wait_for_timeout(400); await shot(page, f'25-rathaus-{theme}'); await width_ok(page, 'Rathaus')
            if theme == 'light':
                check(not page.errs, 'keine Fehler (hell)', page.errs[:3]); await b.close(); continue
            # Prüfung: alle Zeitalter mit Reihenfolge, Aufgaben richtig lösen
            passed = 0
            for tries in range(9):
                if not await page.get_by_test_id('exam').count(): break
                await page.get_by_test_id('exam').click(); await page.wait_for_timeout(900)
                if tries == 0:
                    await shot(page, '26-pruefung')
                    await page.locator('button[aria-label="Hinweis"]').last.dispatch_event('pointerdown') if await page.locator('button[aria-label="Hinweis"]').count() else None
                    await page.wait_for_timeout(200)
                    check(await page.get_by_role('button', name='Lösung zeigen').count() == 0, 'Prüfung: kein „Lösung zeigen“')
                right = 0
                for _ in range(8):
                    if await page.get_by_test_id('job-result').count(): break
                    if await solve(page): right += 1; continue
                    for nm in ('Aufgeben',):
                        g = page.get_by_role('button', name=nm)
                        if await g.count(): await g.first.click(); await page.wait_for_timeout(300)
                    if await weiter(page): await page.get_by_role('button', name='Weiter', exact=True).last.click(); await page.wait_for_timeout(500)
                    else: await try_options(page); (await weiter(page)) and await page.get_by_role('button', name='Weiter', exact=True).last.click(); await page.wait_for_timeout(500)
                txt = await page.get_by_test_id('job-result').inner_text(); print('    Etappe', tries, right, txt.replace('\n', ' | ')[:150])
                await shot(page, f'27-pruefung-{tries}')
                await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(500)
                d = await page.evaluate(READ)
                if d['city']['age'] >= 1: break
                await page.get_by_test_id('town-hall').click(); await page.wait_for_timeout(300)
            check(d['city']['age'] >= 1, 'Zeitalter erreicht', (d['city']['age'], d['city'].get('exam')))
            if d['city']['age'] >= 1: check(await page.get_by_test_id('scene').count() == 1, 'Szene zum Zeitalter'); await scenes(page)
            await shot(page, '28-griechenland')
            # Bauauftrag annehmen und erste Etappe
            await page.get_by_test_id('take').first.click(); await page.wait_for_timeout(300)
            await page.get_by_test_id('stage').first.scroll_into_view_if_needed(); await shot(page, '29-auftrag'); await page.get_by_test_id('stage').first.click(); await page.wait_for_timeout(800)
            await play(page); await shot(page, '30-etappe'); d = await page.evaluate(READ)
            check(d['city']['orders'][0]['done'] == 1, 'Bauauftrag: erste Etappe gezählt', d['city']['orders'][0]['done'])
            await page.get_by_role('button', name='Zurück in die Stadt').click(); await page.wait_for_timeout(400); await scenes(page)
            # Einsammeln nach 30 Stunden
            c = d['city']; await page.evaluate(SEED, [[], {'city': {'accruedAt': now - 30 * 3600000, 'collectedAt': now - 30 * 3600000}}]); await page.reload(); await page.wait_for_timeout(1200); await stadt(page)
            before = (await page.evaluate(READ))['city']['coins']; await page.get_by_test_id('collect').click(); await page.wait_for_timeout(500); await shot(page, '31-einsammeln')
            after = (await page.evaluate(READ))['city']; check(after['coins'] > before + 30 * 25 and after['pending'] < 1, 'Einsammeln', (before, after['coins']))
            # Herausnehmen: Haus ruht
            await page.locator('[data-district="pr"]').click(); await page.wait_for_timeout(300); hid = learned[0]
            await page.locator(f'[data-house="{hid}"]').click(); await page.wait_for_timeout(300); await page.get_by_test_id('leave').click(); await page.wait_for_timeout(200); await page.get_by_role('button', name='Herausnehmen').last.click(); await page.wait_for_timeout(400)
            await shot(page, '32-ruht'); await page.go_back(); await page.wait_for_timeout(300)
            check(await page.locator(f'[data-house="{hid}"]').get_attribute('data-kind') == 'resting', 'herausgenommener Skill: Haus ruht'); await shot(page, '33-ruht-viertel')
            d = await page.evaluate(READ); check(any(s['skillId'] == hid for s in d['states']), 'Lernstand bleibt erhalten')
            await page.locator(f'[data-house="{hid}"]').click(); await page.wait_for_timeout(300); await page.get_by_test_id('accept').click(); await page.wait_for_timeout(400); await page.go_back(); await page.wait_for_timeout(300)
            check(await page.locator(f'[data-house="{hid}"]').get_attribute('data-kind') == 'house', 'wieder aufgenommen: gleiche Stufe')
            # alle Zeitalter ansehen
            for a in range(1, 6):
                await page.evaluate(SEED, [[], {'city': {'age': a, 'seen': ['intro', 'fog', 'tent', 'creatures', 'site', 'archive'] + [f'age-{k}' for k in range(1, 6)]}}]); await page.reload(); await page.wait_for_timeout(1000); await stadt(page); await shot(page, f'4{a}-zeitalter')
                await page.locator('[data-district="fr"]').click(); await page.wait_for_timeout(300); await shot(page, f'5{a}-viertel')
            check(not page.errs, 'keine Fehler in der Konsole', page.errs[:3]); await b.close()
        print('\nERGEBNIS:', 'alles OK' if not bad else f'{len(bad)} Fehler: {bad}'); sys.exit(1 if bad else 0)
asyncio.run(main())
