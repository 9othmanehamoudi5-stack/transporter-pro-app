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
        chrome_path, "--headless=new", "--remote-debugging-port=9016",
        "--window-size=1400,900",
        f"--user-data-dir={temp_dir}", url
    ])
    await asyncio.sleep(2)

    try:
        async with aiohttp.ClientSession() as s:
            async with s.get("http://127.0.0.1:9016/json") as r:
                targets = await r.json()
            target = next((t for t in targets if "localhost:3000" in t.get("url", "")), None)
            ws_url = target["webSocketDebuggerUrl"]
            
            async with s.ws_connect(ws_url) as ws:
                await ws.send_json({"id": 999, "method": "Runtime.enable"})
                await asyncio.sleep(2)

                print("1. Opening CRM Modal from Overview button...")
                btn_status = await eval_js(ws, """
                const btn = document.querySelector('[data-testid=\"open-crm-revenue-overview\"]');
                if (btn) { btn.click(); 'clicked'; } else { 'not found'; }
                """)
                print("Button status:", btn_status)
                await asyncio.sleep(1.5)

                modal_info = await eval_js(ws, """
                ({
                    modalVisible: !!document.querySelector('[role=\"dialog\"]'),
                    dialogHeading: document.querySelector('[role=\"dialog\"] h2')?.innerText,
                    invoicesCount: document.querySelectorAll('[role=\"dialog\"] table tbody tr').length,
                    encaisserBtns: Array.from(document.querySelectorAll('[role=\"dialog\"] button')).filter(b => b.innerText.trim() === 'Encaisser').length
                })
                """)
                print("Modal Info:", modal_info)

                print("\n2. Clicking first 'Encaisser' button...")
                click_res = await eval_js(ws, """
                const btn = Array.from(document.querySelectorAll('[role=\"dialog\"] button')).find(b => b.innerText.trim() === 'Encaisser');
                if (btn) {
                    btn.click();
                    'clicked';
                } else {
                    'not found';
                }
                """)
                print("Click result:", click_res)
                await asyncio.sleep(1.5)

                after_info = await eval_js(ws, """
                ({
                    encaisserBtnsAfter: Array.from(document.querySelectorAll('[role=\"dialog\"] button')).filter(b => b.innerText.trim() === 'Encaisser').length,
                    toasts: Array.from(document.querySelectorAll('[data-sonner-toast], [role=\"status\"]')).map(el => el.innerText),
                    paidBadges: Array.from(document.querySelectorAll('[role=\"dialog\"] td span')).map(s => s.innerText).filter(t => t.includes('Payée'))
                })
                """)
                print("After Encaisser Info:", after_info)

    finally:
        proc.terminate()

asyncio.run(run())
