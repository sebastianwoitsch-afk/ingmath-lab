import asyncio
from playwright.async_api import async_playwright
_src = open('/home/claude/qa/phase8a.py').read()
exec(_src[:_src.index('async def main')])
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        page.on('console', lambda m: print('CONSOLE', m.text[:200]) if 'LP' in m.text else None)
        await page.goto(URL); await page.wait_for_timeout(1300)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click(); await page.wait_for_timeout(400)
        await page.locator('button[data-skill]').first.click(); await page.wait_for_timeout(1500)
        info = await page.evaluate("""() => { const el = [...document.querySelectorAll('.math-static[data-latex]')].find(e => e.offsetParent); if (!el) return 'none'; const r = el.getBoundingClientRect(); const top = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2); return [el.dataset.latex, r.x, r.y, r.width, top && top.className, top && !!top.closest('.math-static[data-latex]')]; }""")
        print(info)
        x = info[1] + info[3] / 2; y = info[2] + 8
        await page.mouse.move(x, y); await page.mouse.down(); await page.wait_for_timeout(900); await page.mouse.up(); await page.wait_for_timeout(400)
        print('sheet mouse', await page.locator('[data-testid="symbol-sheet"]').count())
        await b.close()
asyncio.run(main())
