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
        chrome_path, "--headless=new", "--remote-debugging-port=9014",
        f"--user-data-dir={temp_dir}", url
    ])
    await asyncio.sleep(2)

    try:
        async with aiohttp.ClientSession() as s:
            async with s.get("http://127.0.0.1:9014/json") as r:
                targets = await r.json()
            target = next((t for t in targets if "localhost:3000" in t.get("url", "")), None)
            ws_url = target["webSocketDebuggerUrl"]
            
            async with s.ws_connect(ws_url) as ws:
                await ws.send_json({"id": 999, "method": "Runtime.enable"})
                await asyncio.sleep(2.5)

                # ========================================================
                # ISSUE 1: Settings page black screen verification
                # ========================================================
                print("\n=== STEP 1: Verify Settings Page ===")
                click_settings = await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Paramètres') || b.innerText.includes('Parametres'));
                if (btn) { btn.click(); 'clicked'; } else { 'not found'; }
                """)
                print("Clicked Settings:", click_settings)
                await asyncio.sleep(1.5)

                settings_check = await eval_js(ws, """
                ({
                    pageTextLength: document.body.innerText.length,
                    hasProfile: document.body.innerText.includes('Profil') || document.body.innerText.includes('Sécurité'),
                    hasSeedDemoBtn: !!document.querySelector('[data-testid=\"settings-seed-demo-btn\"]'),
                    hasCleanDemoBtn: !!document.querySelector('[data-testid=\"settings-clean-demo-btn\"]'),
                    isBlackScreen: document.body.innerText.trim().length === 0
                })
                """)
                print("Settings check result:", settings_check)
                assert settings_check["isBlackScreen"] is False, "Settings must not be black screen"
                assert settings_check["hasSeedDemoBtn"] is True, "Settings should have demo seed button"

                # ========================================================
                # ISSUE 2: Livraisons & Optimiser la tournée
                # ========================================================
                print("\n=== STEP 2: Verify 'Optimiser la tournée' ===")
                click_deliveries = await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'Livraisons');
                if (btn) { btn.click(); 'clicked'; } else { 'not found'; }
                """)
                print("Clicked Livraisons tab:", click_deliveries)
                await asyncio.sleep(1)

                check_opt_btn = await eval_js(ws, """
                const btn = document.querySelector('[data-testid=\"optimize-route-btn\"]');
                if (btn) {
                    btn.click();
                    'clicked';
                } else {
                    'not found';
                }
                """)
                print("Clicked Optimize Route button:", check_opt_btn)
                await asyncio.sleep(1.5)

                opt_toasts = await eval_js(ws, """
                Array.from(document.querySelectorAll('[data-sonner-toast], [role=\"status\"]')).map(el => el.innerText)
                """)
                print("Toasts after optimize click:", opt_toasts)
                has_error_toast = any("Erreur" in t or "Network Error" in t for t in opt_toasts)
                has_success_toast = any("optimisée" in t or "économisés" in t for t in opt_toasts)
                print(f"Has Error Toast: {has_error_toast}, Has Success Toast: {has_success_toast}")

                # ========================================================
                # ISSUE 3: Cash-Flow / CRM Modal & Encaisser
                # ========================================================
                print("\n=== STEP 3: Verify 'Encaisser' in Cash-Flow & CRM Modal ===")
                click_cashflow = await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Cash-Flow'));
                if (btn) { btn.click(); 'clicked'; } else { 'not found'; }
                """)
                print("Clicked Cash-Flow tab:", click_cashflow)
                await asyncio.sleep(1)

                # Check table in Cash-Flow page
                table_check = await eval_js(ws, """
                ({
                    rows: Array.from(document.querySelectorAll('[data-testid=\"invoices-table\"] tbody tr')).length,
                    markPaidBtns: Array.from(document.querySelectorAll('[data-testid^=\"mark-paid-\"]')).map(b => b.getAttribute('data-testid')),
                    paidBadges: Array.from(document.querySelectorAll('[data-testid=\"invoices-table\"] tbody tr')).map(tr => tr.innerText)
                })
                """)
                print("Cash-Flow Table check:", table_check)

                # Now click "Ouvrir l'Analyse Complète"
                open_crm = await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Analyse'));
                if (btn) { btn.click(); 'clicked'; } else { 'not found'; }
                """)
                print("Opened CRM Modal:", open_crm)
                await asyncio.sleep(1)

                # Find Encaisser buttons inside CRM Modal
                modal_status = await eval_js(ws, """
                ({
                    modalFound: !!document.querySelector('[role=\"dialog\"]'),
                    encaisserBtns: Array.from(document.querySelectorAll('[role=\"dialog\"] button')).filter(b => b.innerText.trim() === 'Encaisser').length
                })
                """)
                print("Modal status:", modal_status)

                # Click the first Encaisser button in modal
                click_encaisser = await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('[role=\"dialog\"] button')).find(b => b.innerText.trim() === 'Encaisser');
                if (btn) { btn.click(); 'clicked'; } else { 'not found'; }
                """)
                print("Clicked Encaisser in CRM Modal:", click_encaisser)
                await asyncio.sleep(1.5)

                modal_after = await eval_js(ws, """
                ({
                    encaisserBtns: Array.from(document.querySelectorAll('[role=\"dialog\"] button')).filter(b => b.innerText.trim() === 'Encaisser').length,
                    toasts: Array.from(document.querySelectorAll('[data-sonner-toast], [role=\"status\"]')).map(el => el.innerText),
                    paidBadgesCount: Array.from(document.querySelectorAll('[role=\"dialog\"] td')).filter(td => td.innerText.includes('Payée')).length
                })
                """)
                print("Modal status after Encaisser:", modal_after)

    finally:
        proc.terminate()

asyncio.run(run())
