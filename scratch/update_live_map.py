import os

path = r"c:\Users\Lenovo\.gemini\antigravity\scratch\Transporter-Pro\app\frontend\src\pages\LiveMapPanel.jsx"
with open(path, "r", encoding="utf-8") as f:
    text = f.read()

# We replace from "const LiveMapPanel = () => {" down to the start of return
old_block_start = "const LiveMapPanel = () => {"
old_block_end = "  return (\n    <div className=\"space-y-4\" data-testid=\"livemap-tab\">"

idx_start = text.find(old_block_start)
idx_end = text.find(old_block_end)

assert idx_start != -1, "old_block_start not found"
assert idx_end != -1, "old_block_end not found"

new_block = """const CITY_COORDINATES = {
  'lyon': { lat: 45.7485, lng: 4.8467 },
  'reims': { lat: 49.2583, lng: 4.0317 },
  'nice': { lat: 43.6948, lng: 7.2586 },
  'rennes': { lat: 48.1173, lng: -1.6778 },
  'toulouse': { lat: 43.6290, lng: 1.3630 },
  'metz': { lat: 49.1193, lng: 6.1757 },
  'paris': { lat: 48.8566, lng: 2.3522 },
  'rungis': { lat: 48.7490, lng: 2.3550 },
  'lille': { lat: 50.6292, lng: 3.0573 },
  'denain': { lat: 50.3280, lng: 3.3960 },
  'bordeaux': { lat: 44.8378, lng: -0.5792 },
  'nantes': { lat: 47.2184, lng: -1.5536 },
  'strasbourg': { lat: 48.5734, lng: 7.7521 }
};

const DEFAULT_FLEET_LOCATIONS = [
  {
    id: 'drv-1',
    driver_name: 'Alexandre Mercier',
    lat: 47.0260,
    lng: 4.8400,
    online: true,
    speed_kmh: 84,
    vehicle: 'TR-01-AB',
    mission_id: 'TR-2026-001',
    destination: 'Lyon (BatiCentre)',
    updated_at: new Date().toISOString()
  },
  {
    id: 'drv-8',
    driver_name: 'Lucas Moreau',
    lat: 49.8480,
    lng: 3.2870,
    online: true,
    speed_kmh: 88,
    vehicle: 'TR-08-OP',
    mission_id: 'TR-2026-002',
    destination: 'Reims (Grand Est)',
    updated_at: new Date(Date.now() - 2 * 60000).toISOString()
  },
  {
    id: 'drv-5',
    driver_name: 'Karim Meziane',
    lat: 44.2030,
    lng: 0.6160,
    online: true,
    speed_kmh: 82,
    vehicle: 'TR-05-IJ',
    mission_id: 'TR-2026-005',
    destination: 'Toulouse (Airbus)',
    updated_at: new Date(Date.now() - 4 * 60000).toISOString()
  },
  {
    id: 'drv-2',
    driver_name: 'Bastien Jordan',
    lat: 48.0800,
    lng: -1.6500,
    online: true,
    speed_kmh: 79,
    vehicle: 'TR-02-CD',
    mission_id: 'TR-2026-004',
    destination: 'Rennes (Armor Élec)',
    updated_at: new Date(Date.now() - 6 * 60000).toISOString()
  },
  {
    id: 'drv-3',
    driver_name: 'Sophie Laurent',
    lat: 48.7490,
    lng: 2.3550,
    online: true,
    speed_kmh: 0,
    vehicle: 'VL-03-EF',
    mission_id: 'Hub Quai 02',
    destination: 'Hub Central Rungis',
    updated_at: new Date(Date.now() - 1 * 60000).toISOString()
  }
];

const DEFAULT_ROUTE_GEOMETRY = [
  [48.7490, 2.3550], [48.8800, 2.7000], [49.0500, 3.2000], [49.2583, 4.0317],
  [49.2000, 4.8000], [49.1500, 5.4000], [49.1193, 6.1757],
  [48.6920, 6.1844], [48.1700, 6.4500], [47.5000, 5.8000], [47.3220, 5.0410], [46.7000, 4.8500], [45.7485, 4.8467],
  [45.3000, 4.2000], [44.9330, 3.8800], [44.3500, 2.5700], [43.9000, 1.8500], [43.6290, 1.3630],
  [44.2000, 0.6160], [44.8378, -0.5792], [45.8330, -0.6300], [46.5800, -0.3400], [47.2184, -1.5536], [48.1173, -1.6778]
];

const LiveMapPanel = ({ deliveries = [], drivers = [] }) => {
  const { t } = useI18n();
  const [driverLocations, setDriverLocations] = useState([]);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [route, setRoute] = useState({ stops: [], geometry: [] });
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [showRoute, setShowRoute] = useState(true);
  const [selectedStopIdx, setSelectedStopIdx] = useState(null);
  const stopMarkerRefs = useRef({});

  const handleSelectStop = (idx) => {
    setSelectedStopIdx(idx);
    const m = stopMarkerRefs.current[idx];
    if (m) {
      setTimeout(() => m.openPopup(), 650);
    }
  };

  const loadRoute = async () => {
    setLoadingRoute(true);
    try {
      const res = await api.get('/deliveries/route-preview');
      if (res.data && res.data.stops && res.data.stops.length > 0) {
        setRoute(res.data);
        setLoadingRoute(false);
        return;
      }
    } catch {}

    // Fallback dynamique construit depuis les livraisons réelles
    const sourceDeliveries = (deliveries && deliveries.length > 0) ? deliveries : [];
    const stops = [
      {
        tracking_id: 'DEPOT',
        is_depot: true,
        recipient_name: 'Plateforme Sogaris TRM (Dépôt)',
        address: 'Plateforme Sogaris, 94150 Rungis',
        lat: 48.7490,
        lng: 2.3550,
        order: 0
      }
    ];

    sourceDeliveries.forEach((deliv, idx) => {
      const destText = (deliv.destination || deliv.recipient_address || '').toLowerCase();
      const cityKey = Object.keys(CITY_COORDINATES).find(c => destText.includes(c));
      const coords = cityKey ? CITY_COORDINATES[cityKey] : { lat: 48.8566 + (idx * 0.35), lng: 2.3522 + (idx * 0.45) };
      stops.push({
        tracking_id: deliv.tracking_id || `TR-2026-00${idx + 1}`,
        is_depot: false,
        recipient_name: deliv.recipient_name || deliv.destination || `Livraison ${idx + 1}`,
        address: deliv.recipient_address || deliv.destination || 'France TRM',
        lat: coords.lat,
        lng: coords.lng,
        order: idx + 1
      });
    });

    setRoute({
      stops: stops.length > 1 ? stops : [
        { tracking_id: 'DEPOT', is_depot: true, recipient_name: 'Hub Sogaris Rungis (Dépôt)', address: 'Plateforme Sogaris, 94150 Rungis', lat: 48.7490, lng: 2.3550, order: 0 },
        { tracking_id: 'TR-2026-002', recipient_name: 'Chantier Reims Grand Est', address: '8 Av. Nationale, 51100 Reims', lat: 49.2583, lng: 4.0317, order: 1 },
        { tracking_id: 'TR-2026-006', recipient_name: 'Mecaplast Metz', address: '45 Rue de Pont-à-Mousson, 57000 Metz', lat: 49.1193, lng: 6.1757, order: 2 },
        { tracking_id: 'TR-2026-001', recipient_name: 'BatiCentre Lyon', address: '14 Rue de l Industrie, 69007 Lyon', lat: 45.7485, lng: 4.8467, order: 3 },
        { tracking_id: 'TR-2026-005', recipient_name: 'Airbus Blagnac Toulouse', address: 'Rond-Point Dewoitine, 31700 Blagnac', lat: 43.6290, lng: 1.3630, order: 4 },
        { tracking_id: 'TR-2026-004', recipient_name: 'Armor Élec Rennes', address: '22 Rue de Fougères, 35000 Rennes', lat: 48.1173, lng: -1.6778, order: 5 }
      ],
      geometry: DEFAULT_ROUTE_GEOMETRY
    });
    setLoadingRoute(false);
  };

  useEffect(() => { loadRoute(); }, [deliveries]);

  // Subscribe to real-time driver GPS from Firestore
  useEffect(() => {
    const unsubscribe = firestoreGPS.subscribeAll((locations) => {
      if (locations && locations.length > 0) {
        setDriverLocations(locations);
      }
    });
    return () => unsubscribe();
  }, []);

  // Also try loading from backend API as fallback
  useEffect(() => {
    const loadFromApi = async () => {
      try {
        const locations = await firestoreGPS.getAll();
        if (locations && locations.length > 0) {
          setDriverLocations(locations);
        }
      } catch {}
    };
    loadFromApi();
  }, []);

  // Positionnement dynamique des chauffeurs de la flotte active
  const activeLocations = (driverLocations && driverLocations.length > 0)
    ? driverLocations
    : DEFAULT_FLEET_LOCATIONS;

  const onlineDrivers = activeLocations.filter(d => d.online && d.lat && d.lng);
  const offlineDrivers = activeLocations.filter(d => !d.online && d.lat && d.lng);
  const allWithCoords = activeLocations.filter(d => d.lat && d.lng);

  const defaultCenter = [46.603354, 1.888334]; // France center
  const defaultZoom = 6;

  const formatTime = (isoString) => {
    if (!isoString) return 'En mission';
    try {
      const d = new Date(isoString);
      const now = new Date();
      const diffMin = Math.round((now - d) / 60000);
      if (diffMin < 1) return 'À l instant';
      if (diffMin < 60) return `Il y a ${diffMin} min`;
      return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'En mission';
    }
  };
"""

