"""Phase 6: Bruchgleichung mit D- und L-Zeile, Ungleichung, Formelsammlung, Labs – 360 px."""
import asyncio, json
from playwright.async_api import async_playwright

URL = 'file:///home/claude/ingmath-lab/dist-single/index.html'
OUT = '/home/claude/qa'


async def key(page, label):
    await page.locator(f'button[aria-label="{label}"]').last.dispatch_event('pointerdown')
    await page.wait_for_timeout(60)


async def typed(page, latex):
    await page.evaluate("(l) => { const f = [...document.querySelectorAll('math-field')].at(-1); f.value = l; }", latex)
    await key(page, 'Prüfen')
    await page.wait_for_timeout(900)


async def width(page, tag):
    print(f'WIDTH {tag}', await page.evaluate('document.documentElement.scrollWidth'))


async def label(page):
    return await page.evaluate("() => { const f = [...document.querySelectorAll('math-field')].at(-1); return f ? f.parentElement.previousElementSibling?.textContent ?? '' : '' }")


SEED = """(rows) => new Promise((res, rej) => {
  const r = indexedDB.open('ingmath-lab');
  r.onsuccess = () => { const db = r.result; const tx = db.transaction('skillStates', 'readwrite');
    for (const row of rows) tx.objectStore('skillStates').put(row);
    tx.oncomplete = () => res(true); tx.onerror = () => rej(tx.error); };
  r.onerror = () => rej(r.error); })"""


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 360, 'height': 760}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = await ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(f'PAGEERROR: {e}'))
        page.on('console', lambda m: errors.append(f'{m.type}: {m.text[:300]}') if m.type == 'error' and 'relative paths' not in m.text and not m.text.startswith('[    at') else None)
        await page.goto(URL)
        await page.wait_for_timeout(1200)
        if await page.get_by_role('button', name='Überspringen').count():
            await page.get_by_role('button', name='Überspringen').click()
            await page.wait_for_timeout(300)
        now = await page.evaluate('Date.now()')
        state = lambda sid: {'skillId': sid, 'fsrs': {'phase': 'review', 'stability': 15, 'difficulty': 5, 'due': now + 5 * 86400000, 'lastReview': now - 86400000, 'reps': 3, 'lapses': 0, 'learningStep': 0}, 'unlockedAt': now, 'updatedAt': now}
        await page.evaluate(SEED, [state('eq.rational'), state('eq.ineq-linear'), state('eq.pq')])
        await page.reload()
        await page.wait_for_timeout(1200)
        print('FORMELSAMMLUNG TILE', await page.get_by_text('Formelsammlung', exact=True).count())
        await page.screenshot(path=f'{OUT}/p6-01-home.png', full_page=True)

        # ── Bruchgleichung: D-Zeile Pflicht
        await page.get_by_text('Bruchgleichungen', exact=True).first.click()
        await page.wait_for_timeout(1000)
        print('HEADER', (await page.locator('header').first.inner_text()).replace('\n', ' | '))
        print('START', (await page.locator('li').first.inner_text()).replace('\n', ' '))
        print('LABEL', await label(page))
        await typed(page, 'x=3')
        print('NOTE D FIRST', await page.get_by_text('Zuerst die Definitionsmenge').count())
        await typed(page, 'D=\\mathbb{R}')
        await page.screenshot(path=f'{OUT}/p6-10-domain-wrong.png', full_page=True)
        print('SETCOMP', await page.locator('svg[aria-label^="Lösungsmengen"]').count())
        # richtige Lösung über die Hinweisleiter (auch für D und L)
        seen_l = False
        for _ in range(16):
            lab = await label(page)
            if await page.get_by_text('Geschafft').count():
                break
            if 'Lösungsmenge' in lab and not seen_l:
                seen_l = True
                await typed(page, 'L=\\{\\}')
                await page.screenshot(path=f'{OUT}/p6-12-rational-wrong-L.png', full_page=True)
            for _ in range(3):
                await key(page, 'Hinweis')
            await page.wait_for_timeout(200)
            btn = page.get_by_role('button', name='In Eingabe übernehmen')
            if not await btn.count():
                break
            await btn.click()
            await key(page, 'Prüfen')
            await page.wait_for_timeout(900)
        print('LABEL NOW', await label(page), 'SOLVED', await page.get_by_text('Geschafft').count())
        await page.screenshot(path=f'{OUT}/p6-11-rational.png', full_page=True)
        await width(page, 'rational')
        await page.locator('button[aria-label="Sitzung beenden"]').click()
        await page.wait_for_timeout(250)
        if await page.get_by_role('button', name='Beenden', exact=True).count():
            await page.get_by_role('button', name='Beenden', exact=True).click()
        await page.wait_for_timeout(400)

        # ── Lineare Ungleichung: L als Intervall
        await page.get_by_text('Lineare Ungleichungen', exact=True).first.click()
        await page.wait_for_timeout(1000)
        print('HEADER2', (await page.locator('header').first.inner_text()).replace('\n', ' | '))
        for _ in range(8):
            if 'Lösungsmenge' in await label(page):
                break
            for _ in range(3):
                await key(page, 'Hinweis')
            await page.wait_for_timeout(200)
            btn = page.get_by_role('button', name='In Eingabe übernehmen')
            if not await btn.count():
                break
            await btn.click()
            await key(page, 'Prüfen')
            await page.wait_for_timeout(900)
        print('LABEL INEQ', await label(page))
        await typed(page, 'L=\\{\\}')
        await page.screenshot(path=f'{OUT}/p6-20-ineq-wrong-L.png', full_page=True)
        await page.get_by_role('button', name='Lösung zeigen').click()
        await page.wait_for_timeout(400)
        await page.screenshot(path=f'{OUT}/p6-21-ineq-solution.png', full_page=True)
        await width(page, 'ineq')
        await page.locator('button[aria-label="Sitzung beenden"]').click()
        await page.wait_for_timeout(250)
        if await page.get_by_role('button', name='Beenden', exact=True).count():
            await page.get_by_role('button', name='Beenden', exact=True).click()
        await page.wait_for_timeout(400)

        # ── Formelsammlung
        await page.get_by_text('Formelsammlung', exact=True).click()
        await page.wait_for_timeout(800)
        kinds = []
        for i in range(6):
            hdr = (await page.locator('header').first.inner_text()).replace('\n', ' | ')
            chip = await page.locator('span.rounded-full').first.inner_text() if await page.locator('span.rounded-full').count() else '?'
            kinds.append(chip)
            await page.screenshot(path=f'{OUT}/p6-3{i}-law.png', full_page=True)
            if await page.get_by_role('button', name='Wahr', exact=True).count():
                await page.get_by_role('button', name='Wahr', exact=True).click()
            elif await page.locator('math-field').count():
                await typed(page, '1')
                if not await page.get_by_role('button', name='Weiter').count():
                    await typed(page, '2')
            else:
                btns = page.locator('main button, div.flex-1 button.w-full')
                n = await page.locator('button.rounded-xl.border').count()
                for k in range(n):
                    bb = page.locator('button.rounded-xl.border').nth(k)
                    if await bb.is_enabled():
                        await bb.click()
                        await page.wait_for_timeout(80)
            await page.wait_for_timeout(300)
            w = page.get_by_role('button', name='Weiter')
            if await w.count():
                await w.click()
                await page.wait_for_timeout(500)
            if await page.get_by_text('Formelsammlung geschafft').count():
                break
        print('LAW KINDS', kinds)
        await page.screenshot(path=f'{OUT}/p6-39-law-done.png', full_page=True)
        await width(page, 'laws')
        await page.get_by_role('button', name='Zurück').click()
        await page.wait_for_timeout(300)

        # ── Dashboard-Zeile
        await page.get_by_role('button', name='Dashboard', exact=True).click()
        await page.wait_for_timeout(400)
        print('DASH LAWS', await page.get_by_text('Formelsammlung:').count())
        await page.screenshot(path=f'{OUT}/p6-40-dashboard.png', full_page=True)

        # ── Labs
        await page.get_by_role('button', name='Labs', exact=True).click()
        await page.wait_for_timeout(300)
        for name in ['Waage', 'Parabel', 'Zahlenstrahl']:
            await page.get_by_text(name, exact=True).first.click()
            await page.wait_for_timeout(600)
            await page.screenshot(path=f'{OUT}/p6-5-{name}.png', full_page=True)
            await width(page, name)
            await page.get_by_role('button', name='Zurück').first.click()
            await page.wait_for_timeout(300)

        print('ERRORS', errors)
        await b.close()

asyncio.run(main())
