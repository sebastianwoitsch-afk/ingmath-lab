import asyncio
from playwright.async_api import async_playwright
_src = open('/home/claude/qa/phase8a.py').read()
exec(_src[:_src.index('async def main')])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        page = await (await b.new_context(viewport={'width': 360, 'height': 760}, is_mobile=True, has_touch=True)).new_page()
        await page.goto(URL); await page.wait_for_timeout(1300)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click(); await page.wait_for_timeout(300)
        await tab(page, 'Wissen')
        for code in ['S1', 'Q3', 'Q4', 'T4', 'K1', 'B2']:
            await page.fill('input[type=search]', code); await page.wait_for_timeout(300)
            c = page.locator('button:has(span.w-9)', has_text=code).first
            await c.click(); await page.wait_for_timeout(400)
            clip = await page.evaluate("(() => { const el = document.querySelector('.fixed.inset-0.z-40 [class*=\"border-accent/30\"] .math-static'); return el ? [el.scrollWidth - el.clientWidth, el.style.fontSize, el.dataset.latex.slice(0,40), el.innerHTML.includes('aligned') || el.querySelectorAll('.ML__base').length] : null })()")
            print(code, clip)
            await page.screenshot(path=f'/home/claude/qa/clip-{code}.png')
            await page.locator('button[aria-label="Karte schließen"]').click(); await page.wait_for_timeout(300)
        await b.close()
asyncio.run(main())
