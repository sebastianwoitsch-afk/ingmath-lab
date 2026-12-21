import asyncio
from playwright.async_api import async_playwright
URL='file:///home/claude/ingmath-lab/dist-single/index.html'
async def key(page,label):
    await page.locator(f'button[aria-label="{label}"]').last.dispatch_event('pointerdown'); await page.wait_for_timeout(60)
async def val(page): return await page.evaluate("document.querySelector('math-field').value")
async def clear(page): await page.evaluate("document.querySelector('math-field').value=''")
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        ctx=await b.new_context(viewport={'width':360,'height':760},is_mobile=True,has_touch=True)
        page=await ctx.new_page(); await page.goto(URL); await page.wait_for_timeout(1200)
        if await page.get_by_role('button',name='Überspringen').count(): await page.get_by_role('button',name='Überspringen').click()
        await page.get_by_role('button', name='S7 Zuverlässigkeit von').click(); await page.wait_for_timeout(1300)
        for _ in range(4):
            hdr=await page.locator('header').first.inner_text()
            if 'Schmierblatt' in hdr: break
            await page.locator('button[aria-label="Sitzung beenden"]').click(); await page.wait_for_timeout(300)
            if await page.get_by_role('button',name='Beenden',exact=True).count(): await page.get_by_role('button',name='Beenden',exact=True).click()
            await page.wait_for_timeout(400)
            await page.get_by_role('button', name='S7 Zuverlässigkeit von').click(); await page.wait_for_timeout(1300)
        print('HDR', (await page.locator('header').first.inner_text()).replace('\n',' | '))
        await page.locator('math-field').click()
        for k in ['0','Dezimalkomma','2','5']: await key(page,k)
        print('KOMMA-TASTE', repr(await val(page)))
        await clear(page); await page.locator('math-field').click()
        await page.keyboard.type('0,25'); print('TASTATUR', repr(await val(page)))
        await clear(page); await page.locator('math-field').click()
        for k in ['2','5','Prozent']: await key(page,k)
        print('PROZENT', repr(await val(page)))
        await clear(page); await page.locator('math-field').click()
        for k in ['5','Fakultät']: await key(page,k)
        print('FAKULTÄT', repr(await val(page)))
        await clear(page); await page.locator('math-field').click()
        await key(page,'n über k'); await key(page,'5'); print('BINOM', repr(await val(page)))
        await clear(page); await page.locator('math-field').click()
        await key(page,'Wahrscheinlichkeit von'); await key(page,'Ereignis A') if await page.locator('button[aria-label="Ereignis A"]').count() else None
        print('P-TASTE', repr(await val(page)))
        for txt in ['P(A|B)', 'P(A)', '1-P(E)', '0.25']:
            await clear(page); await page.locator('math-field').click(); await page.keyboard.type(txt); await page.wait_for_timeout(100); print('TIPPEN', txt, repr(await val(page)))
        await clear(page); await page.locator('math-field').click()
        await page.locator('button:has-text("P(A)")').first.dispatch_event('pointerdown'); await page.wait_for_timeout(100)
        for k in ['Wahrscheinlichkeit von','Ereignis A','unter der Bedingung','Ereignis B']: await key(page,k)
        print('EREIGNIS-SEITE', repr(await val(page)))
        await clear(page); await page.locator('math-field').click()
        for k in ['Wahrscheinlichkeit von','Gegenereignis','Ereignis A']: await key(page,k)
        print('GEGEN', repr(await val(page)))
        vars_= await page.locator('button[aria-label^="Variable"]').all_inner_texts(); print('VAR-TASTEN', vars_)
        await b.close()
asyncio.run(main())
