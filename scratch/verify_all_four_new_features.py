import asyncio, aiohttp, subprocess, tempfile, json, sys

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

async def run():
    chrome_path = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
    temp_dir = tempfile.mkdtemp()
    proc = subprocess.Popen([
        chrome_path, '--headless=new', '--remote-debugging-port=9021',
        '--window-size=1400,900', f'--user-data-dir={temp_dir}',
        'http://localhost:3000/dashboard'
    ])
    await asyncio.sleep(2.5)
    try:
        async with aiohttp.ClientSession() as s:
            async with s.get('http://127.0.0.1:9021/json') as r:
                targets = await r.json()
            target = next((t for t in targets if 'localhost:3000' in t.get('url', '')), None)
            async with s.ws_connect(target['webSocketDebuggerUrl']) as ws:
                # -------------------------------------------------------------
                # 1. VERIFY CARTE LIVE
                # -------------------------------------------------------------
                print("\n=== 1. VERIFY CARTE LIVE (MAP & DRIVERS) ===")
                await ws.send_json({
                    'id': 1,
                    'method': 'Runtime.evaluate',
                    'params': {'expression': 'document.querySelector("[data-testid=\'nav-livemap\']").click();'}
                })
                await asyncio.sleep(2)

                await ws.send_json({
                    'id': 2,
                    'method': 'Runtime.evaluate',
                    'params': {
                        'expression': '''
                        (() => {
                            const stats = Array.from(document.querySelectorAll("[data-testid='livemap-tab'] .text-2xl")).map(el => el.innerText.trim());
                            const hasNoActiveOverlay = !!document.querySelector("[data-testid='no-drivers-overlay']");
                            const sidebarDrivers = Array.from(document.querySelectorAll("[data-testid^='driver-location-']")).map(b => b.innerText.trim().replace(/\\n+/g, ' · '));
                            const stopsCount = Array.from(document.querySelectorAll(".route-stop-marker")).length;
                            const trucksCount = Array.from(document.querySelectorAll(".custom-truck-marker")).length;
                            const timelineStops = Array.from(document.querySelectorAll("[data-testid^='timeline-stop-']")).map(b => b.innerText.trim().replace(/\\n+/g, ' '));
                            const hasPolyline = !!document.querySelector("path.leaflet-interactive");
                            return {
                                onlineCount: stats[0],
                                offlineCount: stats[1],
                                knownCoordsCount: stats[2],
                                hasNoActiveOverlay,
                                stopsCount,
                                trucksCount,
                                hasPolyline,
                                sidebarDrivers,
                                timelineStops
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
                        map_res = d['result']['result']['value']
                        print("Carte Live Stats:")
                        print(f"  En ligne: {map_res.get('onlineCount')}, Hors ligne: {map_res.get('offlineCount')}, Connus: {map_res.get('knownCoordsCount')}")
                        print(f"  Overlay 'Aucune position active' affiché: {map_res.get('hasNoActiveOverlay')} (doit être False)")
                        print(f"  Marqueurs arrêts: {map_res.get('stopsCount')}, Camions carte: {map_res.get('trucksCount')}, Polyline route: {map_res.get('hasPolyline')}")
                        print("  Chauffeurs sidebar:")
                        for drv in map_res.get('sidebarDrivers', []):
                            print("   -", drv)
                        print("  Timeline tournée:")
                        for stp in map_res.get('timelineStops', []):
                            print("   -", stp)
                        break

                # -------------------------------------------------------------
                # 2. VERIFY DRIVERS SECTION (REMOVE REDUNDANT BUTTON)
                # -------------------------------------------------------------
                print("\n=== 2. VERIFY CHAUFFEURS SECTION (NON-REDUNDANT BUTTON) ===")
                await ws.send_json({
                    'id': 3,
                    'method': 'Runtime.evaluate',
                    'params': {'expression': 'document.querySelector("[data-testid=\'nav-drivers\']").click();'}
                })
                await asyncio.sleep(1.5)

                await ws.send_json({
                    'id': 4,
                    'method': 'Runtime.evaluate',
                    'params': {
                        'expression': '''
                        (() => {
                            const headerNewDriverBtn = document.querySelector("[data-testid='new-driver-btn']");
                            const addDriverBtn = document.querySelector("[data-testid='add-driver-btn']");
                            return {
                                hasRedundantHeaderBtn: !!headerNewDriverBtn,
                                hasMainAddDriverBtn: !!addDriverBtn,
                                addDriverBtnText: addDriverBtn?.innerText.trim()
                            };
                        })()
                        ''',
                        'returnByValue': True
                    }
                })
                while True:
                    msg = await ws.receive()
                    d = json.loads(msg.data)
                    if d.get("id") == 4:
                        drv_res = d['result']['result']['value']
                        print(f"Bouton redondant header 'Nouveau chauffeur': {drv_res.get('hasRedundantHeaderBtn')} (doit être False)")
                        print(f"Bouton principal 'Ajouter un chauffeur': {drv_res.get('hasMainAddDriverBtn')} -> '{drv_res.get('addDriverBtnText')}'")
                        break

                # -------------------------------------------------------------
                # 3. VERIFY ASSIGN DELIVERY WITHOUT ERROR TOAST
                # -------------------------------------------------------------
                print("\n=== 3. VERIFY ASSIGN DELIVERY (NO ERROR TOAST) ===")
                await ws.send_json({
                    'id': 5,
                    'method': 'Runtime.evaluate',
                    'params': {'expression': 'document.querySelector("[data-testid=\'nav-deliveries\']").click();'}
                })
                await asyncio.sleep(1.5)

                # Find an assign button and click it
                await ws.send_json({
                    'id': 6,
                    'method': 'Runtime.evaluate',
                    'params': {
                        'expression': '''
                        (() => {
                            const btn = document.querySelector("[data-testid^='assign-driver-']");
                            if (btn) { btn.click(); return "clicked: " + btn.getAttribute('data-testid'); }
                            return "not found";
                        })()
                        ''',
                        'returnByValue': True
                    }
                })
                while True:
                    msg = await ws.receive()
                    d = json.loads(msg.data)
                    if d.get("id") == 6:
                        print("Assign dialog open:", d['result']['result']['value'])
                        break
                await asyncio.sleep(1.5)

                # Select a driver and submit
                await ws.send_json({
                    'id': 7,
                    'method': 'Runtime.evaluate',
                    'params': {
                        'expression': '''
                        (() => {
                            const form = document.querySelector("[data-testid='assign-delivery-form']");
                            if (!form) return "form not found";
                            // Select driver trigger
                            const selectTrigger = form.querySelector("[role='combobox']");
                            if (selectTrigger) selectTrigger.click();
                            return "trigger clicked";
                        })()
                        ''',
                        'returnByValue': True
                    }
                })
                while True:
                    msg = await ws.receive()
                    d = json.loads(msg.data)
                    if d.get("id") == 7:
                        break
                await asyncio.sleep(0.5)

                # Click first option in dropdown
                await ws.send_json({
                    'id': 8,
                    'method': 'Runtime.evaluate',
                    'params': {
                        'expression': '''
                        (() => {
                            const item = document.querySelector("[role='option']");
                            if (item) { item.click(); return "option selected: " + item.innerText.trim(); }
                            return "no option found";
                        })()
                        ''',
                        'returnByValue': True
                    }
                })
                while True:
                    msg = await ws.receive()
                    d = json.loads(msg.data)
                    if d.get("id") == 8:
                        print("Driver select:", d['result']['result']['value'])
                        break
                await asyncio.sleep(0.5)

                # Submit assign form
                await ws.send_json({
                    'id': 9,
                    'method': 'Runtime.evaluate',
                    'params': {
                        'expression': '''
                        (() => {
                            const submitBtn = document.querySelector("[data-testid='assign-delivery-form'] button[type='submit']");
                            if (submitBtn) { submitBtn.click(); return "submitted"; }
                            return "submit btn not found";
                        })()
                        ''',
                        'returnByValue': True
                    }
                })
                while True:
                    msg = await ws.receive()
                    d = json.loads(msg.data)
                    if d.get("id") == 9:
                        print("Assign form submission:", d['result']['result']['value'])
                        break
                await asyncio.sleep(1.5)

                # Check toasts
                await ws.send_json({
                    'id': 10,
                    'method': 'Runtime.evaluate',
                    'params': {
                        'expression': '''
                        (() => {
                            const toasts = Array.from(document.querySelectorAll("[data-sonner-toast], [role='status']")).map(el => el.innerText);
                            return {
                                toasts,
                                hasErrorToast: toasts.some(t => t.includes("Erreur") || t.includes("échoué")),
                                hasSuccessToast: toasts.some(t => t.includes("assignée") || t.includes("succès"))
                            };
                        })()
                        ''',
                        'returnByValue': True
                    }
                })
                while True:
                    msg = await ws.receive()
                    d = json.loads(msg.data)
                    if d.get("id") == 10:
                        assign_toasts = d['result']['result']['value']
                        print("Assign Result Toasts:", assign_toasts)
                        break

    finally:
        proc.terminate()

asyncio.run(run())
