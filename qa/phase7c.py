"""Phase 7c: Normalverteilung, Tests, Auswahl, Φ-Tafel, Labs – 360 px."""
import asyncio
from playwright.async_api import async_playwright

URL = 'file:///home/claude/ingmath-lab/dist-single/index.html'
OUT = '/home/claude/qa'


async def key(page, label):
    await page.locator(f'button[aria-label="{label}"]').last.dispatch_event('pointerdown')
    await page.wait_for_timeout(80)


async def set_field(page, latex):
    await page.evaluate("(v) => { const f=document.querySelector('math-field'); f.value=v; f.dispatchEvent(new Event('input',{bubbles:true})) }", latex)
    await page.wait_for_timeout(100)


async def val(page):
    return await page.evaluate("document.querySelector('math-field').value")


async def width(page):
    return await page.evaluate('document.documentElement.scrollWidth')


async def tab(page, name):
    await page.get_by_role('button', name=name, exact=True).click()
    await page.wait_for_timeout(400)


async def end_session(page):
    if await page.locator('button[aria-label="Sitzung beenden"]').count():
        await page.locator('button[aria-label="Sitzung beenden"]').click()
        await page.wait_for_timeout(300)
        if await page.get_by_role('button', name='Beenden', exact=True).count():
            await page.get_by_role('button', name='Beenden', exact=True).click()
        await page.wait_for_timeout(500)


async def skip_item(page):
    """Aktuelle Aufgabe ohne Rechnen abschließen."""
    for name in ['Lösung zeigen', 'Diese Zeile zeigen', 'Auflösen']:
        b = page.get_by_role('button', name=name)
        for _ in range(6):
            if not await b.count():
                break
            await b.first.click()
            await page.wait_for_timeout(250)
    if await page.get_by_role('button', name='Wahr', exact=True).count():
        await page.get_by_role('button', name='Wahr', exact=True).click()
    opts = page.locator('button.min-h-14')
    if await opts.count():
        await opts.first.click()
    await page.wait_for_timeout(300)
    nxt = page.get_by_role('button', name='Weiter', exact=True)
    if await nxt.count():
        await nxt.last.click()
        await page.wait_for_timeout(900)
        return True
    return False


async def find_item(page, skill, pred, tries=6):
    """Skill üben, bis eine Aufgabe `pred` erfüllt."""
    for _ in range(tries):
        await tab(page, 'Training')
        await page.get_by_role('button', name=skill).first.click()
        await page.wait_for_timeout(1300)
        for _ in range(6):
            if not await page.locator('button[aria-label="Sitzung beenden"]').count():
                break
            if await pred(page):
                return True
            if not await skip_item(page):
                break
        await end_session(page)
    return False



async def solve_by_hints(page):
    for _ in range(8):
        if await page.get_by_role('button', name='Weiter', exact=True).count():
            return True
        for _ in range(3):
            await key(page, 'Hinweis')
            await page.wait_for_timeout(120)
        btn = page.get_by_role('button', name='In Eingabe übernehmen')
        if not await btn.count():
            return False
        await btn.click()
        await key(page, 'Prüfen')
        await page.wait_for_timeout(500)
    return await page.get_by_role('button', name='Weiter', exact=True).count() > 0


