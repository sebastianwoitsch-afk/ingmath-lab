import asyncio
from playwright.async_api import async_playwright
_src = open('/home/claude/qa/sweep_skills.py').read()
exec(_src[:_src.rindex('async def main')])

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errs = []
        page.on('pageerror', lambda e: errs.append(str(e)))
        await page.goto(URL); await page.wait_for_timeout(1300)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click(); await page.wait_for_timeout(400)
        for sid in ['fn.rational', 'fn.limits', 'fn.continuity', 'fn.epsilon-delta', 'fn.bijective']:
            await tab(page, 'Training')
            btn = page.locator(f'button[data-skill="{sid}"]')
            await btn.scroll_into_view_if_needed(); await btn.click(); await page.wait_for_timeout(1200)
            for n in range(3):
                if not await page.locator('button[aria-label="Sitzung beenden"]').count(): break
                head = (await page.locator('header .text-sm').first.inner_text())
                if head.startswith('Fertig'): break
                tb = page.get_by_role('button', name='📋 Einheitskreis-Tafel')
                if await tb.count():
                    try:
                        await tb.first.click(timeout=3000); await page.wait_for_timeout(400)
                    except Exception as e:
                        print('tafel', e)
                if not head.startswith('Gesetzeskarte'):
                    await page.screenshot(path=f'/home/claude/qa/fn-{sid}-{n}.png', full_page=True)
                try:
                    await asyncio.wait_for(advance(page), 40)
                except Exception as e:
                    print('advance', sid, e); break
            await page.goto(URL); await page.wait_for_timeout(1200)
        # Labs
        await tab(page, 'Labs')
        await page.wait_for_timeout(500)
        for name in ['Rationale Funktionen', 'ε-δ']:
            l = page.get_by_text(name, exact=True)
            if await l.count():
                await l.first.click(); await page.wait_for_timeout(800)
                await page.screenshot(path=f'/home/claude/qa/fn-lab-{name}.png', full_page=True)
                await page.go_back(); await page.wait_for_timeout(500)
        await tab(page, 'Wissen')
        st = page.get_by_text('📈 Steckbriefe der Grundfunktionen')
        await st.scroll_into_view_if_needed(); await st.click(); await page.wait_for_timeout(700)
        await st.scroll_into_view_if_needed()
        await page.screenshot(path='/home/claude/qa/fn-steckbrief.png')
        print('errors', errs)
        await b.close()
asyncio.run(main())
