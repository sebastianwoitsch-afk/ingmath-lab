"""Phase 7a: Stochastik – Schmierblatt mit Ansatz, Plausibilität, Hinweisen; Baum-Lab; Nur Abiturstoff – 360 px."""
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


async def width(page):
    return await page.evaluate('document.documentElement.scrollWidth')


async def solve_scratchpad(page, tag):
    """Falscher Wert (7/6), dann Hinweise Stufe 3 übernehmen bis gelöst."""
    instr = (await page.locator('p.text-\\[15px\\]').first.inner_text())[:110].replace('\n', ' ')
    print(f'[{tag}] AUFGABE', instr)
    await set_field(page, '\\frac{7}{6}')
    await key(page, 'Prüfen')
    await page.wait_for_timeout(700)
    print(f'[{tag}] PLAUSI', await page.get_by_text('zwischen 0 und 1').count() > 0)
    await page.screenshot(path=f'{OUT}/p7-{tag}-wrong.png')
    for i in range(8):
        if await page.get_by_role('button', name='Weiter', exact=True).count():
            break
        for _ in range(3):
            await key(page, 'Hinweis')
            await page.wait_for_timeout(150)
        if i == 0:
            await page.screenshot(path=f'{OUT}/p7-{tag}-hint.png')
        btn = page.get_by_role('button', name='In Eingabe übernehmen')
        if not await btn.count():
            break
        await btn.click()
        await page.wait_for_timeout(150)
        await key(page, 'Prüfen')
        await page.wait_for_timeout(700)
        ok = await page.get_by_text('äquivalent', exact=True).count()
        print(f'[{tag}] Schritt {i + 1}: ✓-Chips {ok}')
    await page.screenshot(path=f'{OUT}/p7-{tag}-done.png', full_page=False)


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

        # ── Home: Modul Stochastik mit S7
        print('MODUL', await page.get_by_text('Stochastik', exact=True).count())
        print('S7 SICHTBAR', await page.get_by_text('S7 Zuverlässigkeit von Systemen (Ing.)').count())
        await page.get_by_text('S1 Ereignisse und Gegenereignis').scroll_into_view_if_needed()
        await page.screenshot(path=f'{OUT}/p7-01-home.png')

        # ── Einstellung „Nur Abiturstoff“
        await page.get_by_role('button', name='Mehr', exact=True).click()
        await page.wait_for_timeout(400)
        box = page.get_by_label('Nur Abiturstoff')
        await box.check()
        await page.wait_for_timeout(300)
        await page.get_by_text('Nur Abiturstoff').scroll_into_view_if_needed()
        await page.screenshot(path=f'{OUT}/p7-02-settings.png')
        await page.get_by_role('button', name='Training', exact=True).click()
        await page.wait_for_timeout(400)
        print('S7 NACH ABITUR-SCHALTER', await page.get_by_text('S7 Zuverlässigkeit von Systemen (Ing.)').count())
        await page.get_by_role('button', name='Mehr', exact=True).click()
        await page.wait_for_timeout(300)
        await page.get_by_label('Nur Abiturstoff').uncheck()
        await page.get_by_role('button', name='Training', exact=True).click()
        await page.wait_for_timeout(400)
        print('S7 WIEDER DA', await page.get_by_text('S7 Zuverlässigkeit von Systemen (Ing.)').count())

        # ── Skill S5 üben (ohne Zurücklegen): Sitzung mit mehreren Modi
        await page.get_by_text('S5 Mit und ohne Zurücklegen').click()
        await page.wait_for_timeout(1300)
        for n in range(6):
            if not await page.locator('button[aria-label="Sitzung beenden"]').count():
                break
            hdr = (await page.locator('header').first.inner_text()).replace('\n', ' | ')
            print('AUFGABE', n + 1, hdr[:70], 'W', await width(page))
            if 'Schmierblatt' in hdr:
                await solve_scratchpad(page, f's{n + 1}')
            elif 'Lückentext' in hdr:
                await set_field(page, '\\frac{7}{6}')
                await key(page, 'Prüfen')
                await page.wait_for_timeout(600)
                await page.screenshot(path=f'{OUT}/p7-s{n + 1}-gap.png')
                for _ in range(5):
                    r = page.get_by_role('button', name='Diese Zeile zeigen')
                    if not await r.count():
                        break
                    await r.click()
                    await page.wait_for_timeout(300)
            elif 'Gesetzeskarte' in hdr:
                if await page.get_by_role('button', name='Wahr', exact=True).count():
                    await page.get_by_role('button', name='Wahr', exact=True).click()
                    await page.wait_for_timeout(500)
                elif await page.locator('math-field').count():
                    await set_field(page, 'P(A)\\cdot P(B\\mid A)')
                    await key(page, 'Prüfen')
                    await page.wait_for_timeout(700)
                await page.screenshot(path=f'{OUT}/p7-s{n + 1}-law.png')
                print('   KARTE richtig?', await page.get_by_text('Richtig', exact=False).count())
            elif 'Blitz' in hdr:
                await page.screenshot(path=f'{OUT}/p7-s{n + 1}-blitz.png')
                await (page.locator('button.min-h-14').first if await page.locator('button.min-h-14').count() else page.locator('.grid-cols-2 button').first).click()
                await page.wait_for_timeout(500)
            else:
                await page.screenshot(path=f'{OUT}/p7-s{n + 1}-bughunt.png')
                for name in ['Auflösen', 'Zeig mir die Lösung', 'Lösung zeigen']:
                    b2 = page.get_by_role('button', name=name)
                    if await b2.count():
                        await b2.first.click()
                        break
                await page.wait_for_timeout(500)
            await page.screenshot(path=f'{OUT}/p7-s{n + 1}-end.png')
            nxt = page.get_by_role('button', name='Weiter', exact=True)
            if await nxt.count():
                await nxt.last.click()
            await page.wait_for_timeout(1000)
        await page.screenshot(path=f'{OUT}/p7-20-after.png')
        if await page.locator('button[aria-label="Sitzung beenden"]').count():
            await page.locator('button[aria-label="Sitzung beenden"]').click()
            await page.wait_for_timeout(300)
            if await page.get_by_role('button', name='Beenden', exact=True).count():
                await page.get_by_role('button', name='Beenden', exact=True).click()
            await page.wait_for_timeout(500)

        # ── Baum-Lab
        await page.get_by_role('button', name='Labs', exact=True).click()
        await page.wait_for_timeout(400)
        await page.get_by_text('Baumdiagramm (Urne)').click()
        await page.wait_for_timeout(900)
        print('LAB SUMME 1', await page.get_by_text('Summe aller Pfade: 1').count(), 'W', await width(page))
        await page.screenshot(path=f'{OUT}/p7-30-lab.png')

        print('ERRORS', errors[:6])
        await b.close()


asyncio.run(main())
