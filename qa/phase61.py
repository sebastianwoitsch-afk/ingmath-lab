"""Phase 6.1: Einführung, Zurück-Geste, Rückfrage, Fortsetzen mit Entwurf, Wischen, Formelgröße – 360 px."""
import asyncio
from playwright.async_api import async_playwright

URL = 'file:///home/claude/ingmath-lab/dist-single/index.html'
OUT = '/home/claude/qa'


async def key(page, label):
    await page.locator(f'button[aria-label="{label}"]').last.dispatch_event('pointerdown')
    await page.wait_for_timeout(60)


async def swipe(page, x0, x1, y=400):
    await page.evaluate("""([x0, x1, y]) => {
      const el = document.elementFromPoint(x0, y);
      const opts = (x) => ({ bubbles: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch' });
      el.dispatchEvent(new PointerEvent('pointerdown', opts(x0)));
      el.dispatchEvent(new PointerEvent('pointerup', opts(x1)));
    }""", [x0, x1, y])
    await page.wait_for_timeout(400)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(f'PAGEERROR: {e}'))
        page.on('console', lambda m: errors.append(f'{m.type}: {m.text[:300]}') if m.type == 'error' and 'relative paths' not in m.text and not m.text.startswith('[    at') else None)
        await page.goto(URL)
        await page.wait_for_timeout(1300)

        # ── Einführung
        print('ONBOARDING', await page.get_by_role('dialog', name='Einführung').count())
        await page.screenshot(path=f'{OUT}/p61-01-intro.png')
        await swipe(page, 280, 100)
        print('SLIDE AFTER SWIPE', await page.get_by_text('2 von 3').count())
        await page.get_by_role('dialog', name='Einführung').get_by_role('button', name='Weiter', exact=True).click()
        await page.wait_for_timeout(300)
        await page.get_by_role('button', name='Los geht’s').click()
        await page.wait_for_timeout(500)
        print('ONBOARDING GONE', await page.get_by_role('dialog', name='Einführung').count() == 0)

        # ── Sitzung starten, eine Zeile + halbe Zeile, dann Zurück-Geste
        tile = page.get_by_text('Schmierblatt', exact=True).first
        await tile.click()
        await tile.click()
        await page.wait_for_timeout(1200)
        hdr = (await page.locator('header').first.inner_text()).replace('\n', ' | ')
        print('SESSION', hdr)
        has_field = await page.locator('math-field').count()
        if has_field and 'Schmierblatt' in hdr:
            await page.evaluate("document.querySelector('math-field').value='1'")
            await key(page, 'Prüfen')
            await page.wait_for_timeout(700)
            await page.evaluate("const f=document.querySelector('math-field'); f.value='2+2'; f.dispatchEvent(new Event('input',{bubbles:true}))")
            await page.wait_for_timeout(200)
        await page.go_back()
        await page.wait_for_timeout(500)
        print('CONFIRM AFTER BACK', await page.get_by_role('dialog', name='Sitzung beenden?').count())
        await page.screenshot(path=f'{OUT}/p61-10-confirm.png')
        await page.get_by_role('button', name='Weiter üben').click()
        await page.wait_for_timeout(300)
        print('STILL IN SESSION', await page.locator('button[aria-label="Sitzung beenden"]').count())
        await page.go_back()
        await page.wait_for_timeout(500)
        await page.get_by_role('button', name='Beenden', exact=True).click()
        await page.wait_for_timeout(600)
        print('RESUME CARD', await page.get_by_text('Weiter, wo du warst').count())
        await page.screenshot(path=f'{OUT}/p61-11-resume-card.png')

        # ── Neu laden: Fortsetzen mit Entwurf
        await page.reload()
        await page.wait_for_timeout(1500)
        print('RESUME CARD AFTER RELOAD', await page.get_by_text('Weiter, wo du warst').count())
        await page.get_by_role('button', name='Fortsetzen').click()
        await page.wait_for_timeout(1500)
        hdr2 = (await page.locator('header').first.inner_text()).replace('\n', ' | ')
        print('RESUMED', hdr2, 'SAME' if hdr2 == hdr else 'DIFF')
        if has_field and 'Schmierblatt' in hdr:
            print('RESTORED LINES', await page.locator('ol li').count() - 1, 'FIELD', await page.evaluate("document.querySelector('math-field')?.value"))
        await page.screenshot(path=f'{OUT}/p61-12-resumed.png', full_page=True)
        await page.locator('button[aria-label="Sitzung beenden"]').click()
        await page.wait_for_timeout(300)
        await page.get_by_role('button', name='Beenden', exact=True).click()
        await page.wait_for_timeout(500)

        # ── Wissen: Karte öffnen, wischen, Zurück-Geste schließt nur die Karte
        await page.get_by_role('button', name='Wissen', exact=True).click()
        await page.wait_for_timeout(400)
        await page.get_by_text('P1', exact=True).first.click()
        await page.wait_for_timeout(500)
        t1 = await page.locator('header').last.inner_text()
        await swipe(page, 300, 100)
        t2 = await page.locator('header').last.inner_text()
        print('SWIPE CARD', t1.split('\n')[1] if '\n' in t1 else t1, '->', t2.split('\n')[1] if '\n' in t2 else t2)
        await page.go_back()
        await page.wait_for_timeout(400)
        print('BACK TO WISSEN', await page.locator('h1').first.inner_text())
        await page.go_back()
        await page.wait_for_timeout(400)
        print('BACK TO TRAINING', await page.locator('h1').first.inner_text())

        # ── Formelgröße
        await page.get_by_role('button', name='Mehr', exact=True).click()
        await page.wait_for_timeout(300)
        await page.get_by_role('button', name='Sehr groß').click()
        await page.wait_for_timeout(300)
        print('MATH SCALE', await page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--math-scale')"))
        await page.screenshot(path=f'{OUT}/p61-20-settings.png', full_page=True)
        print('WIDTH', await page.evaluate('document.documentElement.scrollWidth'))
        print('ERRORS', errors)
        await b.close()

asyncio.run(main())
