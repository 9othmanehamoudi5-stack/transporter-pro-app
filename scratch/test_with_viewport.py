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
        chrome_path, "--headless=new", "--remote-debugging-port=9015",
        "--window-size=1400,900",
        f"--user-data-dir={temp_dir}", url
    ])
    await asyncio.sleep(2)

    try:
        async with aiohttp.ClientSession() as s:
            async with s.get("http://127.0.0.1:9015/json") as r:
                targets = await r.json()
            target = next((t for t in targets if "localhost:3000" in t.get("url", "")), None)
            ws_url = target["webSocketDebuggerUrl"]
            
            async with s.ws_connect(ws_url) as ws:
                await ws.send_json({"id": 999, "method": "Runtime.enable"})
                await asyncio.sleep(2)

                # 1. Test "Paramètres"
                print("\n--- 1. Testing Paramètres ---")
                await eval_js(ws, "document.querySelector('[data-testid=\"nav-settings\"]').click()")
                await asyncio.sleep(1)
                settings_status = await eval_js(ws, """
                ({
                    hasProfile: document.body.innerText.includes('Profil') || document.body.innerText.includes('Sécurité'),
                    hasSeedBtn: !!document.querySelector('[data-testid=\"settings-seed-demo-btn\"]'),
                    isBlackScreen: document.body.innerText.trim().length === 0
                })
                """)
                print("Settings Status:", settings_status)

                # 2. Test "Livraisons" & "Optimiser la tournée"
                print("\n--- 2. Testing Livraisons & Optimiser la tournée ---")
                await eval_js(ws, "document.querySelector('[data-testid=\"nav-deliveries\"]').click()")
                await asyncio.sleep(1)
                opt_clicked = await eval_js(ws, """
                const btn = document.querySelector('[data-testid=\"optimize-route-btn\"]');
                if (btn) { btn.click(); 'clicked'; } else { 'not found'; }
                """)
                print("Optimize button click:", opt_clicked)
                await asyncio.sleep(1.5)

                toasts = await eval_js(ws, """
                Array.from(document.querySelectorAll('[data-sonner-toast], [role=\"status\"]')).map(el => el.innerText)
                """)
                print("Toasts after optimize:", toasts)

                # 3. Test "Cash-Flow" & "Encaisser"
                print("\n--- 3. Testing Cash-Flow & Encaisser ---")
                await eval_js(ws, "document.querySelector('[data-testid=\"nav-cashflow\"]').click()")
                await asyncio.sleep(1)

                # Open CRM modal
                await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Analyse'));
                if (btn) btn.click();
                """)
                await asyncio.sleep(1)

                encaisser_before = await eval_js(ws, """
                Array.from(document.querySelectorAll('[role=\"dialog\"] button')).filter(b => b.innerText.trim() === 'Encaisser').length
                """)
                print("Encaisser buttons before:", encaisser_before)

                await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('[role=\"dialog\"] button')).find(b => b.innerText.trim() === 'Encaisser');
                if (btn) btn.click();
                """)
                await asyncio.sleep(1.5)

                modal_after = await eval_js(ws, """
                ({
                    encaisserButtonsAfter: Array.from(document.querySelectorAll('[role=\"dialog\"] button')).filter(b => b.innerText.trim() === 'Encaisser').length,
                    toasts: Array.from(document.querySelectorAll('[data-sonner-toast], [role=\"status\"]')).map(el => el.innerText),
                    paidBadges: Array.from(document.querySelectorAll('[role=\"dialog\"] td span')).map(s => s.innerText).filter(t => t.includes('Payée'))
                })
                """)
                print("Modal status after Encaisser:", modal_after)

    finally:
        proc.terminate()

asyncio.run(run())
