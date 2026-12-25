"""Zufallsklicker: tippt auf sichtbare Knöpfe, sucht Abstürze, Konsolenfehler, leere Bildschirme und zu breite Seiten. Aufruf: monkey.py <seed> <minuten>"""
import asyncio, random, sys, time, collections
from playwright.async_api import async_playwright
sys.path.insert(0, '/home/claude/ingmath-lab/qa')
URL='file:///home/claude/ingmath-lab/dist-single/index.html'
seed=int(sys.argv[1]); T=float(sys.argv[2])*60; rnd=random.Random(seed)
SKIP=('zurücksetzen','löschen','importieren','exportieren','Datei','Dateien','Sicherung','Serlo','Wikipedia','Wikibooks','Nach neuer Version')
async def main():
    issues=collections.Counter(); trail=collections.deque(maxlen=8); clicks=0; seen=collections.Counter()
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome'); ctx=await b.new_context(viewport={'width':360,'height':740}, has_touch=True, color_scheme='dark' if seed%2 else 'light')
        async def fresh():
            pg=await ctx.new_page(); pg.set_default_timeout(6000)
            async def dlg(d): issues.update([f'Dialog {d.message[:60]}']); await d.dismiss()
            pg.on('dialog', lambda d: asyncio.ensure_future(dlg(d)))
            pg.on('pageerror', lambda e: issues.update([f'ABSTURZ {str(e)[:200]} | {" > ".join(trail)}']))
            pg.on('console', lambda m: issues.update([f'Konsole {m.text[:200]} | {" > ".join(list(trail)[-3:])}']) if m.type=='error' and 'relative paths' not in m.text and not m.text.startswith('[    at') and 'ERR_' not in m.text else None)
            await pg.goto(URL); await pg.wait_for_timeout(900)
            s=pg.get_by_role('button', name='Überspringen')
            if await s.count(): await s.first.click(); await pg.wait_for_timeout(200)
            return pg
        pg=await fresh(); t0=time.time()
        while time.time()-t0<T:
            try:
              async with asyncio.timeout(8):
                els=await pg.evaluate("""()=>{const v=[...document.querySelectorAll('button,summary,[role=button],input[type=checkbox],a')].map((e,i)=>{const r=e.getBoundingClientRect();const c=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {i,x:r.x+r.width/2,y:r.y+r.height/2,t:(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,40),ok:r.width>4&&r.height>4&&!e.disabled&&c&&(e.contains(c)||c.contains(e))&&e.tagName!='A'}});return v.filter(o=>o.ok)}""")
                els=[e for e in els if not any(s.lower() in e['t'].lower() for s in SKIP)]
                if not els:
                    issues.update([f'kein Knopf sichtbar | {" > ".join(trail)}']); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await pg.close(); pg=await fresh(); continue
                w=[1/(1+seen[e['t']]) for e in els]; e=rnd.choices(els,w)[0]; seen[e['t']]+=1; trail.append(e['t'] or '?')
                await pg.mouse.click(e['x'],e['y']); clicks+=1; await pg.wait_for_timeout(rnd.choice([60,120,250]))
                m=await pg.evaluate("[document.documentElement.scrollWidth, (document.body.innerText||'').trim().length, /undefined|NaN|\\[object/.test(document.body.innerText||'')]")
                if m[0]>361: issues.update([f'zu breit {m[0]} | {" > ".join(list(trail)[-3:])}'])
                if m[1]<5: issues.update([f'leerer Bildschirm | {" > ".join(trail)}']); await pg.close(); pg=await fresh()
                if m[2]: issues.update([f'undefined/NaN im Text | {" > ".join(list(trail)[-3:])}'])
                if rnd.random()<0.02: await pg.go_back()
                if rnd.random()<0.01: await pg.mouse.wheel(0,500)
            except TimeoutError:
                issues.update([f'EINGEFROREN | {" > ".join(trail)}']); print('eingefroren nach', list(trail), flush=True)
                try:
                    async with asyncio.timeout(5): await pg.close()
                except BaseException: pass
                pg=await fresh()
            except Exception as x:
                if 'Target' in str(x) or 'closed' in str(x): pg=await fresh()
        await b.close()
    print(f'Seed {seed}: {clicks} Klicks, {len(seen)} verschiedene Knöpfe'); [print(n,'×',k) for k,n in issues.most_common(12)]
asyncio.run(main())
