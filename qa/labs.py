import re as _re, asyncio
_c = open('/home/claude/ingmath-lab/qa/levels.py').read(); exec(_c[:_c.index('\nasync def main')])
OVER = """() => [...document.querySelectorAll('svg[viewBox] text')].map(t => { const s = t.ownerSVGElement.getBoundingClientRect(), r = t.getBoundingClientRect(); return [t.textContent, Math.round(s.left - r.left), Math.round(r.right - s.right), Math.round(r.bottom - s.bottom), Math.round(s.top - r.top)]; }).filter(x => x.slice(1).some(v => v > 1))"""
async def main():
    async with async_playwright() as p:
        b, page = await new(p, 'light'); await page.reload(); await page.wait_for_timeout(1500)
        for t in ('Später','Überspringen','Verwerfen'):
            g = page.get_by_role('button', name=t)
            if await g.count(): await g.first.click(); await page.wait_for_timeout(300)
        await page.get_by_role('button', name='Mehr').last.click(); await page.wait_for_timeout(400)
        await page.get_by_text('Labs', exact=False).first.click(); await page.wait_for_timeout(600)
        names = ['Faktorkette','Wurzel','Potenztreppe','Logarithmus','Bruch','Fläche','Waage','Parabel','Zahlenstrahl','Newton','Baum','Vierfelder','Galton','Glockenkurve','Test','Bit','Transform','Umkehr','Wachstum','Sinus','Rational','Epsilon','ε']
        titles = ["Waage", "Newton und Bisektion", "Zahlenstrahl", "Parabel", "Flächenmodell", "Bruchgitter", "ε-δ", "Wachstum", "Umkehrfunktion", "Rationale Funktionen", "Sinus", "Transformationen", "Bits und Stellenwerte", "Faktor-Kette", "Logarithmus zählt Faktoren", "Potenztreppe", "Wurzel-Quadrat", "Glockenkurve (Normalverteilung)", "Vierfeldertafel und Bayes", "Galtonbrett (Binomialverteilung)", "Hypothesentest (α und β)", "Baumdiagramm (Urne)"]
        seen = 0; bad = set()
        for t in titles:
            g = page.locator('button', has_text=t).first
            try: await g.click(timeout=800)
            except Exception: continue
            await page.wait_for_timeout(200)
            if not await page.locator('input[type=range]').count():
                continue
            seen += 1; n = await page.locator('input[type=range]').count()
            for v in (None, 0, 1, 0.3, 0.8):
                if v is not None: await page.evaluate("(v) => document.querySelectorAll('input[type=range]').forEach(e => { const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; s.call(e, +e.min + v * (e.max - e.min)); e.dispatchEvent(new Event('input', {bubbles:true})); })", v)
                await page.wait_for_timeout(120)
                for x in await page.evaluate(OVER): bad.add((t, str(x)))
            await page.screenshot(path=f'/tmp/laball-{seen}.png'); await page.get_by_role('button', name='Zurück').first.click(); await page.wait_for_timeout(200)
        print('Labs', seen); [print(x) for x in sorted(bad)]
        await b.close()
asyncio.run(main())
