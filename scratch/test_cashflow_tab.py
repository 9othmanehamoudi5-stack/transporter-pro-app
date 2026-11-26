import asyncio, aiohttp, subprocess, tempfile, json, sys

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

async def run():
    chrome_path = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
    temp_dir = tempfile.mkdtemp()
    proc = subprocess.Popen([
        chrome_path, '--headless=new', '--remote-debugging-port=9020',
        '--window-size=1400,900', f'--user-data-dir={temp_dir}',
        'http://localhost:3000/dashboard'
    ])
    await asyncio.sleep(2.5)
    try:
        async with aiohttp.ClientSession() as s:
            async with s.get('http://127.0.0.1:9020/json') as r:
                targets = await r.json()
            target = next((t for t in targets if 'localhost:3000' in t.get('url', '')), None)
            async with s.ws_connect(target['webSocketDebuggerUrl']) as ws:
                # 1. Switch to Cash-Flow tab
                await ws.send_json({
                    'id': 1,
                    'method': 'Runtime.evaluate',
                    'params': {'expression': 'document.querySelector("[data-testid=\'nav-cashflow\']").click();'}
                })
                await asyncio.sleep(1.5)
                
                # 2. Click "Ouvrir l'Analyse CRM Complète"
                await ws.send_json({
                    'id': 2,
                    'method': 'Runtime.evaluate',
                    'params': {'expression': 'document.querySelectorAll("button")[19].click();'}
                })
                # Alternatively find by CRM
                await ws.send_json({
                    'id': 3,
                    'method': 'Runtime.evaluate',
                    'params': {
                        'expression': '''
                        const btn = Array.from(document.querySelectorAll("button")).find(b => b.innerText.includes("CRM"));
                        if (btn) btn.click();
                        '''
                    }
                })
                await asyncio.sleep(1.5)

                # 3. Click first "Encaisser" button
                print("Clicking first 'Encaisser' button...")
                await ws.send_json({
                    'id': 4,
                    'method': 'Runtime.evaluate',
                    'params': {
                        'expression': '''
                        (() => {
                            const btn = Array.from(document.querySelectorAll("[role='dialog'] button")).find(b => b.innerText.trim() === 'Encaisser');
                            if (btn) {
                                btn.click();
                                return "clicked: " + btn.innerText;
                            }
                            return "not found";
                        })()
                        ''',
                        'returnByValue': True
                    }
                })
                while True:
                    msg = await ws.receive()
                    d = json.loads(msg.data)
                    if d.get("id") == 4:
                        print("Click result:", d)
                        break
                
                await asyncio.sleep(2)

                # 4. Check modal after clicking Encaisser
                await ws.send_json({
                    'id': 5,
                    'method': 'Runtime.evaluate',
                    'params': {
                        'expression': '''
                        (() => {
                            return {
                                encaisserBtnsAfter: Array.from(document.querySelectorAll("[role='dialog'] button")).filter(b => b.innerText.trim() === 'Encaisser').length,
                                toasts: Array.from(document.querySelectorAll("[data-sonner-toast], [role='status']")).map(el => el.innerText),
                                invoicesAfter: Array.from(document.querySelectorAll("[role='dialog'] tbody tr")).map(tr => {
                                    const tds = Array.from(tr.querySelectorAll("td")).map(td => td.innerText.trim());
                                    return { id: tds[0], client: tds[1], amount: tds[2], badge: tds[3] };
                                })
                            };
                        })()
                        ''',
                        'returnByValue': True
                    }
                })
                while True:
                    msg = await ws.receive()
                    d = json.loads(msg.data)
                    if d.get("id") == 5:
                        after = d['result']['result']['value']
                        print("\n=== RESULTS AFTER CLICKING ENCAISSER ===")
                        print("Encaisser buttons remaining:", after.get("encaisserBtnsAfter"))
                        print("Toasts:", after.get("toasts"))
                        print("Invoices after click:")
                        for inv in after.get("invoicesAfter", []):
                            print("  ", inv)
                        break

    finally:
        proc.terminate()

asyncio.run(run())
