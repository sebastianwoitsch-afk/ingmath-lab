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
        await tab(page, 'Wissen')
        s = page.get_by_text('📋 Tafel: Werte am Einheitskreis')
        await s.scroll_into_view_if_needed(); await s.click(); await page.wait_for_timeout(600)
        await s.scroll_into_view_if_needed()
        await page.screenshot(path='/home/claude/qa/t-tafel.png')
        await tab(page, 'Labs'); await page.wait_for_timeout(400)
        await page.get_by_text('Sinus', exact=True).first.click(); await page.wait_for_timeout(800)
        await page.screenshot(path='/home/claude/qa/t-sine.png')
        print(errs); await b.close()
asyncio.run(main())
