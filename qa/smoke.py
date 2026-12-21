import sys, asyncio
from playwright.async_api import async_playwright
URL = 'file:///home/claude/ingmath-lab/dist-single/index.html'
OUT = '/home/claude/qa'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errors = []
        page.on('console', lambda m: errors.append(f'{m.type}: {m.text}') if m.type in ('error','warning') else None)
        page.on('pageerror', lambda e: errors.append(f'PAGEERROR: {e}'))
        await page.goto(URL)
        await page.wait_for_timeout(1500)
        await page.screenshot(path=f'{OUT}/01-home.png')
        # horizontales Scrollen?
        sw = await page.evaluate('document.documentElement.scrollWidth')
        print('scrollWidth', sw)
        # Modus Schmierblatt starten
        await page.get_by_text('Schmierblatt', exact=True).first.click()
        await page.get_by_text('Schmierblatt', exact=True).first.click()
        await page.wait_for_timeout(1200)
        await page.screenshot(path=f'{OUT}/02-scratchpad.png')
        print('ERRORS', errors)
        await b.close()
asyncio.run(main())
