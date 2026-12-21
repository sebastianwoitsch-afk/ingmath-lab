"""Nachtest Phase 7a: Nur Abiturstoff überall, Lückentext-Schritt, Bug-Hunt-Anzeige, Einstufung – 360 px."""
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

        # ── Nur Abiturstoff: Wissen und Dashboard
        await tab(page, 'Dashboard')
        before = await page.get_by_text('gelernt').locator('..').inner_text()
        await tab(page, 'Wissen')
        await page.get_by_role('searchbox').fill('Zuverlässigkeit')
        await page.wait_for_timeout(300)
        w8_before = await page.get_by_text('Zuverlässigkeit: Reihe und Parallel').count()
        await tab(page, 'Mehr')
        await page.get_by_label('Nur Abiturstoff').check()
        await tab(page, 'Wissen')
        await page.get_by_role('searchbox').fill('Zuverlässigkeit')
        await page.wait_for_timeout(300)
        w8_after = await page.get_by_text('Zuverlässigkeit: Reihe und Parallel').count()
        await tab(page, 'Dashboard')
        after = await page.get_by_text('gelernt').locator('..').inner_text()
        print('W8 vorher/nachher', w8_before, w8_after, '| Dashboard', before.replace('\n', ' '), '→', after.replace('\n', ' '))
        await tab(page, 'Mehr')
        await page.get_by_label('Nur Abiturstoff').uncheck()

        # ── Einstufungstest: Anzahl Fragen
        await tab(page, 'Training')
        btn = page.get_by_role('button', name='Einstufungstest')
        if await btn.count():
            await btn.first.click()
            await page.wait_for_timeout(600)
            print('EINSTUFUNG', await page.get_by_text('Bis zu 16 Aufgaben').count())
            await page.screenshot(path=f'{OUT}/p7f-placement.png')
            await page.go_back()
            await page.wait_for_timeout(500)
            if await page.get_by_role('button', name='Beenden', exact=True).count():
                await page.get_by_role('button', name='Beenden', exact=True).click()
                await page.wait_for_timeout(400)
        else:
            print('EINSTUFUNG Knopf nicht gefunden')

        # ── S4 üben, bis Lückentext und Bug-Hunt drankamen
        seen = set()
        for attempt in range(6):
            await tab(page, 'Training')
            await page.get_by_role('button', name='S4 Baumdiagramm und').click()
            await page.wait_for_timeout(1300)
            for n in range(8):
                if not await page.locator('button[aria-label="Sitzung beenden"]').count():
                    break
                hdr = (await page.locator('header').first.inner_text()).replace('\n', ' | ')
                if 'Lückentext' in hdr:
                    if 'gap' not in seen:
                        seen.add('gap')
                        await set_field(page, '\\frac{1}{1000}')
                        await key(page, 'Prüfen')
                        await page.wait_for_timeout(500)
                        print('LÜCKE falscher Wert → rot?', await page.get_by_text('nicht äquivalent').count() > 0)
                        await page.screenshot(path=f'{OUT}/p7f-gap.png')
                    for _ in range(5):
                        r = page.get_by_role('button', name='Diese Zeile zeigen')
                        if not await r.count():
                            break
                        await r.click()
                        await page.wait_for_timeout(250)
                elif 'Bug-Hunt' in hdr:
                    seen.add('bug')
                    await page.screenshot(path=f'{OUT}/p7f-bughunt.png')
                    await page.get_by_role('button', name='Auflösen').click()
                    await page.wait_for_timeout(400)
                    await page.screenshot(path=f'{OUT}/p7f-bughunt-solved.png')
                elif 'Blitz' in hdr:
                    seen.add('blitz')
                    await page.screenshot(path=f'{OUT}/p7f-blitz.png')
                    opts = page.locator('button.min-h-14')
                    if await opts.count():
                        await opts.first.click()
                    elif await page.get_by_role('button', name='Stimmt', exact=True).count():
                        await page.get_by_role('button', name='Stimmt', exact=True).click()
                    await page.wait_for_timeout(400)
                elif 'Gesetzeskarte' in hdr:
                    if await page.get_by_role('button', name='Wahr', exact=True).count():
                        await page.get_by_role('button', name='Wahr', exact=True).click()
                        await page.wait_for_timeout(400)
                    else:
                        break
                else:
                    seen.add('scratch')
                    sol = page.get_by_role('button', name='Lösung zeigen')
                    if await sol.count():
                        await sol.first.click()
                        await page.wait_for_timeout(400)
                nxt = page.get_by_role('button', name='Weiter', exact=True)
                if await nxt.count():
                    await nxt.last.click()
                    await page.wait_for_timeout(900)
                else:
                    break
            await end_session(page)
            if {'gap', 'bug'} <= seen:
                break
        print('GESEHEN', sorted(seen), 'W', await page.evaluate('document.documentElement.scrollWidth'))
        print('ERRORS', errors[:6])
        await b.close()


asyncio.run(main())
