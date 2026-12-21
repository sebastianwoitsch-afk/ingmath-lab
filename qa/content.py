"""Lerninhalte selbst auswählen – 360 px."""
import asyncio, json, sys
sys.path.insert(0, '/home/claude/qa')
from playwright.async_api import async_playwright
_src = open('/home/claude/qa/phase8a.py').read()
exec(_src[:_src.index('async def main')])

IDB = """(fn) => new Promise((res, rej) => {
  const r = indexedDB.open('ingmath-lab');
  r.onsuccess = () => {
    const db = r.result;
    const t = db.transaction(['settings', 'skillStates', 'attempts', 'bugEvents'], 'readwrite');
    const out = {};
    const s = t.objectStore('settings').get('settings');
    s.onsuccess = () => {
      out.settings = s.result ? s.result.value : null;
      if (fn === 'drop3' && out.settings) {
        out.settings.knownSkills = out.settings.knownSkills.filter(id => !['eq.newton','eq.poly-division','pr.log-definition'].includes(id));
        t.objectStore('settings').put({ key: 'settings', value: out.settings });
      }
    };
    const c1 = t.objectStore('skillStates').count(); c1.onsuccess = () => out.skillStates = c1.result;
    const c2 = t.objectStore('attempts').count(); c2.onsuccess = () => out.attempts = c2.result;
    const c3 = t.objectStore('bugEvents').count(); c3.onsuccess = () => out.bugEvents = c3.result;
    t.oncomplete = () => res(out);
    t.onerror = () => rej(t.error);
  };
  r.onerror = () => rej(r.error);
})"""


