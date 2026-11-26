import asyncio, aiohttp, subprocess, tempfile, json

msg_counter = 0

async def eval_js(ws, expr):
    global msg_counter
    msg_counter += 1
    call_id = msg_counter
    await ws.send_json({
        "id": call_id,
        "method": "Runtime.evaluate",
        "params": {
            "expression": expr,
            "returnByValue": True,
            "awaitPromise": True
        }
    })
    while True:
        raw = await ws.receive()
        data = json.loads(raw.data)
        if data.get("id") == call_id:
            res = data.get("result", {}).get("result", {})
            return res.get("value")

async def run():
    chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    temp_dir = tempfile.mkdtemp()
    url = "http://localhost:3000/dashboard"
    proc = subprocess.Popen([
        chrome_path, "--headless=new", "--remote-debugging-port=9013",
        f"--user-data-dir={temp_dir}", url
    ])
    await asyncio.sleep(2)
    exceptions = []

    try:
        async with aiohttp.ClientSession() as s:
            async with s.get("http://127.0.0.1:9013/json") as r:
                targets = await r.json()
            target = next((t for t in targets if "localhost:3000" in t.get("url", "")), None)
            ws_url = target["webSocketDebuggerUrl"]
            
            async with s.ws_connect(ws_url) as ws:
                await ws.send_json({"id": 999, "method": "Runtime.enable"})
                await asyncio.sleep(3)
                
                # Check initial title and tabs
                init_info = await eval_js(ws, """
                ({
                    url: window.location.href,
                    buttons: Array.from(document.querySelectorAll('button')).map(b => b.innerText.trim()).filter(Boolean)
                })
                """)
                print("Init info:", init_info)

                # Test 1: Click "Paramètres"
                print("\n[TEST 1] Testing Settings tab...")
                settings_click = await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Paramètres') || b.innerText.includes('Parametres'));
                if (btn) { btn.click(); 'clicked'; } else { 'not found'; }
                """)
                print("Clicked settings button:", settings_click)
                await asyncio.sleep(1.5)
                
                settings_page_status = await eval_js(ws, """
                ({
                    url: window.location.href,
                    hasProfile: document.body.innerText.includes('Profil') || document.body.innerText.includes('Sécurité') || document.body.innerText.includes('Entreprise'),
                    hasSeedBtn: !!document.querySelector('[data-testid=\"settings-seed-demo-btn\"]'),
                    hasCleanBtn: !!document.querySelector('[data-testid=\"settings-clean-demo-btn\"]'),
                    isBlackScreen: document.body.innerText.trim().length === 0
                })
                """)
                print("Settings Page Status:", settings_page_status)

                # Test 2: Return to Overview or Deliveries and test "Optimiser la tournée"
                print("\n[TEST 2] Testing 'Optimiser la tournée'...")
                await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'Livraisons');
                if (btn) btn.click();
                """)
                await asyncio.sleep(1)

                opt_click = await eval_js(ws, """
                const btn = document.querySelector('[data-testid=\"optimize-route-btn\"]');
                if (btn) { btn.click(); 'clicked'; } else { 'not found'; }
                """)
                print("Clicked Optimize Route button:", opt_click)
                await asyncio.sleep(1.5)

                toasts_opt = await eval_js(ws, """
                Array.from(document.querySelectorAll('[data-sonner-toast], [role=\"status\"]')).map(el => el.innerText)
                """)
                print("Toasts after optimize:", toasts_opt)

                # Test 3: Test Cash-Flow modal & "Encaisser" button
                print("\n[TEST 3] Testing Cash-Flow modal & 'Encaisser'...")
                await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Cash-Flow'));
                if (btn) btn.click();
                """)
                await asyncio.sleep(1)

                # Open CRM modal
                await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Analyse'));
                if (btn) btn.click();
                """)
                await asyncio.sleep(1)

                before_encaisser = await eval_js(ws, """
                ({
                    encaisserCount: Array.from(document.querySelectorAll('button')).filter(b => b.innerText.trim() === 'Encaisser').length,
                    modalVisible: document.body.innerText.includes('Factur-X') || document.body.innerText.includes('Trésorerie')
                })
                """)
                print("Before clicking Encaisser:", before_encaisser)

                encaisser_click = await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'Encaisser');
                if (btn) { btn.click(); 'clicked'; } else { 'not found'; }
                """)
                print("Encaisser button click:", encaisser_click)
                await asyncio.sleep(1.5)

                after_encaisser = await eval_js(ws, """
                ({
                    toasts: Array.from(document.querySelectorAll('[data-sonner-toast], [role=\"status\"]')).map(el => el.innerText),
                    encaisserCount: Array.from(document.querySelectorAll('button')).filter(b => b.innerText.trim() === 'Encaisser').length
                })
                """)
                print("After clicking Encaisser:", after_encaisser)

    finally:
        proc.terminate()

asyncio.run(run())
