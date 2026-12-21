import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        page = await (await b.new_context(viewport={'width': 360, 'height': 760})).new_page()
        await page.goto('file:///home/claude/ingmath-lab/dist-single/index.html'); await page.wait_for_timeout(1300)
        await page.get_by_role('button', name='Überspringen').click(); await page.wait_for_timeout(300)
        await page.get_by_role('button', name='Wissen', exact=True).click(); await page.wait_for_timeout(500)
        print(await page.locator('main').inner_text())
        await page.screenshot(path='dbg61.png')
        await b.close()
asyncio.run(main())
