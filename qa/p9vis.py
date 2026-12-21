import asyncio
from playwright.async_api import async_playwright
_src = open('/home/claude/qa/sweep_skills.py').read()
exec(_src[:_src.rindex('async def main')])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        await page.goto(URL); await page.wait_for_timeout(1300)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click(); await page.wait_for_timeout(400)
        for sid in ['eq.pq', 'eq.ineq-linear']:
            await tab(page, 'Training')
            btn = page.locator(f'button[data-skill="{sid}"]'); await btn.scroll_into_view_if_needed(); await btn.click(); await page.wait_for_timeout(1200)
            for _ in range(4):
                rv = page.get_by_role('button', name='Lösung zeigen')
                if await rv.count():
                    await rv.first.click(); await page.wait_for_timeout(500)
                    vp = page.locator('[data-testid="visual-panel"]')
                    await vp.locator('summary').click(); await page.wait_for_timeout(500)
                    await vp.scroll_into_view_if_needed()
                    await vp.screenshot(path=f'p9v-{sid}.png')
                    break
                await advance(page)
            await page.goto(URL); await page.wait_for_timeout(1200)
        await tab(page, 'Training')
        btn = page.locator('button[data-skill="fn.rational"]'); await btn.scroll_into_view_if_needed(); await btn.click(); await page.wait_for_timeout(1200)
        print([await x.inner_text() for x in await page.locator('button.term-link').all()])
        await b.close()
asyncio.run(main())
