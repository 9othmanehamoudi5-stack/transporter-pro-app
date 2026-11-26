import asyncio, aiohttp, subprocess, tempfile, json, sys, base64

async def run():
    chrome_path = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
    temp_dir = tempfile.mkdtemp()
    proc = subprocess.Popen([
        chrome_path, '--headless=new', '--remote-debugging-port=9024',
        '--window-size=1400,900', f'--user-data-dir={temp_dir}',
        'http://localhost:3000/dashboard'
    ])
    await asyncio.sleep(2.5)
    try:
        async with aiohttp.ClientSession() as s:
            async with s.get('http://127.0.0.1:9024/json') as r:
                targets = await r.json()
            target = next((t for t in targets if 'localhost:3000' in t.get('url', '')), None)
            async with s.ws_connect(target['webSocketDebuggerUrl']) as ws:
                # Accept cookie banner if present
                await ws.send_json({
                    'id': 1,
                    'method': 'Runtime.evaluate',
                    'params': {'expression': 'const btn = document.querySelector("[data-testid=\'cookie-accept-btn\']"); if (btn) btn.click();'}
                })
                # Wait 4 seconds for 3D WebGL scene to load
                await asyncio.sleep(4)

                # Capture screenshot
                await ws.send_json({
                    'id': 2,
                    'method': 'Page.captureScreenshot',
                    'params': {'format': 'png'}
                })
                while True:
                    msg = await ws.receive()
                    d = json.loads(msg.data)
                    if d.get("id") == 2:
                        img_data = d['result']['data']
                        out_path = r'C:\Users\Lenovo\.gemini\antigravity\brain\b772e613-b3ce-4b16-ad87-756a1e7f950e\screenshot_3d_with_badges.png'
                        with open(out_path, 'wb') as f:
                            f.write(base64.b64decode(img_data))
                        print("3D Screenshot saved to", out_path)
                        break

    finally:
        proc.terminate()

asyncio.run(run())
