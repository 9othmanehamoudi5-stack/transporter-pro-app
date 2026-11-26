import asyncio, aiohttp, subprocess, tempfile, json

async def run():
    chrome_path = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
    temp_dir = tempfile.mkdtemp()
    proc = subprocess.Popen([
        chrome_path, '--headless=new', '--remote-debugging-port=9017',
        '--window-size=1400,900', f'--user-data-dir={temp_dir}',
        'http://localhost:3000/dashboard'
    ])
    await asyncio.sleep(2.5)
    try:
        async with aiohttp.ClientSession() as s:
            async with s.get('http://127.0.0.1:9017/json') as r:
                targets = await r.json()
            target = next((t for t in targets if 'localhost:3000' in t.get('url', '')), None)
            async with s.ws_connect(target['webSocketDebuggerUrl']) as ws:
                await ws.send_json({
                    'id': 1,
                    'method': 'Runtime.evaluate',
                    'params': {
                        'expression': 'Array.from(document.querySelectorAll("button")).map(b => ({ text: b.innerText.trim(), testid: b.getAttribute("data-testid") }))',
                        'returnByValue': True
                    }
                })
                while True:
                    msg = await ws.receive()
                    data = json.loads(msg.data)
                    if data.get("id") == 1:
                        for item in data['result']['result']['value']:
                            print(item)
                        break
    finally:
        proc.terminate()

asyncio.run(run())
