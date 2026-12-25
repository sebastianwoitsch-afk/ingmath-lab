"""Alle Bilder der Themenkarten ansehen: 360 px, hell und dunkel; Kontaktbögen nach /tmp/pics. Prüft Breite und Text außerhalb der Zeichnung."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
from PIL import Image
import io
URL='file:///home/claude/ingmath-lab/dist-single/index.html'
OUT='/tmp/pics'; os.makedirs(OUT, exist_ok=True)
IDS=["eq/absolute", "eq/choose", "eq/exponential", "eq/inequalities", "eq/linear", "eq/polynomial", "eq/quadratic", "eq/rational-radical", "eq/systems", "eq/word", "fn/concept", "fn/growth", "fn/hyperbolic", "fn/limits", "fn/linear-quadratic", "fn/polynomials", "fn/transformations", "fn/trigonometry", "fr/expand", "fr/factoring", "fr/fractions", "fr/rational-terms", "gr/decimals", "gr/numbers", "gr/percent", "gr/units", "ns/binary-math", "ns/systems", "pr/logarithm", "pr/powers", "pr/roots", "st/binomial", "st/combinatorics", "st/conditional", "st/laplace", "st/normal", "st/tests", "st/tree"]
ONLY=sys.argv[1:]
CHECK='''els=>els.flatMap(f=>{const s=f.querySelector('svg');const b=s.getBoundingClientRect();const t=f.firstElementChild.textContent;
 const ts=[...s.querySelectorAll('text')].filter(e=>e.textContent.trim()).map(e=>[e.textContent,e.getBoundingClientRect()]);
 const out=ts.filter(([x,r])=>r.left<b.left-1||r.right>b.right+1||r.top<b.top-1||r.bottom>b.bottom+1).map(([x])=>t+': außerhalb '+x);
 for(let i=0;i<ts.length;i++)for(let j=0;j<i;j++){const[a,p]=ts[i],[c,q]=ts[j];const w=Math.min(p.right,q.right)-Math.max(p.left,q.left),h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(w>2&&h>4)out.push(t+': überlappt '+a+' / '+c);}
 return out;})'''
async def main():
    total=0; bad=[]; shots={}
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome')
        for theme in ('dark','light'):
            ctx=await b.new_context(viewport={'width':360,'height':760}, has_touch=True, color_scheme=theme, device_scale_factor=1.5); pg=await ctx.new_page()
            pg.on('pageerror', lambda e: bad.append(str(e)))
            await pg.goto(URL); await pg.wait_for_selector('[data-testid=onboarding]', timeout=30000)
            await pg.get_by_role('button', name='Überspringen').click(); await pg.wait_for_timeout(300)
            await pg.evaluate("t=>document.documentElement.classList.toggle('light',t==='light')",theme)
            for sid in (ONLY or IDS):
                await pg.get_by_test_id('three-dot').first.click(); await pg.wait_for_timeout(100)
                for g in await pg.locator('[data-testid^=menu-group-]').all():
                    if await pg.get_by_test_id(f'menu-sheet-{sid}').count(): break
                    await g.click(); await pg.wait_for_timeout(60)
                await pg.get_by_test_id(f'menu-sheet-{sid}').click(); await pg.wait_for_selector('[data-testid=sheet-screen]'); await pg.wait_for_timeout(250)
                pics=pg.get_by_test_id('sheet-picture'); n=await pics.count(); total+=n
                if not n: bad.append(sid+' ohne Bild')
                bad+= [f'{theme} {sid} {m}' for m in await pics.evaluate_all(CHECK)]
                if not ONLY or sid in ONLY:
                    for i in range(n): shots.setdefault(theme,[]).append(Image.open(io.BytesIO(await pics.nth(i).screenshot())))
                await pg.keyboard.press('Escape'); await pg.goto(URL); await pg.wait_for_selector('[data-testid=three-dot]')
                await pg.evaluate("t=>document.documentElement.classList.toggle('light',t==='light')",theme)
        await b.close()
    for theme,ims in shots.items():
        for k in range(0,len(ims),12):
            part=ims[k:k+12]; w=max(i.width for i in part); rows=[part[r:r+4] for r in range(0,len(part),4)]
            sheet=Image.new('RGB',(w*4,sum(max(i.height for i in r) for r in rows)),'#888'); y=0
            for r in rows:
                for c,im in enumerate(r): sheet.paste(im,(c*w,y))
                y+=max(i.height for i in r)
            sheet.save(f'{OUT}/{theme}-{k//12:02d}.png')
    print(total//2,'Bilder, hell und dunkel'); print('\n'.join(bad) or 'ALLES OK')
asyncio.run(main())