async def db(page, fn=''):
    return await page.evaluate(IDB, fn)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(f'PAGEERROR: {e}'))
        page.on('console', lambda m: errors.append(f'{m.type}: {m.text[:300]}') if m.type == 'error' and 'relative paths' not in m.text and not m.text.startswith('[    at') else None)
        await page.goto(URL)
        await page.wait_for_timeout(1300)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click()
            await page.wait_for_timeout(400)

        d = await db(page)
        print('1 Erststart: known', len(d['settings']['knownSkills']), 'status', d['settings'].get('skillStatus'), 'new', d['settings'].get('newSkills'))

        # Einstellungen: Eintrag statt „Nur Abiturstoff“
        await tab(page, 'Mehr')
        print('2 Eintrag Lerninhalte:', await page.get_by_text('Lerninhalte', exact=True).count(), '| Nur Abiturstoff:', await page.get_by_text('Nur Abiturstoff', exact=True).count())
        print('  Zähler:', await page.get_by_text('Je Skill:').inner_text())

        # Update simulieren: drei Skills „unbekannt“
        await db(page, 'drop3')
        await page.reload()
        await page.wait_for_timeout(1500)
        await tab(page, 'Training')
        notice = page.locator('[data-testid="new-skills"]')
        print('3 Hinweis:', await notice.count(), (await notice.inner_text()).split('\n')[0] if await notice.count() else '')
        await page.screenshot(path=f'{OUT}/content-10-notice.png')
        d = await db(page)
        print('  Status nach Update:', d['settings']['skillStatus'], 'newSkills', d['settings']['newSkills'])

        await notice.get_by_role('button', name='Ansehen').click()
        await page.wait_for_timeout(600)
        shown = await page.locator('[data-skill]').count()
        print('4 Lerninhalte (nur Neue):', shown, 'Skills ·', await page.locator('[data-testid="content-counts"]').inner_text(), '· W', await width(page))
        await page.screenshot(path=f'{OUT}/content-20-new.png')
        # E16 Aufgabentypen: zwei abwählen
        e16 = page.locator('[data-skill="eq.poly-division"]')
        await e16.get_by_role('button', name='Aufgabentypen').click()
        await page.wait_for_timeout(200)
        boxes = e16.locator('input[type=checkbox]')
        print('5 Aufgabentypen E16:', await boxes.count(), [await e16.locator('label').nth(i).inner_text() for i in range(await boxes.count())])
        await boxes.nth(0).uncheck()
        await boxes.nth(1).uncheck()
        await page.wait_for_timeout(200)
        print('  letzter gesperrt:', await boxes.nth(2).is_disabled(), '| Text:', await e16.get_by_text('Mindestens ein Aufgabentyp bleibt an').count())
        await page.screenshot(path=f'{OUT}/content-30-generators.png')
        # E17 aus, L1 auf Lernen (E16 bleibt Test)
        await page.locator('[data-skill="eq.newton"]').get_by_role('radio', name='Aus').click()
        await page.locator('[data-skill="pr.log-definition"]').get_by_role('radio', name='Lernen').click()
        await page.wait_for_timeout(300)
        print('6 Zähler:', await page.locator('[data-testid="content-counts"]').inner_text())
        await page.get_by_role('button', name='Lerninhalte schließen').click()
        await page.wait_for_timeout(500)
        print('  Hinweis weg:', await page.locator('[data-testid="new-skills"]').count() == 0)

        # Trainingsliste
        e16btn = page.locator('button[data-skill="eq.poly-division"]')
        print('7 Liste: E16 Test-Etikett', 'Test' in await e16btn.inner_text(), '| E17 sichtbar', await page.locator('button[data-skill="eq.newton"]').count())

        # Test-Aufgabe: nichts gespeichert
        before = await db(page)
        await e16btn.click()
        await page.wait_for_timeout(1300)
        sub = await page.locator('header .text-xs').first.inner_text()
        print('8 Kopfzeile:', sub)
        await page.screenshot(path=f'{OUT}/content-40-test-task.png')
        done = 0
        for _ in range(4):
            opts = page.locator('[aria-label="Antwortmöglichkeiten"] button')
            for k in range(await opts.count()):
                if await page.get_by_role('button', name='Weiter', exact=True).count():
                    break
                o = opts.nth(k)
                if await o.is_enabled():
                    await o.click()
                    await page.wait_for_timeout(300)
            if await skip_item(page):
                done += 1
            else:
                break
        bar = page.get_by_text('Letzte Aufgabe:')
        print('  erledigt', done, '| Leiste:', await bar.inner_text() if await bar.count() else '-')
        await page.wait_for_timeout(500)
        end = page.get_by_text('Test-Aufgabe')
        print('  Ende:', await end.inner_text() if await end.count() else '-')
        await page.screenshot(path=f'{OUT}/content-45-test-end.png')
        await end_session(page)
        if await page.get_by_role('button', name='Zurück', exact=True).count():
            await page.get_by_role('button', name='Zurück', exact=True).click()
        after = await db(page)
        print('  DB vorher/nachher:', {k: before[k] for k in ('skillStates', 'attempts', 'bugEvents')}, {k: after[k] for k in ('skillStates', 'attempts', 'bugEvents')})

        # Lern-Skill zum Vergleich: wird gespeichert
        await tab(page, 'Training')
        await page.locator('button[data-skill="pr.log-definition"]').click()
        await page.wait_for_timeout(1300)
        await skip_item(page)
        await end_session(page)
        after2 = await db(page)
        print('9 Lern-Skill gespeichert:', after2['attempts'] > after['attempts'], after2['skillStates'])

        # Langer Druck öffnet den Eintrag
        await tab(page, 'Training')
        btn = page.locator('button[data-skill="eq.gauss"]')
        await btn.scroll_into_view_if_needed()
        box = await btn.bounding_box()
        await page.mouse.move(box['x'] + 40, box['y'] + 20)
        await page.mouse.down()
        await page.wait_for_timeout(800)
        await page.mouse.up()
        await page.wait_for_timeout(600)
        focused = page.locator('[data-skill="eq.gauss"].border-accent')
        print('10 Langer Druck → Lerninhalte:', await page.get_by_text('Lerninhalte', exact=True).count(), '| fokussiert', await focused.count(), '| Sitzung offen', await page.locator('button[aria-label="Sitzung beenden"]').count())
        await page.screenshot(path=f'{OUT}/content-50-longpress.png')
        # Modul Stochastik aus → Wissen ohne S-Karten
        await page.get_by_role('button', name='Ingenieur-Skills aus (nur Abiturstoff)').click()
        await page.wait_for_timeout(300)
        print('11 Ingenieur aus:', await page.locator('[data-testid="content-counts"]').inner_text())
        await page.get_by_role('button', name='Lerninhalte schließen').click()
        await page.wait_for_timeout(600)
        await page.screenshot(path=f'{OUT}/content-55-after-close.png')
        print('  ERR nach Schließen:', errors[:3])
        await tab(page, 'Wissen')
        await page.fill('input[type=search]', 'Zuverlässigkeit')
        await page.wait_for_timeout(400)
        print('  Wissen „Zuverlässigkeit“ Karten:', await page.locator('button:has(span.w-9)').count())
        await page.fill('input[type=search]', 'Horner')
        await page.wait_for_timeout(400)
        cards = page.locator('button:has(span.w-9)')
        print('  Wissen „Horner“ Karten:', await cards.count(), '| Test-Etikett:', await cards.first.get_by_text('Test', exact=True).count() if await cards.count() else '-')
        await page.screenshot(path=f'{OUT}/content-60-knowledge.png')
        await tab(page, 'Labs')
        print('  Labs: Newton sichtbar', await page.get_by_text('Newton', exact=False).count())
        await tab(page, 'Fortschritt') if await page.get_by_role('button', name='Fortschritt', exact=True).count() else None
        print('12 W', await width(page), '| Fehler:', errors or 'keine')
        await b.close()


asyncio.run(main())
