import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/ingmath-lab/dist-single/index.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        ctx=await b.new_context(viewport={'width':360,'height':760},device_scale_factor=2,is_mobile=True,has_touch=True)
        page=await ctx.new_page()
        await page.goto(URL); await page.wait_for_timeout(1500)
        if await page.get_by_role('button',name='Überspringen').count():
            await page.get_by_role('button',name='Überspringen').click()
        await page.get_by_role('button',name='Eigene Aufgabe lösen').click(); await page.wait_for_timeout(500)
        async def sizes():
            return await page.evaluate("[...document.querySelectorAll('[data-keypad] button')].slice(0,12).map(b=>Math.round(b.getBoundingClientRect().height)+'x'+Math.round(b.getBoundingClientRect().width))")
        print('before', await sizes())
        await page.locator('[data-keypad] button', has_text='Var').dispatch_event('pointerdown'); await page.wait_for_timeout(300)
        print('after', await sizes())
        await page.screenshot(path='var.png')
        await b.close()
asyncio.run(main())
