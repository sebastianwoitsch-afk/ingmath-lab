import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/ingmath-lab/dist-single/index.html'
JS="""()=>{const kp=document.querySelector('[data-keypad]'); if(!kp) return null; const g=kp.querySelector('.grid.flex-1'); const ks=[...g.querySelectorAll('button')].map(b=>{const q=b.getBoundingClientRect();return Math.round(q.width)+'x'+Math.round(q.height)}); const tabs=[...kp.querySelectorAll('.w-11 button')].map(b=>Math.round(b.getBoundingClientRect().height)); return {grid:Math.round(g.getBoundingClientRect().height), keys:[...new Set(ks)], tabs, kp: Math.round(kp.getBoundingClientRect().height)}}"""
async def run(b, skill, w=360, h=760):
    ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=True,has_touch=True)
    page=await ctx.new_page()
    await page.goto(URL); await page.wait_for_timeout(1500)
    if await page.get_by_role('button',name='Überspringen').count():
        await page.get_by_role('button',name='Überspringen').click(); await page.wait_for_timeout(300)
    loc=page.get_by_text(skill, exact=True)
    if not await loc.count():
        await page.get_by_role('button',name='Dashboard').click(); await page.wait_for_timeout(500)
        loc=page.get_by_text(skill, exact=True)
    print(skill, 'found', await loc.count())
    if not await loc.count(): await ctx.close(); return
    await loc.first.click(); await page.wait_for_timeout(1200)
    var=page.locator('[data-keypad] button', has_text='Var')
    print(' var tab', await var.count())
    if await var.count():
        print(' BEFORE', await page.evaluate(JS))
        await var.first.dispatch_event('pointerdown'); await page.wait_for_timeout(300)
        print(' AFTER ', await page.evaluate(JS))
        await page.screenshot(path=f'var_{skill[:6]}.png')
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for s in ['Formeln umstellen','Bruchterme addieren','Gleichungssysteme 2×2']:
            await run(b,s)
        await b.close()
asyncio.run(main())
