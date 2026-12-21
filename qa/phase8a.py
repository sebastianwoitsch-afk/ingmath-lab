"""Phase 8a: Logarithmen, Exponentialgleichungen, Gauß, Horner, Newton, Mengen – 360 px."""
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



async def keypad_height_after(page, label):
    h1 = await keypad_height(page)
    tabs = page.locator('[role="tab"]')
    n = await tabs.count()
    for i in range(n):
        t = (await tabs.nth(i).inner_text()).strip()
        if t == label:
            await tabs.nth(i).click()
            break
    await page.wait_for_timeout(200)
    return h1, await keypad_height(page)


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

        sp = lambda pg: pg.get_by_text('Schmierblatt').count()
        for skill, shot, kp in [('L1 Logarithmus als Umkehrung', 'p8a-10-log', 'log'), ('L2 Logarithmengesetze', 'p8a-11-loglaws', None), ('L3 Exponentialgleichungen', 'p8a-20-exp', 'e ln'), ('E15 Gauß-Verfahren', 'p8a-30-gauss', None), ('E18 Mehrere Beträge', 'p8a-35-abs', None)]:
            ok = await find_item(page, skill, lambda pg: pg.get_by_text('Schmierblatt', exact=True).count(), tries=10)
            print(skill, 'gefunden', ok, 'W', await width(page))
            if not ok:
                continue
            if kp:
                h = await keypad_height_after(page, kp)
                print('  Keypad', kp, h)
            await page.screenshot(path=f'{OUT}/{shot}-task.png')
            solved = await solve_by_hints(page)
            print('  gelöst', solved, 'Geschafft', await page.get_by_text('Geschafft').count(), 'W', await width(page))
            await page.screenshot(path=f'{OUT}/{shot}-done.png')
            await end_session(page)

        table = lambda pg: pg.locator('table[aria-label="Tabelle zum Ausfüllen"]').count()
        for skill, shot in [('E16 Polynomdivision', 'p8a-40-horner'), ('E17 Newton', 'p8a-41-newton'), ('E20 Bisektion', 'p8a-42-bisect')]:
            ok = await find_item(page, skill, table, tries=8)
            print(skill, 'Tabelle', ok, 'W', await width(page))
            if not ok:
                continue
            await set_field(page, '99')
            await key(page, 'Prüfen')
            await page.wait_for_timeout(300)
            await key(page, 'Hinweis')
            await page.wait_for_timeout(200)
            await page.screenshot(path=f'{OUT}/{shot}.png')
            await page.get_by_role('button', name='Lösung zeigen').click()
            await page.wait_for_timeout(300)
            print('  vollständig', await page.get_by_text('Tabelle vollständig').count())
            await end_session(page)

        choice = lambda pg: pg.locator('[aria-label="Antwortmöglichkeiten"]').count()
        ok = await find_item(page, 'E19 Intervall', choice)
        print('E19 Auswahl', ok, 'W', await width(page))
        if ok:
            await page.screenshot(path=f'{OUT}/p8a-50-sets.png')
            await end_session(page)

        await tab(page, 'Labs')
        for title in ['Logarithmus zählt Faktoren', 'Newton und Bisektion']:
            await page.get_by_text(title).click()
            await page.wait_for_timeout(700)
            print('LAB', title, 'W', await width(page))
            await page.screenshot(path=f'{OUT}/p8a-60-{title.split()[0]}.png')
            await page.locator('button[aria-label="Zurück"]').first.click()
            await page.wait_for_timeout(400)

        await tab(page, 'Wissen')
        await page.get_by_role('searchbox').fill('Horner')
        await page.wait_for_timeout(300)
        print('WISSEN Horner', await page.get_by_text('Nullstelle abspalten: Horner-Schema').count())
        await page.get_by_role('searchbox').fill('Logarithmus')
        await page.wait_for_timeout(300)
        await page.screenshot(path=f'{OUT}/p8a-70-wissen.png')

        # Eigene Aufgabe: 3×3-System
        await page.goto(URL)
        await page.wait_for_timeout(1300)
        await page.get_by_role('button', name='Eigene Aufgabe lösen').click()
        await page.wait_for_timeout(700)
        await page.get_by_role('button', name='System 3×3', exact=False).first.click()
        await page.wait_for_timeout(400)
        await page.get_by_role('button', name='Lösung anzeigen').click()
        await page.wait_for_timeout(2500)
        txt = await page.locator('main, body').first.inner_text()
        print('SOLVER 3x3', 'Gauß' in txt, 'z=3' in txt.replace(' ', '') or 'z = 3' in txt, 'W', await width(page))
        await page.screenshot(path=f'{OUT}/p8a-80-solver.png', full_page=True)
        print('ERRORS', errors[:6])
        await b.close()


asyncio.run(main())
