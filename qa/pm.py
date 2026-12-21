"""2.0.0-p8a.5: ± per Tastatur, pq-Zeile mit ±, Lösungsweg mit ±, Lexikon-Eintrag – 360 px."""
import asyncio, re
from playwright.async_api import async_playwright
_src = open('/home/claude/qa/phase8a.py').read()
exec(_src[:_src.index('async def main')])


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
        sp = lambda pg: pg.get_by_text('Schmierblatt', exact=True).count()

        for attempt in range(8):
            if not await find_item(page, 'pq- und abc-Formel', sp, tries=4):
                break
            lat = await page.evaluate("[...document.querySelectorAll('[data-latex]')].map(e=>e.dataset.latex)")
            m = None
            for l in lat:
                m = re.fullmatch(r'x\^\{?2\}?([+-]\d*)x([+-]\d+)=0', l.replace(' ', ''))
                if m:
                    break
            if not m:
                await end_session(page)
                continue
            g = m.group(1)
            pc = int(g + '1') if g in ('+', '-') else int(g)
            qc = int(m.group(2))
            # ± über die Taste eintippen: Feld leeren, Zeichen einzeln
            print('Aufgabe', m.group(0))
            await set_field(page, f'x=-\\frac{{{pc}}}{{2}}')
            pm = page.locator('button[aria-label="plus-minus"]')
            print('±-Taste sichtbar', await pm.count())
            await pm.first.click()
            await page.wait_for_timeout(150)
            await page.evaluate("document.querySelector('math-field').executeCommand(['insert', '\\\\sqrt{\\\\left(\\\\frac{%d}{2}\\\\right)^2-(%d)}'])" % (pc, qc))
            val = await page.evaluate("document.querySelector('math-field').value")
            print('Feld', val)
            await page.screenshot(path=f'{OUT}/pm-10-typed.png')
            await key(page, 'Prüfen')
            await page.wait_for_timeout(600)
            await page.screenshot(path=f'{OUT}/pm-11-checked.png')
            body = await page.inner_text('main') if await page.locator('main').count() else await page.inner_text('body')
            print('äquivalent' in body, 'nicht lesbar' in body)
            # Hinweise bis zum Ende: Lösungsweg mit ± (Aufteilen)
            print('gelöst', await solve_by_hints(page))
            await page.screenshot(path=f'{OUT}/pm-12-solved.png', full_page=True)
            await end_session(page)
            break

        # Lösungsweg mit ±: reinquadratische Gleichung, Lösung zeigen
        if await find_item(page, 'Reinquadratisch und Nullprodukt', sp, tries=6):
            await page.get_by_role('button', name='Lösung zeigen').click()
            await page.wait_for_timeout(500)
            txt = await page.evaluate("[...document.querySelectorAll('[data-latex]')].map(e=>e.dataset.latex).filter(l=>l.includes('pm'))")
            print('Lösungsweg mit ±:', txt[:3])
            await page.screenshot(path=f'{OUT}/pm-20-reveal.png', full_page=True)
            await end_session(page)

        await tab(page, 'Wissen')
        await page.get_by_role('tab', name='Lexikon').click() if await page.get_by_role('tab', name='Lexikon').count() else await page.get_by_role('button', name='Lexikon').click()
        await page.wait_for_timeout(300)
        await page.fill('input[type="search"]', '±')
        await page.wait_for_timeout(400)
        await page.screenshot(path=f'{OUT}/pm-30-lexikon.png')
        print('Lexikon ±', await page.locator('button:has-text("Plus-minus")').count())
        print('Fehler', errors[:5])
        await b.close()

asyncio.run(main())
