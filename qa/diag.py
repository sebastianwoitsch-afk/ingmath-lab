import asyncio
from playwright.async_api import async_playwright
URL = 'file:///home/claude/ingmath-lab/dist-single/index.html'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760})
        page = await ctx.new_page()
        errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
        await page.goto(URL); await page.wait_for_timeout(2000)
        await page.screenshot(path='diag.png')
        print('weiter', await page.get_by_role('button', name='Weiter', exact=True).count(), errs)
        await b.close()
asyncio.run(main())
