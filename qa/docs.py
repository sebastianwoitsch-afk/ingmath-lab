"""Einführung und Dokumentation bei 360 px in hell und dunkel: Bilder nach /tmp/docs, Breite, Fehler."""
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
URL='file:///home/claude/ingmath-lab/dist-single/index.html'; OUT='/tmp/docs'; os.makedirs(OUT, exist_ok=True)
bad=[]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome')
        for theme in ('light','dark'):
            pg=await b.new_page(viewport={'width':360,'height':740}); pg.on('pageerror', lambda e: bad.append(str(e)))
            await pg.goto(URL); await pg.wait_for_selector('[data-testid=onboarding]', timeout=30000)
            await pg.evaluate("t=>document.documentElement.classList.toggle('light',t==='light')",theme)
            n=await pg.locator('[data-testid=onboarding] [aria-label]').count(); k=0; shots=[]
            while True:
                await pg.wait_for_timeout(200); f=f'{OUT}/{theme}-t{k:02d}.png'; await pg.screenshot(path=f); shots.append(f)
                if await pg.evaluate('document.documentElement.scrollWidth')>360: bad.append(f'Breite Einführung {k}')
                btn=pg.locator('[data-swipe=next]')
                if 'Los geht' in await btn.inner_text(): break
                await btn.click(); k+=1
            print(theme, k+1, 'Bildschirme')
            for c in range(0,len(shots),6):
                s=Image.new('RGB',(360*6,740),'#888')
                for i,f in enumerate(shots[c:c+6]): s.paste(Image.open(f),(360*i,0))
                s.save(f'{OUT}/tour-{theme}-{c//6}.png')
            await pg.get_by_role('button', name='Dokumentation öffnen').click(); await pg.wait_for_selector('[data-testid=docs]')
            await pg.screenshot(path=f'{OUT}/{theme}-start.png')
            await pg.evaluate("document.querySelectorAll('[data-testid=docs] details').forEach(d=>d.open=true)"); await pg.wait_for_timeout(500)
            w=await pg.evaluate("(e=>[e.scrollWidth,e.clientWidth])(document.querySelector('[data-testid=docs]'))")
            if w[0]>w[1]: bad.append(f'Breite Doku {w}')
            for m in ('Neu in den','Erste Schritte','Sachaufgaben und','Themenkarten','Die Rechenstadt','Labs'):
                d=pg.locator('[data-testid=docs] details').filter(has=pg.locator('summary',has_text=m)).first
                await pg.set_viewport_size({'width':360,'height':3600}); await d.screenshot(path=f'{OUT}/{theme}-{m[:6].strip()}.png'); await pg.set_viewport_size({'width':360,'height':740})
        await b.close()
    print('\n'.join(bad) or 'ALLES OK')
asyncio.run(main())