async def keypad_height(page):
    return await page.evaluate("(() => { const g=[...document.querySelectorAll('div.grid')].find(d=>d.style.gridAutoRows); return g? Math.round(g.getBoundingClientRect().height):-1 })()")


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

        # ── S24: Φ-Tafel im Schmierblatt, Wert antippen, mit Hinweisen lösen
        phi_btn = lambda pg: pg.get_by_role('button', name='📋 Φ-Tafel', exact=False).count()
        ok = await find_item(page, 'S24 Wahrscheinlichkeiten mit Φ', phi_btn)
        print('S24 gefunden', ok, 'W', await width(page))
        if ok:
            await page.screenshot(path=f'{OUT}/p7c-10-phi-task.png')
            await page.get_by_role('button', name='📋 Φ-Tafel', exact=False).click()
            await page.wait_for_timeout(300)
            await page.locator('input[aria-label="z-Wert suchen"]').fill('1,5')
            await page.wait_for_timeout(200)
            print('PHI-Suche', await page.get_by_text('Φ = 0,9332').count(), 'W', await width(page))
            await page.screenshot(path=f'{OUT}/p7c-11-phi-panel.png')
            await page.get_by_text('Φ = 0,9332').click()
            await page.wait_for_timeout(200)
            print('PHI übernommen →', repr(await val(page)))
            await set_field(page, '')
            await page.get_by_role('button', name='Tafel schließen').click()
            # Keypad-Seite Φ: Größe bleibt gleich
            h1 = await keypad_height(page)
            await page.get_by_role('tab', name='Φ', exact=False).first.click() if await page.get_by_role('tab', name='Φ', exact=False).count() else None
            await page.wait_for_timeout(200)
            h2 = await keypad_height(page)
            print('KEYPAD Höhe 123 / Φ', h1, h2)
            await page.screenshot(path=f'{OUT}/p7c-12-keypad-phi.png')
            solved = await solve_by_hints(page)
            print('S24 gelöst', solved, await page.get_by_text('Geschafft').count())
            await page.screenshot(path=f'{OUT}/p7c-13-phi-solved.png')
            await end_session(page)

        # ── S27: Auswahlaufgabe
        choice = lambda pg: pg.locator('[aria-label="Antwortmöglichkeiten"]').count()
        ok = await find_item(page, 'S27 Hypothesen aufstellen', choice)
        print('S27 Auswahl gefunden', ok, 'W', await width(page))
        if ok:
            await page.screenshot(path=f'{OUT}/p7c-20-choice.png')
            opts = page.locator('[aria-label="Antwortmöglichkeiten"] button')
            n = await opts.count()
            wrong_seen = False
            for i in range(n):
                if await page.get_by_role('button', name='Weiter', exact=True).count():
                    break
                if await opts.nth(i).is_disabled():
                    continue
                await opts.nth(i).click()
                await page.wait_for_timeout(300)
                if not await page.get_by_role('button', name='Weiter', exact=True).count():
                    wrong_seen = True
                    await page.screenshot(path=f'{OUT}/p7c-21-choice-wrong.png')
            print('S27 falsch erklärt', wrong_seen, 'fertig', await page.get_by_role('button', name='Weiter', exact=True).count())
            await page.screenshot(path=f'{OUT}/p7c-22-choice-done.png')
            await end_session(page)

        # ── S28: σ-Test als Tabelle
        table = lambda pg: pg.locator('table[aria-label="Tabelle zum Ausfüllen"]').count()
        ok = await find_item(page, 'S28 Test mit σ-Regeln', table)
        print('S28 Tabelle', ok, 'W', await width(page))
        if ok:
            await set_field(page, '1')
            await key(page, 'Prüfen')
            await page.wait_for_timeout(300)
            for _ in range(2):
                await key(page, 'Hinweis')
                await page.wait_for_timeout(200)
            print('S28 Hinweis σ-Regel', await page.get_by_text('Ganze Zahlen nach innen runden', exact=False).count())
            await page.screenshot(path=f'{OUT}/p7c-30-sigma-test.png')
            await page.get_by_role('button', name='Lösung zeigen').click()
            await page.wait_for_timeout(300)
            await page.screenshot(path=f'{OUT}/p7c-31-sigma-test-done.png')
            await end_session(page)

        # ── S29: Tafeltest mit Panel
        ok = await find_item(page, 'S29 Test mit der Binomialtafel', table)
        print('S29 Tabelle', ok)
        if ok:
            await page.get_by_role('button', name='📋 Binomialtafel', exact=False).click()
            await page.wait_for_timeout(300)
            print('S29 Tafel sichtbar', await page.locator('table[aria-label^="Binomialtafel"]').count(), 'W', await width(page))
            await page.screenshot(path=f'{OUT}/p7c-40-table-test.png')
            await end_session(page)

        # ── Labs
        await tab(page, 'Labs')
        for title in ['Glockenkurve (Normalverteilung)', 'Hypothesentest (α und β)', 'Galtonbrett (Binomialverteilung)']:
            await page.get_by_text(title).click()
            await page.wait_for_timeout(700)
            print('LAB', title, 'W', await width(page))
            await page.screenshot(path=f'{OUT}/p7c-50-{title.split()[0]}.png')
            await page.locator('button[aria-label="Zurück"]').first.click()
            await page.wait_for_timeout(400)

        # ── Wissen
        await tab(page, 'Wissen')
        for t in ['Tafel: Standardnormalverteilung Φ(z)', 'σ-Regeln und Quantile', 'Hypothesentest: Ablauf und Fehlerarten']:
            await page.get_by_text(t).click()
            await page.wait_for_timeout(250)
        print('WISSEN Φ', await page.locator('table[aria-label="Tafel der Standardnormalverteilung"]').count(), 'Fehler-Tafel', await page.locator('table[aria-label="Fehler 1. und 2. Art"]').count(), 'W', await width(page))
        await page.screenshot(path=f'{OUT}/p7c-60-wissen.png', full_page=True)
        await page.get_by_role('searchbox').fill('Stetigkeitskorrektur')
        await page.wait_for_timeout(300)
        print('WISSEN Z13', await page.get_by_text('Binomialverteilung durch Normalverteilung nähern').count())
        print('ERRORS', errors[:6])
        await b.close()


asyncio.run(main())
