"""Gesamtdurchlauf: jeden Skill über die Trainingsliste üben (4 Aufgaben), jede Aufgabe lösen oder auflösen.
Aufruf: python3 sweep_skills.py [start] [ende]"""
import asyncio, json, sys, time
from playwright.async_api import async_playwright
_src = open('/home/claude/qa/phase8a.py').read()
exec(_src[:_src.index('async def main')])

START = int(sys.argv[1]) if len(sys.argv) > 1 else 0
END = int(sys.argv[2]) if len(sys.argv) > 2 else 999
LOG = f'/tmp/sweep_{START}_{END}.jsonl'


async def has_keypad(page):
    return await page.locator('[data-keypad]').count() > 0


async def weiter(page):
    return await page.get_by_role('button', name='Weiter', exact=True).count() > 0


async def try_hints(page):
    """Wie ein Mensch: Hinweise holen, übernehmen, prüfen."""
    for _ in range(10):
        if await weiter(page):
            return True
        if not await has_keypad(page):
            return False
        for _ in range(3):
            b = page.locator('button[aria-label="Hinweis"]')
            if not await b.count():
                break
            await b.last.dispatch_event('pointerdown')
            await page.wait_for_timeout(120)
        btn = page.get_by_role('button', name='In Eingabe übernehmen')
        if not await btn.count():
            return False
        await btn.first.click()
        await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown')
        await page.wait_for_timeout(600)
        # „Warum durftest du das?“ beantworten (erste Option, ohne die Karte zu öffnen)
        wq = page.locator('div.anim-pop:has-text("Warum durftest") .grid button:enabled')
        if await wq.count():
            await wq.first.click()
            await page.wait_for_timeout(250)
    return await weiter(page)


async def try_options(page):
    opts = page.locator('[aria-label="Antwortmöglichkeiten"] button')
    n = await opts.count()
    for k in range(n):
        if await weiter(page):
            return True
        o = opts.nth(k)
        if await o.is_enabled():
            await o.click()
            await page.wait_for_timeout(300)
    return await weiter(page)


async def law_card(page):
    """Gesetzeskarte in der Sitzung: falsch beantworten, damit die Auflösung kommt."""
    if await page.get_by_role('button', name='Wahr', exact=True).count():
        await page.get_by_role('button', name='Wahr', exact=True).click()
    else:
        opts = page.locator('.space-y-2 > button')
        n = await opts.count()
        for k in range(n):
            o = opts.nth(k)
            if await o.is_enabled():
                await o.click()
                await page.wait_for_timeout(150)
            if await weiter(page):
                break
        if not await weiter(page) and await page.locator('math-field').count():
            for _ in range(2):
                await set_field(page, '0')
                await page.locator('button[aria-label="Prüfen"]').last.dispatch_event('pointerdown')
                await page.wait_for_timeout(500)
                if await weiter(page):
                    break
    await page.wait_for_timeout(300)
    return await weiter(page)


async def advance(page):
    """Eine Aufgabe abschließen. Liefert (Art, Weg)."""
    head = (await page.locator('header .text-sm').first.inner_text()) if await page.locator('header .text-sm').count() else '?'
    if await page.get_by_test_id('sheet-intro').count():
        await page.get_by_role('button', name='Kenne ich schon – zur Aufgabe').click(); await page.wait_for_timeout(500)
        return head, 'themenkarte'
    if head.startswith('Gesetzeskarte'):
        if await law_card(page):
            await page.get_by_role('button', name='Weiter', exact=True).last.click()
            await page.wait_for_timeout(700)
            return head, 'karte'
        return head, 'HÄNGT'
    if head.startswith('Fehler-Check') or head.startswith('Mini-Lektion'):
        btn = page.get_by_role('button', name='Ohne weiter')
        if await btn.count():
            await btn.first.click(); await page.wait_for_timeout(500)
            return head, 'fehlercheck'
        return head, 'HÄNGT'
    if await page.get_by_text('ließ sich keine Aufgabe erzeugen').count():
        return head, 'KEINE-AUFGABE'
    if await try_hints(page):
        how = 'hinweise'
    elif await try_options(page):
        how = 'auswahl'
    elif await skip_item(page):
        return head, 'aufgelöst'
    else:
        how = None
    if how and await weiter(page):
        await page.get_by_role('button', name='Weiter', exact=True).last.click()
        await page.wait_for_timeout(700)
        return head, how
    # letzter Versuch
    if await skip_item(page):
        return head, 'aufgelöst'
    return head, 'HÄNGT'


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=1, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(f'PAGEERROR: {e}'))
        page.on('console', lambda m: errors.append(f'{m.type}: {m.text[:300]}') if m.type == 'error' and 'relative paths' not in m.text and not m.text.startswith('[    at') else None)
        await page.goto(URL)
        await page.wait_for_timeout(1300)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click()
            await page.wait_for_timeout(400)
        await tab(page, 'Training')
        ids = [await x.get_attribute('data-skill') for x in await page.locator('button[data-skill]').all()]
        out = open(LOG, 'w')
        for idx, sid in enumerate(ids):
            if idx < START or idx >= END:
                continue
            t0 = time.time()
            errors.clear()
            await tab(page, 'Training')
            btn = page.locator(f'button[data-skill="{sid}"]')
            await btn.scroll_into_view_if_needed()
            await btn.click()
            await page.wait_for_timeout(1200)
            items = []
            wide = 0
            for _ in range(6):
                if not await page.locator('button[aria-label="Sitzung beenden"]').count():
                    break
                if await page.get_by_text('Sitzung abgeschlossen').count() or await page.get_by_text('Geschafft').count() and not await page.locator('[data-keypad]').count() and not await weiter(page):
                    pass
                if (await page.locator('header .text-sm').first.inner_text()).startswith('Fertig'):
                    break
                w = await width(page)
                wide = max(wide, w)
                kind, how = await advance(page)
                ov = await page.locator('.fixed.inset-0.z-40').count()
                if ov:
                    await page.screenshot(path=f'/home/claude/qa/sweep-overlay-{sid}-{len(items)}.png')
                    how += f'+OVERLAY({ov})'
                    for _ in range(3):
                        if not await page.locator('.fixed.inset-0.z-40').count():
                            break
                        await page.evaluate('history.back()')
                        await page.wait_for_timeout(400)
                items.append([kind, how])
                if how in ('HÄNGT', 'KEINE-AUFGABE'):
                    await page.screenshot(path=f'/home/claude/qa/sweep-{sid}-{len(items)}.png')
                    break
            for _ in range(3):
                if not await page.locator('.fixed.inset-0.z-40').count():
                    break
                await page.evaluate('history.back()')
                await page.wait_for_timeout(400)
            try:
                await end_session(page)
            except Exception as e:
                items.append(['ENDE', f'FEHLER {str(e)[:80]}'])
                await page.screenshot(path=f'/home/claude/qa/sweep-end-{sid}.png')
                await page.goto(URL); await page.wait_for_timeout(1300)
            if await page.get_by_role('button', name='Zurück', exact=True).count():
                await page.get_by_role('button', name='Zurück', exact=True).click()
                await page.wait_for_timeout(300)
            rec = {'i': idx, 'skill': sid, 'items': items, 'width': wide, 'errors': errors[:3], 's': round(time.time() - t0, 1)}
            out.write(json.dumps(rec, ensure_ascii=False) + '\n')
            out.flush()
        await b.close()


asyncio.run(main())
