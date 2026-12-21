import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/ingmath-lab/dist-single/index.html'
JS="""()=>{const g=document.querySelector('[data-keypad] .grid.flex-1'); if(!g) return null; const r=g.getBoundingClientRect(); const ks=[...g.querySelectorAll('button')].map(b=>{const q=b.getBoundingClientRect();return Math.round(q.width)+'x'+Math.round(q.height)}); return {grid:Math.round(r.width)+'x'+Math.round(r.height), keys:[...new Set(ks)], kp: Math.round(document.querySelector('[data-keypad]').getBoundingClientRect().height)}}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for w,h in [(360,760),(375,667),(390,844)]:
            ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True)
            page=await ctx.new_page()
            await page.goto(URL); await page.wait_for_timeout(1500)
            if await page.get_by_role('button',name='Überspringen').count():
                await page.get_by_role('button',name='Überspringen').click()
            # Schmierblatt-Modus starten
            btns=page.get_by_role('button', name='Schmierblatt')
            if await btns.count(): await btns.first.click()
            await page.wait_for_timeout(1500)
            for it in range(6):
                var=page.locator('[data-keypad] button', has_text='Var')
                if await var.count():
                    before=await page.evaluate(JS)
                    await var.first.dispatch_event('pointerdown'); await page.wait_for_timeout(250)
                    after=await page.evaluate(JS)
                    print(w,h,'item',it,'BEFORE',before,'AFTER',after)
                    await page.screenshot(path=f'var_{w}_{it}.png')
                    break
                # nächste Aufgabe
                for name in ['Lösung zeigen','Diese Zeile zeigen','Auflösen']:
                    bb=page.get_by_role('button',name=name)
                    for _ in range(6):
                        if not await bb.count(): break
                        await bb.first.click(); await page.wait_for_timeout(200)
                nx=page.get_by_role('button',name='Weiter',exact=True)
                if await nx.count(): await nx.last.click(); await page.wait_for_timeout(800)
            await ctx.close()
        await b.close()
asyncio.run(main())
