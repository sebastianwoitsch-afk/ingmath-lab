import asyncio
from playwright.async_api import async_playwright
_src = open('/home/claude/qa/phase8a.py').read()
exec(_src[:_src.index('async def main')])
async def ov(page): return await page.locator('.fixed.inset-0.z-40').count()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        page = await (await b.new_context(viewport={'width': 360, 'height': 760}, is_mobile=True, has_touch=True)).new_page()
        await page.goto(URL); await page.wait_for_timeout(1300)
        await page.get_by_role('button', name='Überspringen').click(); await page.wait_for_timeout(300)
        for sid in ['eq.absolute']:
            await tab(page, 'Training')
            btn = page.locator(f'button[data-skill="{sid}"]'); await btn.scroll_into_view_if_needed(); await btn.click(); await page.wait_for_timeout(1200)
            print(sid, await page.locator('header .text-sm').first.inner_text())
            for step in range(3):
                await page.locator('button[aria-label="Hinweis"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(300)
                print('  Hinweis', step + 1, 'overlay', await ov(page), '| übernehmen', await page.get_by_role('button', name='In Eingabe übernehmen').count())
                if await ov(page):
                    await page.screenshot(path=f'/home/claude/qa/gapdbg-{sid}.png'); break
            await page.screenshot(path='/home/claude/qa/gapdbg-hints.png', full_page=True)
            sol = page.get_by_role('button', name='Lösung zeigen')
            print('  Lösung zeigen', await sol.count())
            if await sol.count():
                await sol.first.click(); await page.wait_for_timeout(400); print('  overlay nach Lösung zeigen', await ov(page))
            await page.screenshot(path='/home/claude/qa/gapdbg-sol.png')
            break
            if await page.get_by_role('button', name='Zurück', exact=True).count():
                await page.get_by_role('button', name='Zurück', exact=True).click()
        await b.close()
asyncio.run(main())
