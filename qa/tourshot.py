import asyncio, sys
from playwright.async_api import async_playwright
URL='file:///home/claude/ingmath-lab/dist-single/index.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome')
        pg=await b.new_page(viewport={'width':360,'height':740})
        errs=[]; pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.goto(URL); await pg.wait_for_selector('[data-testid=onboarding]', timeout=30000)
        for k in range(15):
            await pg.wait_for_timeout(300)
            sw=await pg.evaluate('document.documentElement.scrollWidth')
            await pg.screenshot(path=f'/tmp/tour/{k:02d}.png')
            print(k, await pg.locator('[data-testid=onboarding] h2').inner_text(), 'sw', sw)
            if k<14: await pg.locator('[data-testid=onboarding] [data-swipe=next]').click()
        await pg.get_by_test_id('tour-toc').click(); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/tour/toc.png')
        await pg.locator('[data-testid=onboarding] nav button').last.click()
        await pg.get_by_role('button', name='Dokumentation öffnen').click(); await pg.wait_for_timeout(500)
        print('docs open', await pg.locator('text=Inhalt').count()>0, 'onboarding gone', await pg.locator('[data-testid=onboarding]').count()==0)
        print('errors', errs)
        await b.close()
asyncio.run(main())
