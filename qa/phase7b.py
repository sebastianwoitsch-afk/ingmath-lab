"""Phase 7b: Tabelleneingabe, Binomialtafel, neue Labs, Modul Zahlensysteme – 360 px."""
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

        print('MODULE', await page.get_by_text('Zahlensysteme', exact=True).count(), await page.get_by_text('S14 Satz von Bayes').count(), await page.get_by_text('Z6 Dual ↔ Hex/Oktal').count())

        # ── Vierfeldertafel als Tabelleneingabe
        table = lambda pg: pg.locator('table[aria-label="Tabelle zum Ausfüllen"]').count()
        ok = await find_item(page, 'S12 Vierfeldertafel', lambda pg: table(pg))
        print('TABELLE gefunden', ok, 'W', await width(page))
        if ok:
            await page.screenshot(path=f'{OUT}/p7b-10-table.png')
            await set_field(page, '1')
            await key(page, 'Prüfen')
            await page.wait_for_timeout(400)
            print('TABELLE falsch → Hinweis', await page.get_by_text('Das passt nicht').count())
            for _ in range(3):
                await key(page, 'Hinweis')
                await page.wait_for_timeout(200)
            print('TABELLE Tipp 3 → Wert eingetragen', await page.get_by_text('Wert eingetragen').count())
            await page.screenshot(path=f'{OUT}/p7b-11-table-hint.png')
            await page.get_by_role('button', name='Lösung zeigen').click()
            await page.wait_for_timeout(300)
            print('TABELLE fertig', await page.get_by_text('Tabelle vollständig').count())
            await page.screenshot(path=f'{OUT}/p7b-12-table-done.png')
            await end_session(page)

        # ── Binomialtafel in der Aufgabe
        ok = await find_item(page, 'S19 Kumulierte', lambda pg: pg.get_by_role('button', name='📋 Binomialtafel', exact=False).count(), tries=8)
        print('TAFEL-Aufgabe gefunden', ok)
        if ok:
            await page.get_by_role('button', name='📋 Binomialtafel', exact=False).click()
            await page.wait_for_timeout(300)
            print('TAFEL sichtbar', await page.locator('table[aria-label^="Binomialtafel"]').count(), 'W', await width(page))
            await page.screenshot(path=f'{OUT}/p7b-20-tafel.png')
            await end_session(page)

        # ── Zahlensysteme: Keypad und Schmierblatt
        ok = await find_item(page, 'Z4 Hexadezimal', lambda pg: pg.get_by_text('Schmierblatt').count())
        print('HEX Schmierblatt', ok)
        if ok:
            await page.locator('math-field').click()
            for k in ['2', 'Hexziffer F', 'Basis 16']:
                await key(page, k)
            print('KEYPAD 2F_16 →', repr(await val(page)))
            await set_field(page, '')
            for _ in range(6):
                if await page.get_by_role('button', name='Weiter', exact=True).count():
                    break
                for _ in range(3):
                    await key(page, 'Hinweis')
                    await page.wait_for_timeout(120)
                btn = page.get_by_role('button', name='In Eingabe übernehmen')
                if not await btn.count():
                    break
                await btn.click()
                await key(page, 'Prüfen')
                await page.wait_for_timeout(500)
            print('HEX gelöst', await page.get_by_text('Geschafft').count())
            await page.screenshot(path=f'{OUT}/p7b-30-hex.png')
            await end_session(page)

        # ── Labs
        await tab(page, 'Labs')
        for title in ['Vierfeldertafel und Bayes', 'Galtonbrett (Binomialverteilung)', 'Bits und Stellenwerte']:
            await page.get_by_text(title).click()
            await page.wait_for_timeout(700)
            print('LAB', title, 'W', await width(page))
            await page.screenshot(path=f'{OUT}/p7b-40-{title.split()[0]}.png')
            await page.locator('button[aria-label="Zurück"]').first.click()
            await page.wait_for_timeout(400)

        # ── Wissen: Tafel
        await tab(page, 'Wissen')
        await page.get_by_text('Tafel: kumulierte Binomialverteilung').click()
        await page.wait_for_timeout(300)
        print('WISSEN Tafel', await page.locator('table[aria-label^="Binomialtafel"]').count(), 'W', await width(page))
        await page.get_by_role('searchbox').fill('Zweierkomplement')
        await page.wait_for_timeout(300)
        print('WISSEN N9', await page.get_by_text('Zweierkomplement (8 Bit)').count())
        print('ERRORS', errors[:6])
        await b.close()


asyncio.run(main())
