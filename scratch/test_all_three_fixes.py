import asyncio, aiohttp, subprocess, tempfile, json

async def test_fixes():
    chrome_path = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
    temp_dir = tempfile.mkdtemp()
    url = "http://localhost:3000/dashboard"
    proc = subprocess.Popen([
        chrome_path, "--headless=new", "--remote-debugging-port=9012",
        f"--user-data-dir={temp_dir}", url
    ])
    await asyncio.sleep(2)
    exceptions = []
    console_logs = []
    
    try:
        async with aiohttp.ClientSession() as s:
            async with s.get("http://127.0.0.1:9012/json") as r:
                targets = await r.json()
            target = next((t for t in targets if "localhost:3000" in t.get("url", "")), None)
            ws_url = target["webSocketDebuggerUrl"]
            
            async with s.ws_connect(ws_url) as ws:
                await ws.send_json({"id": 1, "method": "Runtime.enable"})
                await ws.send_json({"id": 2, "method": "Page.enable"})
                await ws.send_json({"id": 3, "method": "Log.enable"})
                await asyncio.sleep(2)
                
                # Test 1: Click Paramètres
                print("\n--- TEST 1: Click Paramètres ---")
                await ws.send_json({"id": 10, "method": "Runtime.evaluate", "params": {
                    "expression": """
                    const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Paramètres') || b.innerText.includes('Parametres'));
                    if (btn) btn.click();
                    !!btn;
                    """
                }})
                
                # Wait and collect logs/exceptions
                start_t = asyncio.get_event_loop().time()
                while asyncio.get_event_loop().time() - start_t < 3:
                    try:
                        msg = await asyncio.wait_for(ws.receive(), timeout=0.5)
                        data = json.loads(msg.data)
                        if data.get("method") == "Runtime.exceptionThrown":
                            exceptions.append(data["params"]["exceptionDetails"])
                            print("EXCEPTION:", data["params"]["exceptionDetails"]["text"])
                        elif data.get("method") == "Runtime.consoleAPICalled":
                            console_logs.append(data["params"])
                    except asyncio.TimeoutError:
                        break
                
                # Check DOM on Settings page
                await ws.send_json({"id": 11, "method": "Runtime.evaluate", "params": {
                    "expression": """
                    ({
                        hasSettingsHeading: document.body.innerText.includes('Paramètres') || document.body.innerText.includes('Profil') || document.body.innerText.includes('Sécurité'),
                        hasSeedDemoBtn: !!document.querySelector('[data-testid=\"settings-seed-demo-btn\"]'),
                        bodyTextPreview: document.body.innerText.slice(0, 150)
                    })
                    """,
                    "returnByValue": True
                }})
                res11 = await ws.receive()
                data11 = json.loads(res11.data)
                print("Settings DOM check:", data11.get("result", {}).get("result", {}).get("value"))

                # Test 2: Click Livraisons & Optimiser la tournée
                print("\n--- TEST 2: Optimiser la tournée ---")
                await ws.send_json({"id": 20, "method": "Runtime.evaluate", "params": {
                    "expression": """
                    // Go to Livraisons tab
                    const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'Livraisons');
                    if (btn) btn.click();
                    !!btn;
                    """
                }})
                await asyncio.sleep(1)
                
                await ws.send_json({"id": 21, "method": "Runtime.evaluate", "params": {
                    "expression": """
                    const optBtn = document.querySelector('[data-testid=\"optimize-route-btn\"]');
                    if (optBtn) {
                        optBtn.click();
                        'clicked';
                    } else {
                        'not found';
                    }
                    """,
                    "returnByValue": True
                }})
                res21 = await ws.receive()
                print("Optimize btn click:", json.loads(res21.data).get("result", {}).get("result", {}).get("value"))
                await asyncio.sleep(1.5)
                
                # Check for toast content
                await ws.send_json({"id": 22, "method": "Runtime.evaluate", "params": {
                    "expression": """
                    ({
                        toasts: Array.from(document.querySelectorAll('[data-sonner-toast], [role=\"status\"]')).map(el => el.innerText)
                    })
                    """,
                    "returnByValue": True
                }})
                res22 = await ws.receive()
                print("Toasts after optimize:", json.loads(res22.data).get("result", {}).get("result", {}).get("value"))

                # Test 3: Cash-Flow / CRM Modal & Encaisser
                print("\n--- TEST 3: Modal CRM & Encaisser ---")
                await ws.send_json({"id": 30, "method": "Runtime.evaluate", "params": {
                    "expression": """
                    // Go to Cash-Flow tab
                    const btn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Cash-Flow') || b.innerText.includes('Finance'));
                    if (btn) btn.click();
                    !!btn;
                    """
                }})
                await asyncio.sleep(1)
                
                await ws.send_json({"id": 31, "method": "Runtime.evaluate", "params": {
                    "expression": """
                    // Open CRM / Factur-X modal
                    const modalBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.includes('Ouvrir l\'analyse CRM'));
                    if (modalBtn) {
                        modalBtn.click();
                        'modal opened';
                    } else {
                        'modal btn not found';
                    }
                    """,
                    "returnByValue": True
                }})
                res31 = await ws.receive()
                print("CRM Modal open:", json.loads(res31.data).get("result", {}).get("result", {}).get("value"))
                await asyncio.sleep(1)
                
                # Click Encaisser inside modal
                await ws.send_json({"id": 32, "method": "Runtime.evaluate", "params": {
                    "expression": """
                    const encaisserBtn = Array.from(document.querySelectorAll('button')).find(b => b.innerText.trim() === 'Encaisser');
                    if (encaisserBtn) {
                        encaisserBtn.click();
                        'encaisser clicked';
                    } else {
                        'encaisser btn not found';
                    }
                    """,
                    "returnByValue": True
                }})
                res32 = await ws.receive()
                print("Encaisser click:", json.loads(res32.data).get("result", {}).get("result", {}).get("value"))
                await asyncio.sleep(1)

                # Check invoice row status after clicking Encaisser
                await ws.send_json({"id": 33, "method": "Runtime.evaluate", "params": {
                    "expression": """
                    ({
                        toasts: Array.from(document.querySelectorAll('[data-sonner-toast], [role=\"status\"]')).map(el => el.innerText),
                        remainingEncaisserBtns: Array.from(document.querySelectorAll('button')).filter(b => b.innerText.trim() === 'Encaisser').length
                    })
                    """,
                    "returnByValue": True
                }})
                res33 = await ws.receive()
                print("After Encaisser check:", json.loads(res33.data).get("result", {}).get("result", {}).get("value"))
                
                print("\nTotal unhandled exceptions:", len(exceptions))
    finally:
        proc.terminate()

asyncio.run(test_fixes())
