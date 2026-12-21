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
        await tab(page, 'Mehr')
        await page.screenshot(path='d-mehr.png')
        await page.locator('[data-testid="open-docs"]').click(); await page.wait_for_timeout(700)
        await page.screenshot(path='d-docs.png')
        await page.get_by_role('button', name='Klausur-Simulation').click(); await page.wait_for_timeout(800)
        await page.screenshot(path='d-exam.png')
        # alle Kapitel öffnen, Breite prüfen
        for _ in range(30):
            loc = page.locator('[data-testid="docs"] details:not([open]) summary')
            if not await loc.count(): break
            await loc.first.click(); await page.wait_for_timeout(80)
        await page.wait_for_timeout(500)
        await page.locator('text=Bereiche und Inhalte').first.scroll_into_view_if_needed()
        await page.screenshot(path='d-content.png')
        await page.fill('input[type=search]', 'json')
        await page.wait_for_timeout(400)
        await page.screenshot(path='d-search.png')
        print('errs', errs, 'width', await width(page))
        await b.close()
asyncio.run(main())
