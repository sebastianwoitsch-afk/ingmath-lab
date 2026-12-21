"""E2E der automatischen Sicherung: Dateidialoge werden durch eine OPFS-Datei ersetzt (http://localhost)."""
import asyncio, json, subprocess, time
from playwright.async_api import async_playwright

PORT = 8765
INIT = """
(() => {
  const file = async () => (await navigator.storage.getDirectory()).getFileHandle('IngMath-Sicherung.json', { create: true });
  window.showSaveFilePicker = async () => file();
  window.showOpenFilePicker = async () => [await file()];
})();
"""
READ = "(async () => { const d = await navigator.storage.getDirectory(); const h = await d.getFileHandle('IngMath-Sicherung.json', {create:true}); return await (await h.getFile()).text(); })()"

def ok(cond, label):
    print(('OK   ' if cond else 'FAIL ') + label)
    if not cond: ok.fails += 1
ok.fails = 0

async def main():
    srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', '/home/claude/ingmath-lab/dist-single'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    url = f'http://localhost:{PORT}/index.html'
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(channel='chrome')
            ctx = await b.new_context(viewport={'width': 360, 'height': 740})
            await ctx.add_init_script(INIT)
            pg = await ctx.new_page()
            errs = []
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'relative paths' not in m.text and not m.text.startswith('[    at') else None)
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.goto(url)
            await pg.wait_for_selector('[data-testid=onboarding]', timeout=30000)
            ok(await pg.get_by_test_id('tour-restore').count() == 1, 'Einführung bietet „Ich habe eine Sicherung“ bei leerem Stand')
            await pg.get_by_role('button', name='Überspringen').click()
            await pg.wait_for_selector('[data-testid=backup-banner]')
            await pg.screenshot(path='/tmp/tour/as-banner.png')
            ok('Sicherungsdatei festlegen' in await pg.get_by_test_id('backup-banner').inner_text(), 'Leiste erinnert an Sicherungsdatei')
            await pg.get_by_test_id('backup-banner').get_by_role('button', name='Festlegen').click()
            await pg.wait_for_timeout(800)
            txt = await pg.evaluate(READ)
            f = json.loads(txt)
            ok(f.get('format') and f.get('deviceLabel') == 'PC', f'Datei geschrieben (Gerät {f.get("deviceLabel")})')
            ok('Gesichert in' in await pg.get_by_test_id('backup-banner').inner_text(), 'Bestätigung in der Leiste')

            # Einstellung ändern → Jetzt sichern
            await pg.get_by_role('button', name='Mehr', exact=True).click()
            await pg.wait_for_selector('[data-testid=autosave-card]')
            await pg.get_by_role('button', name='Hell').first.click()
            await pg.wait_for_timeout(300)
            st = await pg.get_by_test_id('autosave-status').inner_text()
            ok('warten' in st, f'Status nach Änderung: {st}')
            await pg.get_by_test_id('autosave-card').get_by_role('button', name='Jetzt sichern').click()
            await pg.wait_for_timeout(800)
            f = json.loads(await pg.evaluate(READ))
            ok(f['data']['settings'][0]['value']['theme'] == 'light', 'Änderung in der Datei')
            await pg.get_by_test_id('autosave-card').scroll_into_view_if_needed()
            await pg.get_by_test_id('autosave-card').screenshot(path='/tmp/tour/as-card.png')

            # Neuladen: kein „neuerer Stand“
            await pg.reload(); await pg.wait_for_timeout(2500)
            ok(await pg.get_by_test_id('backup-banner').count() == 0, 'Nach Neuladen keine Leiste (Stand aktuell)')

            # Anderes Gerät schreibt neueren Stand mit zusätzlichem Skill
            f = json.loads(await pg.evaluate(READ))
            row = {'skillId': 'pr.power-rules', 'fsrs': {'phase': 'review', 'stability': 9, 'difficulty': 5, 'due': 0, 'lastReview': 0, 'reps': 2, 'lapses': 0, 'learningStep': 0}, 'unlockedAt': None, 'updatedAt': int(time.time()*1000)}
            f['data']['skillStates'].append(row)
            f['checksum'] = await pg.evaluate("async (d) => { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(d))); return 'sha256:' + [...new Uint8Array(b)].map(x => x.toString(16).padStart(2,'0')).join(''); }", f['data'])
            f['exportedAt'] = time.strftime('%Y-%m-%dT%H:%M:%S.000Z', time.gmtime(time.time() + 120))
            f['deviceId'] = 'other'; f['deviceLabel'] = 'PC'
            await pg.evaluate("async (t) => { const d = await navigator.storage.getDirectory(); const h = await d.getFileHandle('IngMath-Sicherung.json'); const w = await h.createWritable(); await w.write(t); await w.close(); }", json.dumps(f))
            await pg.reload(); await pg.wait_for_selector('[data-testid=backup-banner]', timeout=10000)
            t = await pg.get_by_test_id('backup-banner').inner_text()
            ok('Neuerer Stand' in t and '(PC)' in t, 'Neuerer Stand vom anderen Gerät erkannt')
            await pg.screenshot(path='/tmp/tour/as-newer.png')
            await pg.get_by_test_id('backup-banner').get_by_role('button', name='Zusammenführen').click()
            await pg.wait_for_timeout(1200)
            n = len(json.loads(await pg.evaluate(READ))['data']['skillStates'])
            ok(n >= 1, f'Nach Zusammenführen enthält die Datei {n} Skill(s)')

            # Browserdaten löschen (beide IndexedDBs), Datei bleibt → Einführung stellt wieder her
            await pg.evaluate("async () => { for (const n of ['ingmath-lab','ingmath-meta']) await new Promise(r => { const q = indexedDB.deleteDatabase(n); q.onsuccess = q.onerror = q.onblocked = () => r(); }); }")
            pg2 = await ctx.new_page()
            await pg.close()
            pg2.on('pageerror', lambda e: errs.append(str(e)))
            await pg2.goto(url)
            await pg2.wait_for_selector('[data-testid=tour-restore]', timeout=30000)
            await pg2.get_by_test_id('tour-restore').click()
            await pg2.wait_for_timeout(2000)
            ok(await pg2.locator('[data-testid=onboarding]').count() == 0, 'Einführung nach Wiederherstellen geschlossen')
            light = await pg2.evaluate("document.documentElement.classList.contains('light')")
            ok(light, 'Einstellungen (Hell) wiederhergestellt')
            await pg2.get_by_role('button', name='Mehr', exact=True).click()
            await pg2.wait_for_selector('[data-testid=autosave-card]')
            ok('IngMath-Sicherung.json' in await pg2.get_by_test_id('autosave-card').inner_text(), 'Datei wieder als Ziel festgelegt')
            sw = await pg2.evaluate('document.documentElement.scrollWidth')
            ok(sw <= 360, f'Breite {sw}')
            ok(not errs, f'Konsole {errs}')
            await b.close()
    finally:
        srv.terminate()
    print('FEHLER:', ok.fails)

asyncio.run(main())