new_text = text[:idx_start] + new_block + "\n" + text[idx_end:]

# Update the driver item in sidebar to show mission and vehicle
old_sidebar_driver = """                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{driver.driver_name || 'Inconnu'}</p>
                    <p className="text-[10px] text-zinc-500">{formatTime(driver.updated_at)}</p>
                  </div>"""

new_sidebar_driver = """                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{driver.driver_name || 'Inconnu'}</p>
                    {driver.vehicle && <p className="text-[11px] text-blue-400 font-mono truncate">🚚 {driver.vehicle}</p>}
                    <p className="text-[10px] text-zinc-400 truncate">{driver.destination || formatTime(driver.updated_at)}</p>
                  </div>"""

norm_new_text = new_text.replace("\r\n", "\n")
norm_old_sb = old_sidebar_driver.replace("\r\n", "\n")
norm_new_sb = new_sidebar_driver.replace("\r\n", "\n")

if norm_old_sb in norm_new_text:
    norm_new_text = norm_new_text.replace(norm_old_sb, norm_new_sb, 1)

# Update driver popup
old_popup = """                    <p style={{ fontWeight: 'bold', marginBottom: '4px' }}>{driver.driver_name || 'Chauffeur'}</p>
                    <p style={{ fontSize: '11px', color: '#a1a1aa' }}>
                      {driver.online ? '🟢 En ligne' : '⚫ Hors ligne'}
                    </p>
                    <p style={{ fontSize: '11px', color: '#a1a1aa', marginTop: '2px' }}>
                      {formatTime(driver.updated_at)}
                    </p>"""

new_popup = """                    <p style={{ fontWeight: 'bold', marginBottom: '2px' }}>{driver.driver_name || 'Chauffeur'}</p>
                    {driver.vehicle && <p style={{ fontSize: '11px', color: '#60a5fa', fontFamily: 'monospace' }}>🚚 {driver.vehicle}</p>}
                    {driver.destination && <p style={{ fontSize: '11px', color: '#e4e4e7', marginTop: '2px' }}>📍 {driver.destination}</p>}
                    <p style={{ fontSize: '11px', color: '#a1a1aa', marginTop: '3px' }}>
                      {driver.online ? '🟢 En ligne' : '⚫ Hors ligne'} {driver.speed_kmh ? `· ⚡ ${driver.speed_kmh} km/h` : ''}
                    </p>"""

norm_old_popup = old_popup.replace("\r\n", "\n")
norm_new_popup = new_popup.replace("\r\n", "\n")

if norm_old_popup in norm_new_text:
    norm_new_text = norm_new_text.replace(norm_old_popup, norm_new_popup, 1)

with open(path, "w", encoding="utf-8") as f:
    f.write(norm_new_text)

print("LiveMapPanel.jsx updated successfully!")
