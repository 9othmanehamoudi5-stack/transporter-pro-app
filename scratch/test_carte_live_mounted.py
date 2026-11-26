import asyncio, aiohttp, subprocess, tempfile, json, sys

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

async def run():
    chrome_path = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
    temp_dir = tempfile.mkdtemp()
    proc = subprocess.Popen([
        chrome_path, '--headless=new', '--remote-debugging-port=9022',
        '--window-size=1400,900', f'--user-data-dir={temp_dir}',
        'http://localhost:3000/dashboard'
    ])
    await asyncio.sleep(2.5)
    try:
        async with aiohttp.ClientSession() as s:
            async with s.get('http://127.0.0.1:9022/json') as r:
                targets = await r.json()
            target = next((t for t in targets if 'localhost:3000' in t.get('url', '')), None)
            async with s.ws_connect(target['webSocketDebuggerUrl']) as ws:
                # Click nav-livemap
                await ws.send_json({
                    'id': 1,
                    'method': 'Runtime.evaluate',
                    'params': {'expression': 'document.querySelector("[data-testid=\'nav-livemap\']").click();'}
                })
                # Wait 3.5 seconds for React.lazy chunk + Leaflet map to mount
                await asyncio.sleep(3.5)

                await ws.send_json({
                    'id': 2,
                    'method': 'Runtime.evaluate',
                    'params': {
                        'expression': '''
                        (() => {
                            const kpiEls = Array.from(document.querySelectorAll("[data-testid='livemap-tab'] p.font-mono"));
                            const kpis = kpiEls.map(el => el.innerText.trim());
                            const overlay = document.querySelector("[data-testid='no-drivers-overlay']");
                            const sidebarBtns = Array.from(document.querySelectorAll("[data-testid^='driver-location-']")).map(b => b.innerText.replace(/\\n+/g, ' '));
                            const stops = Array.from(document.querySelectorAll(".route-stop-marker")).length;
                            const trucks = Array.from(document.querySelectorAll(".custom-truck-marker")).length;
                            const polylines = Array.from(document.querySelectorAll("path")).length;
                            return {
                                kpis,
                                overlayShown: !!overlay,
                                sidebarDriversCount: sidebarBtns.length,
                                sidebarDrivers: sidebarBtns,
                                stopsOnMap: stops,
                                trucksOnMap: trucks,
                                polylinesOnMap: polylines
                            };
                        })()
                        ''',
                        'returnByValue': True
                    }
                })
                while True:
                    msg = await ws.receive()
                    d = json.loads(msg.data)
                    if d.get("id") == 2:
                        print("CARTE LIVE MOUNTED RESULT:", d['result']['result']['value'])
                        break

    finally:
        proc.terminate()

asyncio.run(run())
