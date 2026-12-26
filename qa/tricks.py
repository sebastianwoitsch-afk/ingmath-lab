"""p33: Die sechs Häuser der Rechenhilfen stehen in der Stadt, lassen sich schnuppern und bleiben auf „Test“. Dazu Karten und Themenkarten bei 360 px. Bilder nach /tmp/tricks."""
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
import time
OUT = '/tmp/tricks'; os.makedirs(OUT, exist_ok=True)
NEW = [('fr', 'fr.fraction-compare', 'Brüche vergleichen'), ('fr', 'fr.factor-middle', 'Mitte und Abstand'), ('fr', 'fr.factor-leading', 'Faktorisieren mit Zahl vor x²'), ('pr', 'pr.pythagoras', 'Pythagoras-Zahlen'), ('gr', 'gr.quick-times', 'Schnell malnehmen'), ('gr', 'gr.mean', 'Mittelwert im Kopf')]
async def main():
    async with async_playwright() as p:
        b, page = await new(p, 'dark'); now = int(time.time() * 1000)
        rows = [row(i, 40, now + 9 * DAY, now) for i in ('fr.fraction-reduce', 'fr.distribute', 'fr.factor-common', 'fr.factor-vieta', 'pr.power-definition', 'pr.root-definition', 'gr.signed', 'gr.decimals')]
        await page.evaluate(SEED, [rows, {'settings': {'skillStatus': {i: 'test' for _, i, _ in NEW}}}]); await page.reload(); await page.wait_for_timeout(1000)
        await stadt(page); await scenes(page)
        await page.get_by_role('button', name='Stadt gründen').click(); await page.wait_for_timeout(700); await scenes(page)
        await page.screenshot(path=f'{OUT}/stadt.png')
        for d, i, title in NEW:
            await stadt(page); await scenes(page); await page.locator(f'[data-district="{d}"]').first.click(); await page.wait_for_timeout(500)
            h = page.locator(f'[data-skill="{i}"], [data-house="{i}"], button[aria-label*="{title}"]').first
            if not await h.count(): check(False, i + ' Haus'); await page.screenshot(path=f'{OUT}/{i}.png'); print(await page.locator('button').evaluate_all('b => b.map(x => x.getAttribute("aria-label") || x.innerText).slice(0, 40)')); continue
            await h.scroll_into_view_if_needed(); await page.screenshot(path=f'{OUT}/{i}-viertel.png'); await h.click(); await page.wait_for_timeout(500); await page.screenshot(path=f'{OUT}/{i}-haus.png')
            t = page.get_by_test_id('trial'); check(await t.count() == 1, i + ' lässt sich schnuppern')
            if await t.count():
                await t.click(); await page.wait_for_timeout(700)
                k = page.get_by_role('button', name='Kenne ich schon – zur Aufgabe')
                if await k.count(): await k.click(); await page.wait_for_timeout(300)
                ex = await page.evaluate("JSON.parse(localStorage.getItem('ingmath.session.v1')||'{}').exercise"); check(bool(ex) and i in ex['skills'], i + ' Aufgabe läuft', ex and ex['instruction']); await page.screenshot(path=f'{OUT}/{i}-aufgabe.png')
                await page.evaluate("localStorage.removeItem('ingmath.session.v1')"); await page.reload(); await page.wait_for_timeout(1000); st = await page.evaluate(READ); check(st['settings']['skillStatus'].get(i) == 'test' and i not in (st['settings'].get('accepted') or []), i + ' bleibt auf Test'); continue
            print(i, (await page.locator('[role="dialog"]').last.inner_text())[:300].replace('\n', ' | ') if await page.locator('[role="dialog"]').count() else '-')
            await page.keyboard.press('Escape'); await page.wait_for_timeout(200)
            x = page.get_by_role('button', name='Schließen')
            if await x.count(): await x.last.click(); await page.wait_for_timeout(200)
        check(not page.errs, 'keine Konsolenfehler', page.errs[:3]); await b.close(); print('ALLES OK' if not bad else f'FEHLER: {len(bad)}')
asyncio.run(main())
