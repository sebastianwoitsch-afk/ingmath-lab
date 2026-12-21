"""Lexikon – 360 px."""
import asyncio, sys
from playwright.async_api import async_playwright
_src = open('/home/claude/qa/phase8a.py').read()
exec(_src[:_src.index('async def main')])

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: print('PAGEERROR', e, (e.stack or '')[:600]))
        page.on('console', lambda m: print('CERR', m.text[:700]) if m.type == 'error' and 'relative paths' not in m.text else None)
        await page.goto('file:///tmp/dbg-single/index.html')
        await page.wait_for_timeout(1300)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click()
            await page.wait_for_timeout(400)
        await tab(page, 'Wissen')
        await page.get_by_role('tab', name='Lexikon').click()
        await page.wait_for_timeout(500)
        print('1 Bereiche:', await page.locator('[data-area]').count(), '| Symbole:', await page.locator('.grid-cols-3 [data-entry]').count(), '| Begriffe-Titel:', await page.get_by_text('Begriffe A–Z').inner_text(), '| W', await width(page))
        await page.screenshot(path=f'{OUT}/lex-10-list.png')
        await page.screenshot(path=f'{OUT}/lex-11-list-full.png', full_page=True)
        # Suche
        s = page.get_by_label('Lexikon durchsuchen')
        for q in ['∈', 'Hauptnenner', 'pfadregel', 'Wurzel']:
            await s.fill(q); await page.wait_for_timeout(250)
            print('2 Suche', q, '→', [await x.get_attribute('data-entry') for x in await page.locator('[data-entry]').all()][:6])
        await s.fill('')
        # Eintrag öffnen
        await s.fill('Horner'); await page.wait_for_timeout(250)
        await page.locator('[data-entry="eq.horner"]').first.click(); await page.wait_for_timeout(500)
        ep = page.locator('[data-testid="entry-page"]')
        print('3 Eintrag:', await ep.count(), '| Skills-Links:', await ep.locator('[data-skill-link]').count(), '| Karten-Knopf:', await ep.get_by_role('button', name='G2', exact=False).count())
        await page.screenshot(path=f'{OUT}/lex-20-entry.png')
        await ep.locator('[data-skill-link]').first.click(); await page.wait_for_timeout(500)
        sp = page.locator('[data-testid="skill-page"]')
        print('4 Skill-Seite:', await sp.count(), '| Begriffe/Symbole:', await sp.locator('[data-entry]').count(), '| Üben:', await sp.get_by_role('button', name='Üben').count())
        await page.screenshot(path=f'{OUT}/lex-30-skill.png')
        # zurück zweimal
        for _ in range(2):
            await page.get_by_role('button', name='Schließen').last.click(); await page.wait_for_timeout(300)
        # Bereich
        await s.fill(''); await page.wait_for_timeout(200)
        await page.locator('[data-area="st"]').click(); await page.wait_for_timeout(500)
        ap = page.locator('[data-testid="area-page"]')
        print('5 Bereich Stochastik: Skills', await ap.locator('[data-skill-link]').count(), '| Einträge', await ap.locator('[data-entry]').count())
        await page.screenshot(path=f'{OUT}/lex-40-area.png')
        await ap.locator('[data-skill-link]').nth(2).click(); await page.wait_for_timeout(400)
        await page.locator('[data-testid="skill-page"]').get_by_role('button', name='Üben').click(); await page.wait_for_timeout(1500)
        print('6 Üben aus Skill-Seite → Sitzung:', await page.locator('button[aria-label="Sitzung beenden"]').count())
        # langer Druck auf eine Formel in der Aufgabe
        info = await page.evaluate("""() => { for (const el of document.querySelectorAll('.math-static[data-latex]')) { if (!el.offsetParent) continue; const r = el.getBoundingClientRect(); const x = r.x + Math.min(r.width/2, 20), y = r.y + r.height/2; const top = document.elementFromPoint(x, y); if (top && top.closest('.math-static') === el) return [el.dataset.latex, x, y, !!el.closest('button')]; } return null; }""")
        print('  Ziel:', info)
        lx = info[0]
        await page.mouse.move(info[1], info[2])
        await page.mouse.down(); await page.wait_for_timeout(800); await page.mouse.up(); await page.wait_for_timeout(500)
        sh = page.locator('[data-testid="symbol-sheet"]')
        print('  ERR', errors[:2]); print('7 Formelblatt:', await sh.count(), '| Formel', lx[:60], '| Einträge', await sh.locator('[data-entry]').count())
        await page.screenshot(path=f'{OUT}/lex-50-sheet.png')
        if await sh.count():
            if await sh.locator('[data-entry]').count():
                await sh.get_by_role('button', name='Im Lexikon öffnen ›').first.click(); await page.wait_for_timeout(500)
                print('  BODY0', (await page.evaluate('document.body.innerHTML.length'))); print('  → Eintrag geöffnet:', await page.locator('[data-testid="entry-page"]').count())
                await page.get_by_role('button', name='Schließen').last.click(); await page.wait_for_timeout(300)
            else:
                await sh.get_by_role('button', name='Schließen').click()
        print('  Sitzung noch da:', await page.locator('button[aria-label="Sitzung beenden"]').count())
        await end_session(page)
        await page.screenshot(path=f'{OUT}/lex-55-after-end.png')
        print('  BODY', (await page.evaluate('document.body.innerHTML.length')), (await page.evaluate('document.getElementById("root") ? document.getElementById("root").innerHTML.slice(0,300) : "noroot"')))
        print('  Overlays offen:', await page.locator('.fixed.inset-0').count(), '| Sitzung', await page.locator('button[aria-label="Sitzung beenden"]').count())
        if await page.get_by_role('button', name='Zurück', exact=True).count():
            await page.get_by_role('button', name='Zurück', exact=True).click(); await page.wait_for_timeout(300)
        # Tastatur-Info im Training (Scratchpad)
        await tab(page, 'Training')
        print('  Skills in Liste:', await page.locator('button[data-skill]').count(), (await page.locator('button[data-skill]').first.get_attribute('data-skill')) if await page.locator('button[data-skill]').count() else '')
        btn = page.locator('button[data-skill="eq.linear"]')
        await btn.scroll_into_view_if_needed(); await btn.click(); await page.wait_for_timeout(1500)
        for _ in range(4):
            if await page.locator('[data-keypad]').count(): break
            await skip_item(page)
        kp = page.locator('[data-keypad]')
        print('8 Tastatur da:', await kp.count())
        if await kp.count():
            await kp.get_by_role('button', name='Zeichen erklären').dispatch_event('pointerdown'); await page.wait_for_timeout(200)
            print('  Info-Modus:', await kp.get_by_role('button', name='Zeichen erklären').get_attribute('aria-pressed'))
            await page.screenshot(path=f'{OUT}/lex-60-keyinfo.png')
            # eine Operator-Taste der ersten Seite
            keys = kp.locator('button[aria-label="kleiner gleich"], button[aria-label="Element von"], button[aria-label="geschlossenes Intervall"], button[aria-label="plus"], button[aria-label="gleich"]')
            n = await keys.count()
            if n:
                lbl = await keys.first.get_attribute('aria-label')
                await keys.first.dispatch_event('pointerdown'); await page.wait_for_timeout(500)
                sh = page.locator('[data-testid="symbol-sheet"]')
                print('  Taste', lbl, '→ Blatt', await sh.count(), [await x.get_attribute('data-entry') for x in await sh.locator('[data-entry]').all()])
                await page.screenshot(path=f'{OUT}/lex-70-keysheet.png')
                await sh.get_by_role('button', name='Schließen').click(); await page.wait_for_timeout(300)
        await end_session(page)
        print('9 W', await width(page), '| Fehler:', errors or 'keine')
        await b.close()

asyncio.run(main())
