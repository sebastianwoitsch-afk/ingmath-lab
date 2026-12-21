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
        await tab(page, 'Training')
        await page.locator('button', has_text='Eigene Aufgabe lösen').first.click(); await page.wait_for_timeout(600)
        await set_field(page, '\\frac{x^2+1}{x-1}')
        await page.wait_for_timeout(400)
        await page.get_by_role('button', name='Lösung anzeigen').click(); await page.wait_for_timeout(1500)
        await page.screenshot(path='solver-rational.png', full_page=True)
        print(errs, await width(page)); await b.close()
asyncio.run(main())
