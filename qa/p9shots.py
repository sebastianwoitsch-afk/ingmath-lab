import asyncio
from playwright.async_api import async_playwright
_src = open('/home/claude/qa/sweep_skills.py').read()
exec(_src[:_src.rindex('async def main')])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page(); errs=[]
        page.on('pageerror', lambda e: errs.append(str(e)))
        await page.goto(URL); await page.wait_for_timeout(1300)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click(); await page.wait_for_timeout(400)
        # 1 Gleichung: Lösung zeigen → Warum + Anschauung
        for sid in ['eq.pq', 'eq.ineq-linear']:
            await tab(page, 'Training')
            btn = page.locator(f'button[data-skill="{sid}"]'); await btn.scroll_into_view_if_needed(); await btn.click(); await page.wait_for_timeout(1200)
            for _ in range(4):
                rv = page.get_by_role('button', name='Lösung zeigen')
                if await rv.count():
                    await rv.first.click(); await page.wait_for_timeout(500)
                    vp = page.locator('[data-testid="visual-panel"] summary')
                    if await vp.count():
                        await vp.click(); await page.wait_for_timeout(400)
                    await page.screenshot(path=f'p9-{sid}.png', full_page=True)
                    break
                await advance(page)
            await page.goto(URL); await page.wait_for_timeout(1200)
        # 2 Term-Links: fn.rational Aufgabe
        await tab(page, 'Training')
        btn = page.locator('button[data-skill="fn.rational"]'); await btn.scroll_into_view_if_needed(); await btn.click(); await page.wait_for_timeout(1200)
        await page.screenshot(path='p9-terms.png')
        tl = page.locator('button.term-link')
        print('term links', await tl.count())
        if await tl.count():
            await tl.first.click(); await page.wait_for_timeout(600)
            await page.screenshot(path='p9-term-open.png')
        await page.goto(URL); await page.wait_for_timeout(1200)
        # 3 Lernlandkarte
        await tab(page, 'Dashboard')
        s = page.get_by_text('🗺 Lernlandkarte')
        if await s.count():
            await s.click(); await page.wait_for_timeout(500)
            await page.get_by_role('button', name='Funktionen', exact=True).click(); await page.wait_for_timeout(500)
            await s.scroll_into_view_if_needed()
            await page.screenshot(path='p9-map.png')
            await page.locator('[data-testid="skill-map"] g[role="button"]').nth(3).click(); await page.wait_for_timeout(600)
            await page.screenshot(path='p9-skillpage.png')
        await page.goto(URL); await page.wait_for_timeout(1200)
        # 4 Klausur
        await tab(page, 'Training')
        await page.get_by_text('Klausur-Simulation').first.click(); await page.wait_for_timeout(600)
        await page.screenshot(path='p9-exam-setup.png')
        await page.get_by_role('button', name='30 min', exact=False).click()
        await page.get_by_role('button', name='Klausur starten').click(); await page.wait_for_timeout(1500)
        await page.screenshot(path='p9-exam-run.png')
        for _ in range(6):
            sk = page.get_by_role('button', name='Überspringen →')
            if await sk.count(): await sk.click(); await page.wait_for_timeout(700)
        await page.screenshot(path='p9-exam-result.png', full_page=True)
        print('errs', errs, 'width', await width(page)); await b.close()
asyncio.run(main())
