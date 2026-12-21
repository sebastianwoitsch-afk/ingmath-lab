import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        page.on('pageerror', lambda e: print('PAGEERROR', e))
        await page.goto('file:///home/claude/ingmath-lab/dist-single/index.html')
        await page.wait_for_timeout(1000)
        await page.get_by_text('Gleiche Basis multiplizieren').first.click()
        await page.wait_for_timeout(800)
        r = await page.evaluate("""() => { const b = document.querySelector('button[aria-label=Hinweis]'); const t=performance.now(); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})); return performance.now()-t; }""")
        print('dispatch ms', r)
        await page.wait_for_timeout(500)
        print((await page.locator('main, body').first.inner_text())[:600])
        await b.close()
asyncio.run(main())
